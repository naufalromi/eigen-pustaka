import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; 
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import { getAllBooks, type Book } from '../services/api';

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation(); 
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchResults, setSearchResults] = useState<Book[] | null>(null);
  const [searchType, setSearchType] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const booksPerPage = 24; 
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    if (location.state) {
      const { searchResults: incomingResults, searchType: incomingType, searchQuery: incomingQuery } = location.state;
      if (incomingResults) {
        setSearchResults(incomingResults);
        setSearchType(incomingType || 'Search');
        setSearchQuery(incomingQuery || '');
        window.history.replaceState({}, document.title);
      }
    }
  }, [location]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const data = await getAllBooks();
        setBooks(data);
      } catch (error) {
        console.error("Error loading books:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSearchResults = (results: Book[], type: string, query: string) => {
    setSearchResults(results);
    setSearchType(type);
    setSearchQuery(query);
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearSearch = () => {
    setSearchResults(null);
    setSearchType('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Determine which books to display
  const displayBooks = searchResults || books;
  
  // Calculate pagination
  const indexOfLastBook = currentPage * booksPerPage;
  const indexOfFirstBook = indexOfLastBook - booksPerPage;
  const currentBooks = displayBooks.slice(indexOfFirstBook, indexOfLastBook);
  const totalPages = Math.ceil(displayBooks.length / booksPerPage);

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  // Generate page numbers
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 7;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors duration-300">
        <div className="text-center">
          <div className="w-14 h-14 border-3 border-gray-300 dark:border-gray-700 border-t-gray-800 dark:border-t-gray-300 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800 dark:text-gray-200 text-base font-medium">Loading Library</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      
      <Navbar onSearchResults={handleSearchResults} />
      
      <div className="pt-[72px]">
        
        {/* Only show Hero if NOT searching */}
        {!searchResults && <Hero books={books.slice(0, 8)} />}
        
        <div className="px-6 md:px-12 py-12">
          
          <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-gray-900 dark:text-gray-100 text-2xl font-semibold mb-1">
                {searchResults ? (
                  <span>
                    Search Results for <span className="text-blue-600 dark:text-blue-400">"{searchQuery}"</span>
                  </span>
                ) : (
                  'All Books'
                )}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {searchResults ? (
                  <>
                    {displayBooks.length} books found
                    <span className="mx-2">•</span>
                    <span className="font-medium text-gray-500">{searchType}</span>
                  </>
                ) : (
                  <>
                    Showing {indexOfFirstBook + 1}–{Math.min(indexOfLastBook, displayBooks.length)} of {displayBooks.length} books
                  </>
                )}
              </p>
            </div>
            
            {searchResults && (
              <button
                onClick={clearSearch}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm font-medium transition-colors"
              >
                ← Clear Search
              </button>
            )}
          </div>
          
          {/* BOOK GRID */}
          {currentBooks.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
                {currentBooks.map((book) => (
                  <div
                    key={book.id}
                    onClick={() => navigate(`/book/${book.id}`)}
                    className="group cursor-pointer"
                  >
                    <div className="bg-white dark:bg-gray-850 border border-gray-200 dark:border-gray-800 overflow-hidden transition-all duration-200 hover:border-gray-400 dark:hover:border-gray-700 hover:shadow-md">
                      
                      {/* Book Cover */}
                      <div className="relative aspect-[2/3] bg-gray-100 dark:bg-gray-800">
                        <img
                          src={book.cover}
                          alt={book.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <div className="absolute bottom-0 left-0 right-0 p-3">
                            <p className="text-white text-xs font-medium">View Details →</p>
                          </div>
                        </div>

                        {/* Similarity Badge */}
                        {book.similarity && (
                          <div className="absolute top-2 right-2 bg-green-700 dark:bg-green-600 text-white text-xs font-semibold px-2 py-1">
                            {(book.similarity * 100).toFixed(0)}%
                          </div>
                        )}
                      </div>

                      <div className="p-3">
                        <h3 className="text-gray-900 dark:text-gray-100 text-sm font-medium line-clamp-2 leading-snug mb-1 min-h-[2.5rem]">
                          {book.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 text-xs line-clamp-1">
                          {book.author}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination UI */}
              {totalPages > 1 && (
                <div className="mt-12 flex justify-center items-center gap-2">
                  <button
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-850 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>

                  {getPageNumbers().map((page, index) => (
                    page === '...' ? (
                      <span key={`dots-${index}`} className="px-2 text-gray-500 dark:text-gray-500">...</span>
                    ) : (
                      <button
                        key={page}
                        onClick={() => paginate(page as number)}
                        className={`min-w-[38px] px-3 py-2 text-sm font-medium transition-colors ${
                          currentPage === page
                            ? 'bg-gray-900 dark:bg-gray-200 text-white dark:text-gray-900 border border-gray-900 dark:border-gray-200'
                            : 'text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-850 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  ))}

                  <button
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-850 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 bg-gray-100 dark:bg-gray-850 border border-gray-200 dark:border-gray-800">
              <div className="max-w-md mx-auto">
                <p className="text-gray-700 dark:text-gray-300 text-lg font-medium mb-2">No books found</p>
                <p className="text-gray-500 dark:text-gray-500 text-sm mb-6">Try adjusting your search criteria</p>
                {searchResults && (
                  <button
                    onClick={clearSearch}
                    className="px-5 py-2 bg-gray-900 dark:bg-gray-200 text-white dark:text-gray-900 text-sm font-medium hover:bg-gray-800 dark:hover:bg-gray-300 transition-colors"
                  >
                    Browse All Books
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;