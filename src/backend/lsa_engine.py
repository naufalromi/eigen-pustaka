import os
import time
import re
import json
import numpy as np
import concurrent.futures
from collections import Counter
from scipy.sparse import coo_matrix, issparse
import nltk
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer
from nltk.corpus import stopwords

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FOLDER = os.path.join(BASE_DIR, "../../data/txt/")
MODEL_PATH = os.path.join(BASE_DIR, "lsa_model_data.json")
MAX_VOCAB_FEATURES = 10000 
CPU_CORES = min(os.cpu_count() or 1, 4)

# NLTK SETUP
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
    nltk.download('wordnet')
    nltk.download('stopwords')

# GLOBALS
_wnl = None 
_stop_words = None
_lemma_cache = {} 

def init_worker():
    global _wnl, _stop_words, _lemma_cache
    _wnl = WordNetLemmatizer()
    _stop_words = set(stopwords.words('english'))
    gutenberg_junk = {'project', 'gutenberg', 'ebook', 'etext', 'file', 'produced', 'online', 'distributed', 'page', 'chapter', 'released', 'edition', 'stored', 'email', 'instruction', 'set', 'title'}
    _stop_words.update(gutenberg_junk)
    _lemma_cache = {}

def clean_and_preprocess_optimized(file_path):
    global _wnl, _stop_words, _lemma_cache
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
    except Exception as e:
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

# Precomputation
def train_lsa_model():
    print("=== MULAI TRAINING LSA (PREKOMPUTASI) ===")
    
    if not os.path.exists(DATA_FOLDER):
        print(f"Error: Folder {DATA_FOLDER} tidak ditemukan.")
        return None

    filenames = sorted([f for f in os.listdir(DATA_FOLDER) if f.endswith(".txt")])
    if not filenames:
        print("Error: Tidak ada file .txt.")
        return None

    print(f"1. Memproses {len(filenames)} dokumen...")
    global_counts = Counter()
    all_tokens_by_doc = {}
    file_paths = [os.path.join(DATA_FOLDER, f) for f in filenames]
    
    with concurrent.futures.ProcessPoolExecutor(max_workers=CPU_CORES, initializer=init_worker) as executor:
        results = list(executor.map(clean_and_preprocess_optimized, file_paths))
        for fname, tokens in results:
            if tokens:
                global_counts.update(tokens)
                all_tokens_by_doc[fname] = tokens 

    limit = min(MAX_VOCAB_FEATURES, len(global_counts))
    top_words = global_counts.most_common(limit)
    vocab = sorted([w for w, _ in top_words])
    vocab_map = {w: i for i, w in enumerate(vocab)}
    m_terms = len(vocab)
    n_docs = len(filenames)

    # Build Sparse Matrix
    row_ind, col_ind, data_val = [], [], []
    for j, fname in enumerate(filenames):
        doc_tokens = all_tokens_by_doc.get(fname, [])
        if not doc_tokens: continue
        doc_counts = Counter(doc_tokens)
        for w, c in doc_counts.items():
            if w in vocab_map:
                row_ind.append(vocab_map[w])
                col_ind.append(j)
                data_val.append(c)
    
    A_raw = coo_matrix((data_val, (row_ind, col_ind)), shape=(m_terms, n_docs), dtype=np.float32).tocsr()

    # 2. TF-IDF Calculation
    print("2. Menghitung TF-IDF...")
    max_freq = A_raw.max(axis=0).toarray().flatten()
    max_freq[max_freq == 0] = 1
    A_tf = A_raw.multiply(1 / max_freq)
    A_tf.data = 0.5 + 0.5 * A_tf.data
    
    df = (A_raw > 0).sum(axis=1).A.flatten()
    df[df == 0] = 1
    idf_vector = np.log(float(n_docs) / df)
    
    diags_data = idf_vector
    diags_rows = np.arange(m_terms)
    IDF_diag = coo_matrix((diags_data, (diags_rows, diags_rows)), shape=(m_terms, m_terms)).tocsr()
    
    A_tfidf = IDF_diag.dot(A_tf)
    K_TOPICS = min(100, n_docs, m_terms)
    print(f"3. Menghitung SVD (K={K_TOPICS})...")
    
    C_dense = (A_tfidf.transpose().dot(A_tfidf)).toarray()
    
    singular_values = []
    V_cols = []
    C_deflated = C_dense.copy()

    for k in range(K_TOPICS):
        v = np.random.rand(n_docs)
        v = v / np.linalg.norm(v)
        lam_old = 0.0
        
        for _ in range(100):
            w = C_deflated.dot(v)
            lam = np.dot(v, w)
            v_new = w / (np.linalg.norm(w) + 1e-12)
            if np.abs(lam - lam_old) < 1e-6: break
            v = v_new
            lam_old = lam
            
        sigma = np.sqrt(max(0, lam))
        if sigma < 1e-9: break
        
        singular_values.append(sigma)
        V_cols.append(v)

        C_deflated -= lam * np.outer(v, v)

    K_actual = len(singular_values)
    V_k = np.array(V_cols).T
    
    # Calculate U_k = A * V * Sigma_inv
    print("   Menghitung U Matrix...")
    Sigma_inv = np.diag(1.0 / np.array(singular_values))
    U_k = A_tfidf.dot(V_k).dot(Sigma_inv)
    
    # 4. Document Embeddings
    print("4. Finalisasi Model...")
    Sigma_k = np.diag(singular_values)
    D = V_k.dot(Sigma_k)
    
    # Normalize D
    norms = np.linalg.norm(D, axis=1, keepdims=True)
    norms[norms == 0] = 1
    D_norm = D / norms

    # Export JSON
    model_data = {
        "document_embeddings": D_norm.tolist(),
        "filenames": filenames,
        "vocab": vocab,
        "idf_vector": idf_vector.tolist(),
        "U_k": U_k.tolist(),
        "Sigma_k": np.diag(Sigma_k).tolist()
    }
    
    with open(MODEL_PATH, 'w', encoding='utf-8') as f:
        json.dump(model_data, f)
    
    print(f"Model LSA tersimpan di {MODEL_PATH}")
    return load_lsa_model() # Langsung load setelah save

def load_lsa_model():
    """Memuat model LSA dari JSON ke Memory."""
    if not os.path.exists(MODEL_PATH):
        return None
        
    print(f"Memuat Model LSA dari {MODEL_PATH}...")
    try:
        with open(MODEL_PATH, 'r', encoding='utf-8') as f:
            data = json.load(f)
            
        model = {
            "D_norm": np.array(data["document_embeddings"], dtype=np.float32),
            "fnames": data["filenames"],
            "vocab_map": {w: i for i, w in enumerate(data["vocab"])},
            "idf_vector": np.array(data["idf_vector"], dtype=np.float32),
            "U_k": np.array(data["U_k"], dtype=np.float32),
            # Handle Sigma jika disimpan sebagai diagonal matrix atau list 1D
            "Sigma_k": np.array(data["Sigma_k"], dtype=np.float32) 
        }
        # Fix Sigma Dimension if needed (jika list 1D, jadikan diagonal matrix)
        if len(model["Sigma_k"].shape) == 1:
             model["Sigma_k"] = np.diag(model["Sigma_k"])
             
        return model
    except Exception as e:
        print(f"Gagal memuat model: {e}")
        return None

# SEARCH
def search_lsa(query_text, model, top_k=10):
    """
    Melakukan pencarian teks bebas terhadap model LSA.
    """
    vocab_map = model["vocab_map"]
    idf_vector = model["idf_vector"]
    U_k = model["U_k"]
    D_norm = model["D_norm"]
    
    text = query_text.lower()
    text = re.sub(r'[^a-z\s]', ' ', text)
    tokens = text.split()
    
    wnl = WordNetLemmatizer()
    
    valid_tokens = []
    for t in tokens:
        lemma = wnl.lemmatize(t)
        if lemma in vocab_map:
            valid_tokens.append(lemma)

    if not valid_tokens:
        return []

    M = len(vocab_map)
    q_raw = np.zeros(M, dtype=np.float32)
    
    for t in valid_tokens:
        q_raw[vocab_map[t]] += 1.0
        
    q_tfidf = q_raw * idf_vector
    q_latent = np.dot(q_tfidf, U_k) 
    
    norm_val = np.linalg.norm(q_latent)
    if norm_val > 0:
        q_norm = q_latent / norm_val
    else:
        q_norm = q_latent
        
    scores = np.dot(q_norm, D_norm.T)
    
    results = []
    limit = min(top_k, len(scores))
    top_indices = np.argsort(scores)[::-1][:limit]
    
    for idx in top_indices:
        score = float(scores[idx])
        if score > 0.0:
            results.append({
                "index": int(idx),
                "filename": model["fnames"][idx],
                "score": score
            })
            
    return results

def get_similar_books(query_filename, model, top_k=10):
    fnames = model["fnames"]
    D_norm = model["D_norm"]
    
    try:
        query_idx = fnames.index(query_filename)
    except ValueError:
        return []

    query_vec = D_norm[query_idx]
    
    scores = np.dot(query_vec, D_norm.T)
    
    top_indices = np.argsort(scores)[::-1]
    
    results = []
    count = 0
    
    for idx in top_indices:
        if idx == query_idx: continue
        
        score = float(scores[idx])
        results.append({
            "filename": fnames[idx],
            "score": score
        })
        
        count += 1
        if count >= top_k: break
            
    return results