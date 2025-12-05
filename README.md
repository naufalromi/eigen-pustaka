# EigenPustaka | IF2123 Tubes 1 Aljabar Linier dan Geometri
# Ibeprofen 
# Group Members
| Nama | NIM |
| --- | --- |
| Kloce Paul William Saragih | 13524040 |
| Muhammad Naufal Romi Annafi | 13524058 |
| Nathan E. C. Marpaung | 13524062 |

> *Smart E-Library powered by Linear Algebra (PCA & LSA)*

**EigenPustaka** is a web-based digital library application that leverages Linear Algebra concepts to enhance search functionality. Unlike traditional libraries that rely solely on string matching, EigenPustaka allows users to:

1.  **Search by Image (Image Retrieval):** Find books by uploading a cover image using **Principal Component Analysis (PCA)** and Euclidean Distance.
2.  **Semantic Search & Recommendations:** Find books based on content relevance (synopsis/text) using **Latent Semantic Analysis (LSA)** and Cosine Similarity.

This project was built to fulfill the requirements for the Linear Algebra and Geometry (Algeo02) major assignment.

## System Architecture

The application follows a decoupled **Client-Server** architecture:

1.  **Frontend (React + Vite):** Serves as the user interface. It handles user inputs (text/images) and communicates with the backend via RESTful API.
2.  **Backend (Python Flask):** Acts as the computational engine.
      * Processes images using **OpenCV** and calculates **Eigenfaces**.
      * Processes text documents using **LSA/SVD** to find semantic similarities.
3.  **Data Storage:** Uses a local file system (`data/covers` and `data/txt`) mapped via a JSON configuration (`mapper.json`).

## Prerequisites

Before running the project, ensure you have the following installed:

  * [Node.js](https://nodejs.org/) (v18 or higher)
  * [Python](https://www.python.org/) (v3.10 or higher)

## Installation & Getting Started

Since this is a full-stack application, you need to run the Backend and Frontend in **two separate terminals**.

### 1\. Backend Setup (Python)

Open your first terminal, navigate to the backend folder, and install the dependencies.

```shell
# Navigate to backend
cd src/backend

# (Optional) Create and activate a virtual environment
python -m venv venv
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

# Install required libraries
pip install flask flask-cors numpy opencv-python pillow

# Start the Flask Server
python main.py
```

The backend will start running at `http://127.0.0.1:8000`.

### 2\. Frontend Setup (React)

Open a **new** terminal (keep the backend running), navigate to the frontend folder, and start the UI.

```shell
# Navigate to frontend
cd src/frontend

# Install dependencies
npm install

# Start the Development Server
npm run dev
```

The frontend will start at `http://localhost:5173`. Open this URL in your browser.

## Features

  * **Visual Search (PCA):** Upload a book cover image to find the most visually similar books in the database.
  * **Keyword & Document Search (LSA):** Search for books by typing abstract concepts or uploading a text file. The system understands context, not just exact keywords.
  * **Smart Recommendations:** When viewing a book detail, the system recommends other books with similar content using LSA.
  * **Dark Mode:** Fully responsive interface with automatic Dark/Light mode support.
  * **Responsive Grid:** Optimized for both desktop and mobile viewing.

## Configuration (Adding Data)

To add new books to the library, place your files in the `data` folder and update the `mapper.json`.

**Folder Structure:**

```
root
├───data
│   ├───cover
│   ├───txt
│   └───mapper.json
├───docs
├───src
│   ├───backend
│   └───frontend
├───test
├───.gitignore
├───README.md
└───LICENSE
```

**mapper.json format:**

```json
{
    "book_id": {
        "title": "Book Title",
        "cover": "covers/filename.jpg",
        "txt": "txt/filename.txt",
    }
}
```

## Tech Stack

### Frontend

  * **Framework:** React (TypeScript)
  * **Build Tool:** Vite
  * **Styling:** Tailwind CSS
  * **Routing:** React Router DOM
  * **Icons:** Lucide React

### Backend

  * **Language:** Python
  * **Server:** Flask
  * **Math & Processing:** NumPy, OpenCV (cv2), Pillow (PIL)
  * **Algorithms:** \* PCA (Principal Component Analysis) for Images.
      * SVD (Singular Value Decomposition) for Text/LSA.