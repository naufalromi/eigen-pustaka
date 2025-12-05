import os
import time
import re
import json
import numpy as np
import pandas as pd
from collections import Counter
import concurrent.futures

OUTPUT_DIR = "."


from scipy.sparse import coo_matrix, issparse


import nltk
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer
from nltk.corpus import stopwords


DATA_FOLDER = "../../data/txt/"
MAX_VOCAB_FEATURES = 10000 
CPU_CORES = os.cpu_count() if os.cpu_count() else 4
print(f"Dideteksi {CPU_CORES} core CPU untuk pemrosesan paralel.")



_wnl = None 
_stop_words = None
_lemma_cache = {} 



def init_worker():
    """
    Menginisialisasi NLTK objects dan Lemmatizer Cache di setiap proses.
    Menghilangkan overhead inisialisasi 532 kali.
    """
    global _wnl, _stop_words, _lemma_cache
    
    
    _wnl = WordNetLemmatizer()
    _stop_words = set(stopwords.words('english'))
    gutenberg_junk = {
        'project', 'gutenberg', 'ebook', 'etext', 'file', 'produced', 
        'online', 'distributed', 'page', 'chapter', 'released', 
        'edition', 'stored', 'email', 'instruction', 'set', 'title'
    }
    _stop_words.update(gutenberg_junk)
    
    
    _lemma_cache = {}


def clean_and_preprocess_optimized(file_path):
    """
    Membaca, membersihkan, dan me-lemmatize teks dari sebuah file.
    Dijalankan secara paralel oleh setiap proses pekerja.
    """
    global _wnl, _stop_words, _lemma_cache

    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
    except Exception as e:
        print(f"Gagal membaca {file_path}: {e}")
        return os.path.basename(file_path), []

    
    text = content.lower()
    text = re.sub(r'[^a-z\s]', ' ', text)
    tokens = word_tokenize(text)
    
    clean_tokens = []
    
    for t in tokens:
        if t in _lemma_cache:
            lemma = _lemma_cache[t]
        else:
            lemma = _wnl.lemmatize(t)
            _lemma_cache[t] = lemma
        
        if lemma not in _stop_words and len(lemma) > 2:
            clean_tokens.append(lemma)
            
    
    return os.path.basename(file_path), clean_tokens


def build_raw_sparse_matrix_optimized(folder_path, max_features):
    
    if not os.path.exists(folder_path):
        print(f"Error: Folder '{folder_path}' tidak ditemukan.")
        return None, None, None

    filenames = sorted([f for f in os.listdir(folder_path) if f.endswith(".txt")])
    n_docs = len(filenames)
    if n_docs == 0:
        print("Error: Tidak ada file .txt ditemukan.")
        return None, None, None

    print(f"Memproses {n_docs} dokumen...")
    
    global_counts = Counter()
    all_tokens_by_doc = {} 
    file_paths = [os.path.join(folder_path, f) for f in filenames]
    
    print(f"Mulai pemrosesan dokumen secara paralel di {CPU_CORES} core...")
    
    with concurrent.futures.ProcessPoolExecutor(max_workers=CPU_CORES, initializer=init_worker) as executor:
        results = list(executor.map(clean_and_preprocess_optimized, file_paths))
        
        for fname, tokens in results:
            if tokens:
                global_counts.update(tokens)
                all_tokens_by_doc[fname] = tokens 

    
    total_unique_words = len(global_counts)
    limit = min(max_features, total_unique_words)
    
    top_words_data = global_counts.most_common(limit)
    vocabulary = sorted([w for w, count in top_words_data])
    vocab_map = {word: i for i, word in enumerate(vocabulary)}
    m_terms = len(vocabulary)
    
    print(f"Total kata unik mentah: {total_unique_words}")
    print(f"Matriks dibatasi menjadi {m_terms} baris (Top-K).")
    
    row_indices = []
    col_indices = []
    data_values = []
    
    for j, fname in enumerate(filenames):
        
        doc_tokens = all_tokens_by_doc.get(fname, [])
        if not doc_tokens: continue 
        doc_counts = Counter(doc_tokens)
        for word, count in doc_counts.items():
            if word in vocab_map: 
                i = vocab_map[word]
                row_indices.append(i)
                col_indices.append(j)
                data_values.append(count) 
    
    A_sparse = coo_matrix((data_values, (row_indices, col_indices)), 
                            shape=(m_terms, n_docs), dtype=np.float32)
    A = A_sparse.tocsr() 
    return A, vocabulary, filenames

def create_diagonal_matrix(vector):
    """
    Membuat Matriks Diagonal Sparse (COO) dari vektor input.
    """
    size = len(vector)
    data_values = vector
    indices = np.arange(size)
    diagonal_matrix = coo_matrix((data_values, (indices, indices)), 
                                 shape=(size, size), 
                                 dtype=np.float32)
    
    
    return diagonal_matrix.tocsr()

def calculate_tfidf(A_raw):
    """
    Menghitung Matriks Term-Document Berbobot A' (TF-IDF) dari Matriks A (Raw Frequency).
    
    A_raw harus dalam format CSR (Compressed Sparse Row).
    """
    if not issparse(A_raw) or A_raw.format != 'csr':
        print("Error: Input matriks harus dalam format CSR Sparse.")
        return None
    
    M, N = A_raw.shape 
    print(f"\nMemulai kalkulasi TF-IDF untuk matriks {M}x{N}...")
    print("1. Menghitung Augmented Term Frequency (TF)...")
    
    max_freq_per_doc = A_raw.max(axis=0).toarray().flatten() 
    max_freq_per_doc[max_freq_per_doc == 0] = 1 
    A_tf = A_raw.multiply(1 / max_freq_per_doc)
    A_tf.data = 0.5 + 0.5 * A_tf.data 
    print("2. Menghitung Inverse Document Frequency (IDF)...")
    df_i = (A_raw > 0).sum(axis=1).A.flatten()

    
    N = float(N)
    df_i[df_i == 0] = 1 
    idf_vector = np.log(N / df_i) 
    
    print("3. Mengkombinasikan TF dan IDF...")
    IDF_sparse_diag = create_diagonal_matrix(idf_vector)
    A_tfidf = IDF_sparse_diag.dot(A_tf)
    return A_tfidf, idf_vector



def manual_vector_norm(v):
    """Menghitung Euclidean Norm (||v||) secara manual."""
    return np.sqrt(np.dot(v, v))

def power_iteration_single(matrix, num_iterations=1000, tolerance=1e-8):
    """
    Menghitung pasangan Eigen (Lambda, v) terbesar menggunakan Power Iteration tunggal.
    (Tidak menggunakan Block Power)
    """
    N = matrix.shape[0]
    v = np.random.rand(N)
    v = v / manual_vector_norm(v)
    
    lambda_old = 0.0

    for i in range(num_iterations):
        w = matrix.dot(v)
        lambda_new = np.dot(v, w)
        v = w / manual_vector_norm(w)
        if np.abs(lambda_new - lambda_old) < tolerance:
            break
        lambda_old = lambda_new
    return lambda_new, v

def svd_via_deflation(A_tfidf, K):
    """
    Melakukan Truncated SVD menggunakan Power Iteration Tunggal dan Deflation.
    (Implementasi manual SVD paling sederhana).
    """
    M, N = A_tfidf.shape 
    print(f"\n1. Menghitung Matriks Kovarian Dokumen C ({N}x{N})...")
    C_sparse = A_tfidf.transpose().dot(A_tfidf)
    C_dense = C_sparse.toarray() 
    singular_values = []
    V_k_cols = []
    C_deflated = C_dense.copy() 
    print(f"2. Melakukan Power Iteration dan Deflation untuk mencari {K} komponen...")
    for k in range(K):
        
        lambda_k, v_k = power_iteration_single(C_deflated)
        sigma_k = np.sqrt(lambda_k)
        
        if sigma_k < 1e-9:
            print(f"Nilai singular mendekati nol pada iterasi {k}. Menghentikan SVD.")
            break
            
        singular_values.append(sigma_k)
        V_k_cols.append(v_k)
        term_to_subtract = lambda_k * np.outer(v_k, v_k)
        C_deflated -= term_to_subtract
        
        if (k + 1) % 10 == 0:
            print(f"   -> Selesai mencari komponen ke-{k+1}")

    K_actual = len(singular_values)
    V_k = np.array(V_k_cols).T 

    
    print(f"3. Menghitung Matriks Term Vektor U_k ({M}x{K_actual})...")
    sigma_inv_data = 1.0 / np.array(singular_values)
    Sigma_k_Inverse = np.zeros((K_actual, K_actual))
    Sigma_k_Inverse[np.arange(K_actual), np.arange(K_actual)] = sigma_inv_data

    U_k = A_tfidf.dot(V_k).dot(Sigma_k_Inverse) 

    Sigma_k = np.zeros((K_actual, K_actual))
    Sigma_k[np.arange(K_actual), np.arange(K_actual)] = singular_values

    return U_k, Sigma_k, V_k, singular_values


def calculate_document_embeddings(V_k, Sigma_k):
    """
    Menghitung Matriks Document Embedding (D) dari V_k dan Sigma_k.
    D = V_k * Sigma_k
    
    Args:
        V_k (np.ndarray): Matriks Dokumen Vektor (N x K)
        Sigma_k (np.ndarray): Matriks Nilai Singular (K x K, diagonal)
        
    Returns:
        np.ndarray: Matriks D (N x K)
    """
    D = V_k.dot(Sigma_k)
    return D

def normalize_embeddings(D):
    """
    Menormalisasi setiap baris (embedding dokumen) di Matriks D menjadi vektor unit.
    di_norm = di / ||di||_2
    """
    N, K = D.shape
    D_norm = np.zeros((N, K))
    
    
    for i in range(N):
        di = D[i, :] 
        norm_di = manual_vector_norm(di)
        
        if norm_di > 1e-12:
            D_norm[i, :] = di / norm_di
        else:
            
            D_norm[i, :] = di 
            
    return D_norm

def export_lsa_model_to_json(D_norm, fnames, vocab, idf_vector, U_k, Sigma_k, filename="lsa_data.json"):
    """
    Mengekspor model LSA ke file JSON.
    Mengubah numpy array menjadi list agar kompatibel dengan JSON.
    """
    print(f"\n[Eksportir] Menyiapkan data untuk {filename}...")
    
    
    lsa_data = {
        "document_embeddings": D_norm.tolist(), 
        "filenames": fnames,                    
        "vocab": vocab,                         
        "idf_vector": idf_vector.tolist(),      
        "U_k": U_k.tolist(),                    
        "Sigma_k": Sigma_k.tolist()             
    }
    
    
    output_dir = "."
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    filepath = os.path.join(output_dir, filename)
    
    try:
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(lsa_data, f) 
        print(f"[Eksportir] Berhasil menyimpan JSON di: {filepath}")
    except Exception as e:
        print(f"[Eksportir] Gagal menyimpan JSON: {e}")

def main():
    start_time_total = time.time()
    A_raw, vocab, fnames = build_raw_sparse_matrix_optimized(DATA_FOLDER, max_features=MAX_VOCAB_FEATURES)
    
    if A_raw is None:
        return

    A_tfidf, idf_vector = calculate_tfidf(A_raw)
    
    if A_tfidf is None:
        return

    K_TOPICS = 100
    print("\n" + "="*50)
    print(f"FASE 3: SVD/LSA (K={K_TOPICS} Komponen Manual)")
    print("="*50)
    
    start_time_svd = time.time()
    
    
    U_k, Sigma_k, V_k, singular_values = svd_via_deflation(A_tfidf, K_TOPICS)
    
    end_time_svd = time.time()
    duration_svd = end_time_svd - start_time_svd
    
    end_time_total = time.time()
    duration_total = end_time_total - start_time_total

    print(f"Durasi Kalkulasi SVD (Manual BPI): {duration_svd:.4f} detik")
    print(f"Waktu Eksekusi TOTAL (Fase 1-3): {duration_total:.4f} detik")
    
    if U_k is None:
         print("SVD GAGAL. Periksa log BPI.")
         return
         
    K_actual = U_k.shape[1]
    
    print(f"\n--- Hasil Truncated SVD (K={K_actual}) ---")
    print(f"Shape Matriks U_k (Term x K): {U_k.shape}")
    print(f"Shape Matriks Sigma_k (K x K): {Sigma_k.shape}")
    print(f"Shape Matriks V_k (Dokumen x K): {V_k.shape}")

    
    print("\n5 Nilai Singular Teratas:")
    for i, sig_val in enumerate(singular_values[:5]):
        print(f"  Sigma_{i+1}: {sig_val:.6f}")

    document_vectors_k = V_k[:3, :] 
    
    df_doc_proj = pd.DataFrame(document_vectors_k,
                               index=fnames[:3],
                               columns=[f'Topic_{i+1}' for i in range(K_actual)])
    
    print("\nSampel Vektor Dokumen (3 Dokumen Pertama pada Ruang Semantik K-Dimensi):")
    print(df_doc_proj.iloc[:, :5].round(4))
    print("\n" + "="*50)
    print("FASE 4: MENGHITUNG & NORMALISASI DOCUMENT EMBEDDINGS")
    print("="*50)
    
    start_time_embed = time.time()
    D = calculate_document_embeddings(V_k, Sigma_k)
    D_norm = normalize_embeddings(D)
    duration_embed = time.time() - start_time_embed
    print(f"Durasi Kalkulasi Embeddings: {duration_embed:.4f} detik")
    print(f"Shape Matriks Embedding D_norm (Dokumen x K): {D_norm.shape}")  
    print("\n" + "="*50)
    print("FASE 5: EKSPOR DATA JSON")
    print("="*50)

    export_lsa_model_to_json(
        D_norm=D_norm, 
        fnames=fnames, 
        vocab=vocab, 
        idf_vector=idf_vector, 
        U_k=U_k, 
        Sigma_k=Sigma_k,
        filename="lsa_model_data.json"
    )

if __name__ == "__main__":
    main() 