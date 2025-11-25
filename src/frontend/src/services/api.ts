// src/services/api.ts
import { books } from '../data'; // Import fake data here

// 1. Simulate getting all books (Simulates GET /books)
export const getBooks = async () => {
  // Simulate a 1-second server delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return books;
};

// 2. Simulate searching by image (Simulates POST /search-image)
export const searchByImage = async (file: File) => {
  console.log("Uploading", file.name);
  await new Promise(resolve => setTimeout(resolve, 2000)); // Longer delay for PCA
  return books.slice(0, 3); // Return random 3 books
};

// 3. Simulate recommendations (Simulates GET /recommendations)
export const getRecommendations = async (id: number) => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return books.filter(b => b.id !== id).slice(0, 3);
};