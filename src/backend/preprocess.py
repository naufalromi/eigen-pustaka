from PIL import Image
import numpy as np
import glob
import os
import cv2
import json
import time

# ===========================================================
def euclidean_norm(vec):
        return np.sqrt(np.sum(vec**2))

def normalize_vector(vec):
        n = euclidean_norm(vec)
        if n == 0: return vec
        return vec / n
        

def qr_decomposition(A):
        n, m = A.shape
        Q = np.zeros((n, m))
        R = np.zeros((m, m))

        for j in range(m):
            v = A[:, j].astype(float)
            for i in range(j):
                R[i, j] = np.dot(Q[:, i], v)
                v = v - R[i, j] * Q[:, i]
            
            R[j, j] = euclidean_norm(v)
            if R[j, j] > 1e-10:
                Q[:, j] = v / R[j, j]
            else:
                Q[:, j] = 0
        return Q, R

def eigen_decomposition(A, max_iter=1000, tol=1e-10):
        Ak = np.copy(A)
        n = Ak.shape[0]
        Q_total = np.eye(n)

        for _ in range(max_iter):
            Q, R = qr_decomposition(Ak)
            Ak = R @ Q
            Q_total = Q_total @ Q
            
            # Convergence check
            off_diagonal = np.sum(np.abs(Ak)) - np.sum(np.abs(np.diag(Ak)))
            if off_diagonal < 1e-10:
                break
        
        eigenvalues = np.diag(Ak)
        eigenvectors = Q_total
        return eigenvalues, eigenvectors

def load_and_process_image(path):
    img = cv2.imread(path)
    if img is None:
        raise ValueError(f"Images not found: {path}")
    
    # Resize (harusnya ga perlu sih)
    img = cv2.resize(img, (300,200))
    
    B, G, R = img[:, :, 0], img[:, :, 1], img[:, :, 2]
    grayscale = 0.2126 * R + 0.7152 * G + 0.0722 * B
    
    return grayscale.flatten()

def fit(image_paths):
    N = len(image_paths)
    print(f"Preprocessing {N} images..")

    # Load data
    data_matrix = []
    valid_paths = []

    for path in image_paths:
        vec = load_and_process_image(path)
        if vec is not None:
            data_matrix.append(vec)
            valid_paths.append(path)

    X = np.array(data_matrix).T 
    
    # 1. Hitung Mean Face
    mean_face = np.mean(X, axis=1)
    
    # Centering to mean
    A = X - mean_face[:, np.newaxis]

    # L = A.T * T
    print("Computing correlation matrix...")
    L = A.T @ A

    eigenvalues, eigenvectors_L = eigen_decomposition(L)

    # Sort by eigen value
    sorted_indices = np.argsort(eigenvalues)[::-1]
    eigenvalues = eigenvalues[sorted_indices]
    eigenvectors_L = eigenvectors_L[:, sorted_indices]

    # Adjust K
    k = 30
    print(f"Done calculating {k} eigenvectors")
    
    vk = eigenvectors_L[:, :k]
    
    # U = A * k
    U = A @ vk
    
    # Normalise
    for i in range(k):
        U[:, i] = normalize_vector(U[:, i])

    # W = U.T * A
    projected_db = U.T @ A
    
    print("Pre-processing completed.")
    
    return mean_face, U, projected_db, valid_paths

def save_model(mean_face, eigen_faces, projected_db, image_paths, target_size, filename="pca_model.json"):
    print(f"saving as {filename}...")
    
    model_data = {
        "target_width": target_size[0],
        "target_height": target_size[1],
        "mean_face": mean_face.tolist(),
        "eigen_faces": eigen_faces.tolist(),
        "projected_db": projected_db.tolist(),
        "image_paths": image_paths
    }

    with open(filename, 'w') as f:
        json.dump(model_data, f, indent = 4)
    
    print("Saving completed.")

if __name__ == "__main__":
    folder_path = "../../data"

    image_paths = []
    
    if not os.path.exists(folder_path):
        print(f"Error: Folder '{folder_path}' not found!")
    else:
        found_files = glob.glob(os.path.join(folder_path, '*.jpg'))
        found_files.sort() 
        image_paths.extend(found_files)

        if len(image_paths) == 0:
            print("Tidak ada gambar jpg di folder tersebut.")
        else:
            start_time = time.time()
            mean_face, U, projected_db, valid_paths = fit(image_paths)
            finish_time = time.time()

            save_model(mean_face, U, projected_db, valid_paths, (300, 200), "hasil_training.json")
            print("Preprocessing completed!")
            print(f"Preprocessing duration: {finish_time-start_time} seconds")