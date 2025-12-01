import { useState } from 'react';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
import { useNavigate } from 'react-router-dom'; 
import { books } from '../data';

const Home = () => {
  const navigate = useNavigate();
  
  // State for Text Search
  const [searchTerm, setSearchTerm] = useState("");
  
  // State for Image Search (PCA Results)
  // We start as 'null' so we know when to show the default list vs upload results
  const [imageSearchResults, setImageSearchResults] = useState<typeof books | null>(null);

  // LOGIC: Decide which books to show
  // 1. If we have image results, show them.
  // 2. Otherwise, filter the default list based on text input.
  const displayedBooks = imageSearchResults 
    ? imageSearchResults 
    : books.filter((book) => 
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase())
      );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      
      {/* Navbar now handles both Text and Image inputs */}
      <Navbar 
        onSearch={(text) => {
          setSearchTerm(text);
          // Optional: If user types, we clear the image search results
          if (text) setImageSearchResults(null); 
        }}
        onImageSearch={(results) => {
          setImageSearchResults(results);
          setSearchTerm(""); // Clear text search when image is uploaded
        }} 
      />
      
      <div className="p-8">
        <header className="mb-10 max-w-6xl mx-auto flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">
              {imageSearchResults ? "Visual Search Results" : "Library Collection"}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Showing {displayedBooks.length} results
            </p>
          </div>

          {/* Button to Reset the view if currently looking at Image Results */}
          {imageSearchResults && (
            <button 
              onClick={() => setImageSearchResults(null)}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              Clear Search &times;
            </button>
          )}
        </header>

        <main className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {displayedBooks.length > 0 ? (
            displayedBooks.map((book) => (
              <div key={book.id} onClick={() => navigate(`/book/${book.id}`)} className="cursor-pointer">
                <BookCard 
                  title={book.title}
                  author={book.author}
                  year={book.year}
                  // Handle potential difference in API naming (backend might return 'cover' or 'coverUrl')
                  coverUrl={book.cover || (book as any).coverUrl} 
                />
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20">
              <p className="text-gray-500 text-lg">No books found.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Home;