import json
import numpy as np
import os
import cv2
from preprocess import load_and_process_image, euclidean_norm

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(SCRIPT_DIR, "hasil_training.json")

def load_model():
    """Loads the 'Brain' (JSON) so we can use it."""
    if not os.path.exists(MODEL_PATH):
        print(f"ERROR: Cannot find model at {MODEL_PATH}")
        raise ValueError(f"Model file not found! Run preprocess.py first.")
        
    print(f"Loading model from: {MODEL_PATH}")
    with open(MODEL_PATH, 'r') as f:
        data = json.load(f)
    
    mean_face = np.array(data["mean_face"])
    eigen_faces = np.array(data["eigen_faces"])
    projected_db = np.array(data["projected_db"])
    image_paths = data["image_paths"]
    
    return mean_face, eigen_faces, projected_db, image_paths

def search(query_image_path):
    print(f"Searching for match: {query_image_path}")
    
    mean_face, U, projected_db, image_paths = load_model()
    
    query_vec = load_and_process_image(query_image_path)
    
    if query_vec is None:
        raise ValueError("Could not read the query image")

    A_query = query_vec - mean_face
    query_weight = U.T @ A_query
    scores = []

    for i in range(projected_db.shape[1]):
        db_weight = projected_db[:, i]
        diff = query_weight - db_weight
        distance = euclidean_norm(diff)
        
        scores.append((distance, image_paths[i]))

    scores.sort(key=lambda x: x[0])

    results = []
    for dist, path in scores[:10]: 
        filename = os.path.basename(path)
        
        sensitivity = 15000 
        accuracy = 100 * np.exp(-dist / sensitivity)
        
        if dist < 1.0:
            score_text = "Perfect Match (100%)"
        else:
            score_text = f"{accuracy:.1f}% Similarity"

        results.append({
            "id": filename, 
            "title": filename.replace(".jpg", "").replace("_", " ").title(),
            
            "author": score_text, 
            
            "year": 2024,
            "cover": f"http://localhost:8000/images/{filename}" 
        })
        
    return results

if __name__ == "__main__":
    print("Search engine ready.")