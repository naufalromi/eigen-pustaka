export interface Book {
  id: string | number;
  title: string;
  author: string;
  year: string | number;
  cover: string;
  similarity?: number; 
  match_type?: string;
  contents?: string;
}

const API_BASE_URL = "http://localhost:8000";

// Get all books
export const getAllBooks = async (): Promise<Book[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/books`);
    if (!response.ok) throw new Error("Failed to fetch books");
    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    return [];
  }
};

// PCA: Search by image
export const searchByImage = async (file: File): Promise<Book[]> => {
  const formData = new FormData();
  formData.append('cover_image', file);

  try {
    const response = await fetch(`${API_BASE_URL}/search-image`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) throw new Error("Image search failed");
    return await response.json();
  } catch (error) {
    console.error("PCA Image Search Error:", error);
    return [];
  }
};

// LSA: Search by keyword/text
export const searchByLSA = async (query: string): Promise<Book[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/search-keyword`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keyword: query, top_k: 20 }),
    });
    
    if (!response.ok) throw new Error("LSA keyword search failed");
    return await response.json();
  } catch (error) {
    console.error("LSA Keyword Search Error:", error);
    return [];
  }
};

// LSA: Search by document (bonus feature)
export const searchByDocument = async (file: File): Promise<Book[]> => {
  const formData = new FormData();
  formData.append('document', file);
  formData.append('top_k', '20');

  try {
    const response = await fetch(`${API_BASE_URL}/search-document`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) throw new Error("LSA document search failed");
    return await response.json();
  } catch (error) {
    console.error("LSA Document Search Error:", error);
    return [];
  }
};

// Get book by ID
export const getBookById = async (id: string): Promise<Book | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/books/${id}`);
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("Get Book Error:", error);
    return null;
  }
};

// LSA: Get recommendations for a book
export const getRecommendations = async (id: string, top_k: number = 6): Promise<Book[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/recommendations/${id}?top_k=${top_k}`);
    if (!response.ok) return [];
    return await response.json();
  } catch (error) {
    console.error("LSA Recommendations Error:", error);
    return [];
  }
};
