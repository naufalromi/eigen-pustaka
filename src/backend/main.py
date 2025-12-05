import os
import json
import re
import glob
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import numpy as np

import preprocess as pca
import lsa_engine 

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_ROOT = os.path.join(BASE_DIR, "../../data")
MAPPER_PATH = os.path.join(DATA_ROOT, "mapper.json")
COVERS_FOLDER = os.path.join(DATA_ROOT, "covers")
PCA_MODEL_PATH = os.path.join(BASE_DIR, "hasil_training.json")

LSA_MODEL = None
PCA_MODEL = None

def initialize_app():
    global LSA_MODEL, PCA_MODEL
    print("\n[SERVER] Init...")
    
    LSA_MODEL = lsa_engine.load_lsa_model()
    if LSA_MODEL is None:
        print("[SERVER] Training LSA...")
        LSA_MODEL = lsa_engine.train_lsa_model()
    else:
        print("[SERVER] LSA Ready.")

    if os.path.exists(PCA_MODEL_PATH):
        PCA_MODEL = pca.load_model_json(PCA_MODEL_PATH)
        print("[SERVER] PCA Ready.")
    else:
        print("[SERVER] Training PCA...")
        image_paths = glob.glob(os.path.join(COVERS_FOLDER, '*.jpg'))
        image_paths.sort()
        if image_paths:
            try:
                mean_face, U, projected_db, valid_paths = pca.fit(image_paths)
                pca.save_model_json(mean_face, U, projected_db, valid_paths, PCA_MODEL_PATH)
                PCA_MODEL = pca.load_model_json(PCA_MODEL_PATH)
                print("[SERVER] PCA Done.")
            except Exception as e:
                print(f"[SERVER] PCA Error: {e}")

initialize_app()

def get_all_books_metadata():
    if not os.path.exists(MAPPER_PATH): return []
    with open(MAPPER_PATH, 'r') as f:
        data = json.load(f)
    
    books = []
    for _, info in data.items():
        cover_file = os.path.basename(info['cover'])
        txt_file = os.path.basename(info['txt'])
        books.append({
            "id": cover_file, 
            "txt_filename": txt_file,
            "title": info['title'],
            "author": "Unknown Author",
            "cover": f"http://localhost:8000/images/{cover_file}",
        })
    return books

@app.route('/images/<path:filename>')
def serve_image(filename):
    return send_from_directory(COVERS_FOLDER, filename)

@app.route('/books', methods=['GET'])
def get_books():
    return jsonify(get_all_books_metadata())

@app.route('/search-text', methods=['POST'])
def search_text_route():
    if LSA_MODEL is None: return jsonify({"error": "LSA Not Ready"}), 500
    
    data = request.json
    query = data.get('query', '').lower().strip()
    
    if not query: return jsonify([])

    all_books = get_all_books_metadata()
    
    results_map = {}

    for book in all_books:
        if query in book['title'].lower() or query in book['author'].lower():
            book_entry = book.copy()
            book_entry['similarity'] = 1.0 
            book_entry['match_type'] = 'Title/Author Match'
            
            results_map[book['id']] = book_entry

    try:
        lsa_results = lsa_engine.search_lsa(query, LSA_MODEL)
        
        for res in lsa_results:
            match = next((b for b in all_books if b['txt_filename'] == res['filename']), None)
            
            if match:
                if match['id'] not in results_map:
                    book_entry = match.copy()
                    book_entry['similarity'] = res['score']
                    book_entry['match_type'] = 'LSA Semantic Match'
                    results_map[match['id']] = book_entry
                else:
                    pass
                    
    except Exception as e:
        print(f"[SERVER] LSA Search Error: {e}")

    final_results = list(results_map.values())
    final_results.sort(key=lambda x: x['similarity'], reverse=True)
            
    return jsonify(final_results)

@app.route('/search-image', methods=['POST'])
def search_image_route():
    if PCA_MODEL is None: return jsonify({"error": "PCA Not Ready"}), 500
    if 'cover_image' not in request.files: return jsonify({"error": "No image"}), 400
    
    file = request.files['cover_image']
    save_path = os.path.join(BASE_DIR, 'query.jpg')
    file.save(save_path)
    
    try:
        results = pca.search_image_pca(save_path, PCA_MODEL)
        all_books = get_all_books_metadata()
        enriched_results = []
        
        for res in results[:10]: 
            search_id = os.path.basename(res['image_filename'])
            book_details = next((b for b in all_books if b['id'] == search_id), None)
            
            if book_details:
                bd = book_details.copy()
                dist = res['score']
                sensitivity = 5000 
                percentage = np.exp(-dist / sensitivity)
                bd['similarity'] = float(percentage)
                enriched_results.append(bd)
            else:
                print(f"[DEBUG] Could not find metadata for cleaned ID: {search_id}")

        return jsonify(enriched_results)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

def read_book_content(txt_filename):
    txt_path = os.path.join(DATA_ROOT, "txt", txt_filename)
    if not os.path.exists(txt_path):
        return "Content file not found."
    try:
        with open(txt_path, 'r', encoding='utf-8', errors='ignore') as f:
            return f.read()
    except Exception as e:
        return f"Error reading file: {str(e)}"

@app.route('/books/<path:book_id>', methods=['GET'])
def get_book_detail(book_id):
    all_books = get_all_books_metadata()
    book = next((b for b in all_books if b['id'] == book_id), None)
    
    if book:
        full_content = read_book_content(book['txt_filename'])
        book_with_content = book.copy()
        book_with_content['content'] = full_content 
        
        return jsonify(book_with_content)
        
    return jsonify({"error": "Book not found"}), 404

@app.route('/recommendations/<path:book_id>', methods=['GET'])
def get_recommendations(book_id):
    if LSA_MODEL is None: return jsonify([])
    
    all_books = get_all_books_metadata()
    
    target_book = next((b for b in all_books if b['id'] == book_id), None)
    if not target_book: return jsonify([])
    
    target_txt = target_book['txt_filename']
    
    lsa_results = lsa_engine.get_similar_books(target_txt, LSA_MODEL, top_k=10)
    
    recommendations = []
    for res in lsa_results:
        match = next((b for b in all_books if b['txt_filename'] == res['filename']), None)
        if match:
            book_data = match.copy()
            book_data['similarity'] = res['score']
            recommendations.append(book_data)
            
    return jsonify(recommendations)

@app.route('/search-document', methods=['POST'])
def search_document_route():
    if LSA_MODEL is None: return jsonify({"error": "LSA Not Ready"}), 500
    if 'document' not in request.files: return jsonify({"error": "No document uploaded"}), 400
    
    file = request.files['document']
    try:
        content = file.read().decode('utf-8', errors='ignore')
    except Exception as e:
        return jsonify({"error": f"Failed to read file: {str(e)}"}), 400
    
    results = lsa_engine.search_lsa(content, LSA_MODEL)
    
    all_books = get_all_books_metadata()
    matched_books = []
    
    for res in results:
        match = next((b for b in all_books if b['txt_filename'] == res['filename']), None)
        if match:
            book_data = match.copy()
            book_data['similarity'] = res['score']
            matched_books.append(book_data)
            
    return jsonify(matched_books)

if __name__ == '__main__':
    app.run(debug=True, port=8000)