import numpy as np
import os
import cv2
import json

def euclidean_norm(vec):
    return np.sqrt(np.sum(vec**2))

def normalize_vector(vec):
    n = euclidean_norm(vec)
    if n == 0: return vec
    return vec / n

def power_iteration(A, num_simulations=50):
    n = A.shape[0]
    b_k = np.random.rand(n)
    for _ in range(num_simulations):
        b_k1 = np.dot(A, b_k)
        b_k1_norm = euclidean_norm(b_k1)
        if b_k1_norm == 0: break
        b_k = b_k1 / b_k1_norm
    eigenvalue = np.dot(b_k.T, np.dot(A, b_k)) / np.dot(b_k.T, b_k)
    return eigenvalue, b_k

def get_top_k_eigen(Matrix, k):
    n = Matrix.shape[0]
    eigenvalues = []
    eigenvectors = np.zeros((n, k))
    M_copy = Matrix.copy()
    for i in range(k):
        val, vec = power_iteration(M_copy)
        eigenvalues.append(val)
        eigenvectors[:, i] = vec
        M_copy = M_copy - val * np.outer(vec, vec)
    return np.array(eigenvalues), eigenvectors

def load_and_process_image(path, target_size=(300, 200)):
    img = cv2.imread(path)
    if img is None: return None
    img = cv2.resize(img, target_size) 
    B, G, R = img[:, :, 0], img[:, :, 1], img[:, :, 2]
    grayscale = 0.2126 * R + 0.7152 * G + 0.0722 * B
    return grayscale.flatten()

def fit(image_paths):
    data_matrix = []
    valid_paths = []
    for path in image_paths:
        vec = load_and_process_image(path)
        if vec is not None:
            data_matrix.append(vec)
            valid_paths.append(os.path.basename(path)) 

    if not data_matrix: return None, None, None, []

    X = np.array(data_matrix).T 
    mean_face = np.mean(X, axis=1)
    A = X - mean_face[:, np.newaxis]
    L = A.T @ A

    k = min(len(valid_paths), 30)
    eigenvalues, eigenvectors_L = get_top_k_eigen(L, k)
    
    vk = eigenvectors_L
    U = A @ vk
    
    for i in range(k):
        U[:, i] = normalize_vector(U[:, i])

    projected_db = U.T @ A
    return mean_face, U, projected_db, valid_paths

def save_model_json(mean_face, eigen_faces, projected_db, image_paths, filename="hasil_training.json"):
    model_data = {
        "mean_face": mean_face.tolist(),
        "eigen_faces": eigen_faces.tolist(),
        "projected_db": projected_db.tolist(),
        "image_paths": image_paths
    }
    with open(filename, 'w') as f:
        json.dump(model_data, f)

def load_model_json(filename="hasil_training.json"):
    if not os.path.exists(filename): return None
    with open(filename, 'r') as f:
        data = json.load(f)
    
    return {
        "mean_face": np.array(data["mean_face"]),
        "eigen_faces": np.array(data["eigen_faces"]),
        "projected_db": np.array(data["projected_db"]),
        "image_paths": data["image_paths"]
    }

def search_image_pca(query_path, model):
    mean_face = model["mean_face"]
    U = model["eigen_faces"]
    projected_db = model["projected_db"]
    db_paths = model["image_paths"]

    query_vec = load_and_process_image(query_path, target_size=(300, 200))
    if query_vec is None: return []
        
    if len(query_vec) != len(mean_face): return []

    A_query = query_vec - mean_face
    w_query = U.T @ A_query

    scores = []
    for i in range(projected_db.shape[1]):
        w_db = projected_db[:, i]
        distance = euclidean_norm(w_query - w_db)
        scores.append({
            "image_filename": db_paths[i],
            "score": distance 
        })

    scores.sort(key=lambda x: x["score"])
    return scores