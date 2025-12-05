import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
import { getBookById, getRecommendations, type Book } from '../services/api';

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState<Book | null>(null);
  const [relatedBooks, setRelatedBooks] = useState<Book[]>([]); 
  const [isLoading, setIsLoading] = useState(true);

  const handleSearchResults = (results: Book[], type: string) => {
    console.log("Search triggered from Detail Page:", type);
    // Navigate to Home.
    navigate('/', { state: { searchResults: results, searchType: type } });
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setIsLoading(true);
      window.scrollTo(0, 0);

      try {
        const foundBook = await getBookById(id);
        setBook(foundBook);

        if (foundBook) {
          const recs = await getRecommendations(id);
          setRelatedBooks(recs);
        }
      } catch (error) {
        console.error("Failed to fetch book details:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Book Not Found</h1>
        <button
          onClick={() => navigate('/')}
          className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          Return to Library
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
      {/* FIX 1: Pass the required prop to Navbar */}
      <Navbar onSearchResults={handleSearchResults} />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/')}
          className="mb-6 flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Library
        </button>

        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden mb-12 animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:gap-8">
            
            <div className="md:col-span-1 bg-gray-50 dark:bg-gray-800/50 p-8 flex flex-col items-center text-center border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-700">
              <div className="w-full max-w-[280px] shadow-2xl rounded-lg overflow-hidden mb-6 transform hover:scale-105 transition-transform duration-300">
                <img
                  src={book.cover}
                  alt={book.title}
                  className="w-full h-auto object-cover"
                />
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-2">
                {book.title}
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">
                {book.author}
              </p>
            </div>

            <div className="md:col-span-2 p-8 md:p-10 flex flex-col h-[600px]"> 
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 border-b pb-2 border-gray-200 dark:border-gray-700">
                Content Preview
              </h2>
              
              <div className="flex-grow overflow-y-auto pr-4 border border-gray-100 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900/50 custom-scrollbar">
                <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300 text-justify whitespace-pre-wrap font-serif">
                  {/* FIX 2: Safely check for 'content' (Backend) or 'contents' (Interface) */}
                  {(book as any).content || (book as any).contents || "No content preview available."}
                </p>
              </div>
              
              {book.year && book.year !== 'N/A' && (
                <div className="mt-6 flex items-center gap-2">
                  <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded dark:bg-blue-200 dark:text-blue-800">
                    Year: {book.year}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <section className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-3 mb-6">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              Similar Books
            </h3>
            <span className="text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-2.5 py-0.5 rounded-full border border-green-200 dark:border-green-800">
              LSA Recommendation
            </span>
          </div>

          {relatedBooks.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {relatedBooks.map((related) => (
                <div 
                  key={related.id} 
                  onClick={() => {
                    navigate(`/book/${related.id}`);
                    window.scrollTo(0, 0); 
                  }} 
                  className="cursor-pointer transition-all duration-300 hover:-translate-y-2 hover:shadow-xl rounded-xl group"
                >
                  <div className="relative">
                    <BookCard
                      title={related.title}
                      author={related.author}
                      year={related.year}
                      coverUrl={related.cover}
                    />
                    {related.similarity && (
                      <div className="absolute top-2 right-2 bg-green-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg z-10 opacity-90 group-hover:opacity-100">
                        {(related.similarity * 100).toFixed(0)}% Match
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 shadow-sm">
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                No similar books found in the database.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default BookDetail;