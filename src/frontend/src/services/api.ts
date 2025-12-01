export interface Book {
  id: number | string; 
  title: string;
  author: string;
  year: number | string;
  cover: string;
  contents?: string;
}

const API_URL = "http://localhost:8000"; 
export const getAllBooks = async (): Promise<Book[]> => {
  try {
    const response = await fetch(`${API_URL}/books`);
    if (!response.ok) throw new Error("Failed to fetch books");
    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    return []; 
  }
};

export const searchByImage = async (file: File): Promise<Book[]> => {
  const formData = new FormData();
  formData.append('cover_image', file);

  try {
    const response = await fetch(`${API_URL}/search-image`, {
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
    const response = await fetch(`${API_URL}/books/${id}`);
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    return null;
  }
};

export const getRecommendations = async (id: string): Promise<Book[]> => {
  try {
    const response = await fetch(`${API_URL}/recommendations/${id}`);
    if (!response.ok) return [];
    return await response.json();
  } catch (error) {
    return [];
  }
};