import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
import Pagination from '../components/Pagination';
import SearchLSA from '../components/SearchLSA';
import { getAllBooks, searchByLSA, type Book } from '../services/api'; 

const Home = () => {
  const navigate = useNavigate();

  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [imageSearchResults, setImageSearchResults] = useState<Book[] | null>(null);
  const [lsaResults, setLsaResults] = useState<Book[] | null>(null);
  
  const [showLsaPanel, setShowLsaPanel] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8); 

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const data = await getAllBooks();
        setBooks(data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleResetHome = () => {
    setSearchTerm("");           
    setImageSearchResults(null); 
    setLsaResults(null);            
    setShowLsaPanel(false);  
    setCurrentPage(1);           
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLsaSearch = async (query: string) => {
    setIsLoading(true);
    try {
      const results = await searchByLSA(query);
      setLsaResults(results);
      setImageSearchResults(null);
      setSearchTerm("");
      setCurrentPage(1);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  let displayedBooks = books;
  if (imageSearchResults) {
    displayedBooks = imageSearchResults;
  } else if (lsaResults) {
    displayedBooks = lsaResults;
  } else {
    displayedBooks = books.filter((book) => 
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  const indexOfLastBook = currentPage * itemsPerPage;
  const indexOfFirstBook = indexOfLastBook - itemsPerPage;
  const currentBooks = displayedBooks.slice(indexOfFirstBook, indexOfLastBook);

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      
      <Navbar 
        onSearch={(text) => {
          setSearchTerm(text);
          if (text) {
            setImageSearchResults(null);
            setLsaResults(null);
          }
          setCurrentPage(1);
        }}
        onImageSearch={(results) => {
          setImageSearchResults(results as Book[]);
          setLsaResults(null);
          setSearchTerm("");
          setCurrentPage(1);
        }}
        onHomeClick={handleResetHome} 
      />
      
      <div className="p-8">
        <div className="max-w-6xl mx-auto mb-6 flex justify-end">
          <button 
            onClick={() => setShowLsaPanel(!showLsaPanel)}
            className={`px-4 py-2 rounded-full font-medium text-sm transition-all border
              ${showLsaPanel 
                ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100' 
                : 'bg-white text-blue-600 border-blue-200 hover:bg-blue-50'
              }`}
          >
            {showLsaPanel ? "Close LSA Search" : "Try LSA Search"}
          </button>
        </div>

        {showLsaPanel && (
          <div className="max-w-4xl mx-auto mb-8">
            <SearchLSA onSearch={handleLsaSearch} isLoading={isLoading} />
          </div>
        )}

        <header className="mb-10 max-w-6xl mx-auto flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">
              {imageSearchResults 
                ? "Visual Search Results" 
                : lsaResults 
                  ? "LSA Document Results" 
                  : "Library Collection"}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {isLoading 
                ? "Loading..." 
                : `Showing ${displayedBooks.length > 0 ? indexOfFirstBook + 1 : 0} - ${Math.min(indexOfLastBook, displayedBooks.length)} of ${displayedBooks.length} results`}
            </p>
          </div>

          {(imageSearchResults || lsaResults) && (
            <button 
              onClick={handleResetHome}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              Clear Search &times;
            </button>
          )}
        </header>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <main className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {currentBooks.length > 0 ? (
                currentBooks.map((book) => (
                  <div key={book.id} onClick={() => navigate(`/book/${book.id}`)} className="cursor-pointer relative">
                    <BookCard 
                      title={book.title}
                      author={book.author}
                      year={book.year}
                      coverUrl={book.cover} 
                    />
                     {book.similarity && (
                        <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded shadow-md z-10">
                          {(book.similarity * 100).toFixed(0)}% Match
                        </div>
                      )}
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-20">
                  <p className="text-gray-500 text-lg">No books found.</p>
                </div>
              )}
            </div>

            {displayedBooks.length > itemsPerPage && (
              <Pagination 
                itemsPerPage={itemsPerPage}
                totalItems={displayedBooks.length}
                paginate={paginate}
                currentPage={currentPage}
              />
            )}
          </main>
        )}
      </div>
    </div>
  );
};

export default Home;