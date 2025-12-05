export interface Book {
  id: string | number;
  title: string;
  author: string;
  year: string | number;
  cover: string;
  snippet?: string;    
  similarity?: number; 
  contents?: string;
}

const API_BASE_URL = "http://localhost:8000";

export const getAllBooks = async (): Promise<Book[]> => {
  const response = await fetch(`${API_BASE_URL}/books`);
  if (!response.ok) throw new Error("Gagal load buku");
  return await response.json();
};

export const searchByLSA = async (query: string): Promise<Book[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/search-text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: query }),
    });
    
    if (!response.ok) throw new Error("LSA search failed");
    return await response.json();
  } catch (error) {
    console.error("LSA Search Error:", error);
    return [];
  }
};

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
    console.error(error);
    return [];
  }
};

export const getBookById = async (id: string): Promise<Book | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/books/${id}`);
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    return null;
  }
};

export const getRecommendations = async (id: string): Promise<Book[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/recommendations/${id}`);
    if (!response.ok) return [];
    return await response.json();
  } catch (error) {
    return [];
  }
};

