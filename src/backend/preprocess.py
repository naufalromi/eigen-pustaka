import numpy as np
import glob
import os
import cv2
import json
import time

# --- MANUAL MATH FUNCTIONS ---
def euclidean_norm(vec):
    return np.sqrt(np.sum(vec**2))

def normalize_vector(vec):
    n = euclidean_norm(vec)
    if n == 0: return vec
    return vec / n

def project_vector(u, v):
    # Projection of v onto u
    return (np.dot(u, v) / np.dot(u, u)) * u

# --- THE SPEED FIX: POWER ITERATION ---
# Instead of QR Decomp (which finds ALL 523), we find the top K one-by-one.
def power_iteration(A, num_simulations=50):
    n = A.shape[0]
    # 1. Start with a random vector
    b_k = np.random.rand(n)
    
    for _ in range(num_simulations):
        # 2. Multiply Matrix by Vector (Dominant direction takes over)
        b_k1 = np.dot(A, b_k)
        
        # 3. Normalize
        b_k1_norm = euclidean_norm(b_k1)
        b_k = b_k1 / b_k1_norm
        
    # 4. Calculate Eigenvalue using Rayleigh Quotient
    # (x.T * A * x) / (x.T * x)
    eigenvalue = np.dot(b_k.T, np.dot(A, b_k)) / np.dot(b_k.T, b_k)
    
    return eigenvalue, b_k

def get_top_k_eigen(Matrix, k):
    print(f"Calculating top {k} eigenvectors using Power Iteration...")
    n = Matrix.shape[0]
    eigenvalues = []
    eigenvectors = np.zeros((n, k))
    
    # Work on a copy so we don't destroy the original data
    M_copy = Matrix.copy()
    
    for i in range(k):
        # 1. Find the biggest remaining eigenvector
        val, vec = power_iteration(M_copy)
        
        eigenvalues.append(val)
        eigenvectors[:, i] = vec
        
        # 2. DEFLATION (Crucial Step)
        # Remove this eigenvector from the matrix so we can find the NEXT biggest one.
        # M_new = M_old - (lambda * v * v.T)
        M_copy = M_copy - val * np.outer(vec, vec)
        
        if i % 10 == 0: print(f"  Found eigenvector {i}/{k}...")
        
    return np.array(eigenvalues), eigenvectors

# --- MAIN LOGIC ---
def load_and_process_image(path):
    img = cv2.imread(path)
    if img is None: return None
    # Resize to ensure consistent size (Speed optimization)
    img = cv2.resize(img, (300, 200)) 
    B, G, R = img[:, :, 0], img[:, :, 1], img[:, :, 2]
    grayscale = 0.2126 * R + 0.7152 * G + 0.0722 * B
    return grayscale.flatten()

def fit(image_paths):
    N = len(image_paths)
    print(f"Loading {N} images...")

    data_matrix = []
    valid_paths = []

    for i, path in enumerate(image_paths):
        vec = load_and_process_image(path)
        if vec is not None:
            data_matrix.append(vec)
            valid_paths.append(path)
        # Show progress for large datasets
        if i % 100 == 0: print(f"  Loaded {i}/{N}...")

    # X = (Features x N)
    X = np.array(data_matrix).T 
    
    print("Calculating Mean Face...")
    mean_face = np.mean(X, axis=1)
    
    # Center Data
    A = X - mean_face[:, np.newaxis]

    print("Calculating Covariance Matrix...")
    # L = A.T * A (size 523 x 523)
    L = A.T @ A

    # --- USE POWER ITERATION INSTEAD OF QR ---
    k = min(len(valid_paths), 30) # We only need top 30
    eigenvalues, eigenvectors_L = get_top_k_eigen(L, k)
    # ----------------------------------------
    
    print("Calculating Eigenfaces...")
    # Eigenfaces U = A * v
    vk = eigenvectors_L # We already have top K, no need to slice
    U = A @ vk
    
    # Normalize Eigenfaces
    for i in range(k):
        U[:, i] = normalize_vector(U[:, i])

    print("Projecting Database...")
    # Weights = U.T * A
    projected_db = U.T @ A
    
    return mean_face, U, projected_db, valid_paths

def save_model(mean_face, eigen_faces, projected_db, image_paths, filename="hasil_training.json"):
    print(f"Saving model to {filename}...")
    model_data = {
        "mean_face": mean_face.tolist(),
        "eigen_faces": eigen_faces.tolist(),
        "projected_db": projected_db.tolist(),
        "image_paths": image_paths
    }
    with open(filename, 'w') as f:
        json.dump(model_data, f)
    print("Done!")

if __name__ == "__main__":
    folder_path = "data/covers"
    print(f"Scanning {folder_path}...")
    
    image_paths = glob.glob(os.path.join(folder_path, '*.jpg'))
    image_paths.sort()

    if not image_paths:
        print("No images found.")
    else:
        start = time.time()
        mean_face, U, projected_db, valid_paths = fit(image_paths)
        save_model(mean_face, U, projected_db, valid_paths, "hasil_training.json")
        print(f"Finished in {time.time()-start:.2f} seconds")