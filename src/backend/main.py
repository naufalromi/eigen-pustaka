import os
import json
import random
import re
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from search_engine import search

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_ROOT = os.path.join(BASE_DIR, '..', '..', 'data') 
TEST_FOLDER = os.path.join(BASE_DIR, '..', '..', 'test')
MAPPER_PATH = os.path.join(DATA_ROOT, 'mapper.json')

def get_metadata_from_txt(txt_relative_path):
    full_path = os.path.join(DATA_ROOT, txt_relative_path)

    author = "Unknown Author"
    contents = "No content available."

    if not os.path.exists(full_path):
        return author, contents

    try:
        with open(full_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read() 

            header = content[:10000]
            match_standard = re.search(r"Author:\s*(.+)", header, re.IGNORECASE)
            match_by = re.search(r"^\s*by\s+([A-Z][a-zA-Z \.]+)", header, re.MULTILINE)

            if match_standard:
                author = match_standard.group(1).strip()
            elif match_by:
                author = match_by.group(1).strip()

            author = author.replace('*', '').strip()
            contents = content.strip()

    except Exception as e:
        print(f"Error reading text file: {e}")

    return author, contents

def get_all_books_from_mapper():
    books = []
    
    if not os.path.exists(MAPPER_PATH):
        return []

    with open(MAPPER_PATH, 'r') as f:
        data = json.load(f)

    for key, info in data.items():
        cover_filename = os.path.basename(info['cover'])
        
        author, contents = get_metadata_from_txt(info['txt'])

        books.append({
            "id": cover_filename,
            "title": info['title'],
            "author": author,     
            "year": "N/A",
            "cover": f"http://localhost:8000/images/{cover_filename}",
            "contents": contents
        })
    
    return books

@app.route('/images/<path:filename>')
def serve_image(filename):
    return send_from_directory(os.path.join(DATA_ROOT, 'covers'), filename)

@app.route('/search-image', methods=['POST'])
def search_image_route():
    if 'cover_image' not in request.files:
        return jsonify({"error": "No image uploaded"}), 400
    
    file = request.files['cover_image']
    
    if not os.path.exists(TEST_FOLDER):
        os.makedirs(TEST_FOLDER)
        
    save_path = os.path.join(TEST_FOLDER, 'test_query.jpg')
    file.save(save_path)
    
    try:
        results = search(save_path)
        all_books = get_all_books_from_mapper()
        enriched_results = []
        for res in results:
            book_details = next((b for b in all_books if b['id'] == res['id']), None)
            if book_details:
                book_details_copy = book_details.copy()
                book_details_copy['author'] = f"{book_details['author']} ({res['author']})"
                enriched_results.append(book_details_copy)
        
        return jsonify(enriched_results)
        
    except Exception as e:
        print("Search Error:", e)
        return jsonify({"error": str(e)}), 500

@app.route('/books', methods=['GET'])
def get_books():
    books = get_all_books_from_mapper()
    query = request.args.get('query', '').lower()
    if query:
        books = [b for b in books if query in b['title'].lower() or query in b['author'].lower()]
    return jsonify(books)

@app.route('/books/<path:book_id>', methods=['GET'])
def get_book_detail(book_id):
    books = get_all_books_from_mapper()
    book = next((b for b in books if b['id'] == book_id), None)
    if book:
        return jsonify(book)
    else:
        return jsonify({"error": "Book not found"}), 404

@app.route('/recommendations/<path:book_id>', methods=['GET'])
def get_recommendations(book_id):
    books = get_all_books_from_mapper()
    other_books = [b for b in books if b['id'] != book_id]
    random.shuffle(other_books)
    return jsonify(other_books[:3])

if __name__ == '__main__':
    print(f"Server running...")
    app.run(debug=True, port=8000)