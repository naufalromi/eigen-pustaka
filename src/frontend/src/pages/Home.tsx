import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
// 1. CHANGE: Import from Service, not Data file
import {getBooks, getRecommendations, searchByImage} from '../services/api'; 

const Home = () => {
  const navigate = useNavigate();

  // 2. CHANGE: State now holds data fetched from the "Server"
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true); // New state for loading

  const [searchTerm, setSearchTerm] = useState("");
  const [imageSearchResults, setImageSearchResults] = useState<Book[] | null>(null);

  // 3. CHANGE: Fetch data when page loads (The "Mount" phase)
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true); // Start loading
        const data = await getAllBooks(); // Call the Service
        setBooks(data); // Store the result
      } catch (error) {
        console.error("Failed to fetch library:", error);
      } finally {
        setIsLoading(false); // Stop loading (whether success or fail)
      }
    };

    fetchData();
  }, []); // Empty dependency array = run once on startup

  // Logic: Decide what to show
  const displayedBooks = imageSearchResults 
    ? imageSearchResults 
    : books.filter((book) => 
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase())
      );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      
      <Navbar 
        onSearch={(text) => {
          setSearchTerm(text);
          if (text) setImageSearchResults(null); 
        }}
        onImageSearch={(results) => {
          // 4. CHANGE: Type assertion ensures TypeScript knows these are Books
          setImageSearchResults(results as Book[]);
          setSearchTerm(""); 
        }} 
      />
      
      <div className="p-8">
        <header className="mb-10 max-w-6xl mx-auto flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">
              {imageSearchResults ? "Visual Search Results" : "Library Collection"}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {/* 5. CHANGE: Show different text while loading */}
              {isLoading ? "Loading books..." : `Showing ${displayedBooks.length} results`}
            </p>
          </div>

          {imageSearchResults && (
            <button 
              onClick={() => setImageSearchResults(null)}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              Clear Search &times;
            </button>
          )}
        </header>

        {/* 6. CHANGE: Show Loading State or Data */}
        {isLoading ? (
          // A Simple Loading Spinner / Skeleton Area
          <div className="max-w-6xl mx-auto flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <main className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayedBooks.length > 0 ? (
              displayedBooks.map((book) => (
                <div key={book.id} onClick={() => navigate(`/book/${book.id}`)} className="cursor-pointer">
                  <BookCard 
                    title={book.title}
                    author={book.author}
                    year={book.year}
                    coverUrl={book.cover} 
                  />
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20">
                <p className="text-gray-500 text-lg">No books found.</p>
              </div>
            )}
          </main>
        )}
      </div>
    </div>
  );
};

export default Home;