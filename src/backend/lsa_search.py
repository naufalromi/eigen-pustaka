import json
import numpy as np
import os
import time
import re
import nltk
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer
from nltk.corpus import stopwords

JSON_PATH = "./lsa_model_data.json"
MAPPER_PATH = "../../data/mapper.json" 

def load_mapper(mapper_path):
    """
    Memuat file mapping dari ID Buku ke Metadata (Judul, Cover, dll).
    """
    print(f"Memuat mapper dari {mapper_path}...")
    if not os.path.exists(mapper_path):
        print(f"Warning: File mapper {mapper_path} tidak ditemukan. Akan menggunakan nama file saja.")
        return {}
    
    with open(mapper_path, 'r', encoding='utf-8') as f:
        return json.load(f)

def get_book_display_info(filename, mapper):
    """
    Helper untuk mengubah '123.txt' menjadi 'Judul Buku (123.txt)'
    """
    
    book_id = os.path.splitext(filename)[0]
    
    if book_id in mapper:
        title = mapper[book_id].get("title", "Unknown Title")
        return f"{title}" 
        
    else:
        return filename 

def load_lsa_model(json_path):
    """
    Memuat model LSA dari file JSON dan mengonversi list kembali ke NumPy array.
    """
    print(f"Memuat model LSA dari {json_path}...")
    
    if not os.path.exists(json_path):
        print(f"Error: File {json_path} tidak ditemukan.")
        return None

    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    model = {
        "D_norm": np.array(data["document_embeddings"], dtype=np.float32),
        "fnames": data["filenames"],
        "vocab_list": data["vocab"], 
        "idf_vector": np.array(data["idf_vector"], dtype=np.float32),
        "U_k": np.array(data["U_k"], dtype=np.float32),
        "Sigma_k": np.array(data["Sigma_k"], dtype=np.float32)
    }
    
    model["vocab_map"] = {word: i for i, word in enumerate(model["vocab_list"])}
    
    print(f"Model dimuat! Dimensi Dokumen: {model['D_norm'].shape}")
    return model

def recommend_by_id(model, mapper, query_doc_name, top_k=5):
    """
    Skenario 1: Rekomendasi Item-to-Item (Buku mirip Buku)
    """
    D_norm = model["D_norm"]
    fnames = model["fnames"]
    
    
    query_title = get_book_display_info(query_doc_name, mapper)
    print(f"\n--- Test Skenario 1: Rekomendasi Berbasis Buku ---")
    print(f"Query: '{query_title}' ({query_doc_name})")
    
    try:
        query_idx = fnames.index(query_doc_name)
    except ValueError:
        print(f"Error: Dokumen '{query_doc_name}' tidak ada di database LSA.")
        return

    query_vec = D_norm[query_idx]
    
    start = time.time()
    scores = np.dot(query_vec, D_norm.T)
    duration = time.time() - start
    
    sorted_indices = np.argsort(scores)[::-1]
    
    print(f"Waktu Pencarian: {duration:.5f} detik")
    print(f"Top {top_k} Rekomendasi:")
    
    count = 0
    for idx in sorted_indices:
        if idx == query_idx: continue 
        
        fname = fnames[idx]
        display_title = get_book_display_info(fname, mapper)
        
        print(f"  {count+1}. {display_title} (Score: {scores[idx]:.4f})")
        count += 1
        if count >= top_k: break

def recommend_by_text(model, mapper, query_text, top_k=5):
    print(f"\n--- Pencarian Text ('{query_text}') ---")
    
    
    vocab_map = model["vocab_map"]
    idf_vector = model["idf_vector"]
    U_k = model["U_k"]
    D_norm = model["D_norm"]
    fnames = model["fnames"]
    
    M = len(vocab_map)
    text = query_text.lower()
    text = re.sub(r'[^a-z\s]', ' ', text)
    tokens = text.split() 
    wnl = WordNetLemmatizer()
    processed_tokens = [wnl.lemmatize(t) for t in tokens]
    valid_tokens = [t for t in processed_tokens if t in vocab_map]
    
    print(f"Token Asli: {tokens}")
    print(f"Setelah Lemma: {processed_tokens}")
    print(f"Masuk Vocab:  {valid_tokens}")
    
    if not valid_tokens:
        print("Peringatan: Tidak ada kata dalam kueri yang dikenali vocab.")
        return

    
    q_raw = np.zeros(M, dtype=np.float32)
    for t in valid_tokens:
        idx = vocab_map[t]
        q_raw[idx] += 1.0
    
    q_tfidf = q_raw * idf_vector
    q_latent = np.dot(q_tfidf, U_k)
    norm_val = np.linalg.norm(q_latent)
    if norm_val > 0:
        q_norm = q_latent / norm_val
    else:
        q_norm = q_latent
        
    
    start = time.time()
    
    scores = np.dot(q_norm, D_norm.T)
    duration = time.time() - start
    
    
    sorted_indices = np.argsort(scores)[::-1]
    
    print(f"Waktu Proyeksi & Pencarian: {duration:.5f} detik")
    print(f"Top {top_k} Hasil Pencarian:")
    
    for i in range(top_k):
        idx = sorted_indices[i]
        fname = fnames[idx]
        try:
            display_title = get_book_display_info(fname, mapper)
        except NameError:
            
            display_title = fname 
        
        print(f"  {i+1}. {display_title} (Score: {scores[idx]:.4f})")

if __name__ == "__main__":
    mapper = load_mapper(MAPPER_PATH)
    model = load_lsa_model(JSON_PATH)