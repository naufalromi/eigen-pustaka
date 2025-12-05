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
      <Navbar onSearch={() => navigate('/')} onImageSearch={() => navigate('/')} />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/')}
          className="mb-6 flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Library
        </button>

        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden mb-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:gap-8">
            
            <div className="md:col-span-1 bg-gray-50 dark:bg-gray-800/50 p-8 flex flex-col items-center text-center border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-700">
              <div className="w-full max-w-[280px] shadow-2xl rounded-lg overflow-hidden mb-6 rotate-1 hover:rotate-0 transition-transform duration-300">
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
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Content Preview
              </h2>
              
              <div className="flex-grow overflow-y-auto pr-4 border border-gray-100 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900/50">
                <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300 text-justify whitespace-pre-wrap font-serif">
                  {book.contents ? book.contents.substring(0, 2000) + "..." : "No content available."}
                </p>
              </div>
              
              {book.year && book.year !== 'N/A' && (
                <div className="mt-6">
                  <span className="inline-block bg-gray-200 dark:bg-gray-700 rounded-full px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Year: {book.year}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <section>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
            Similar Books (LSA)
            <span className="text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-2.5 py-0.5 rounded-full">
              Top 10 Recommendations
            </span>
          </h3>

          {relatedBooks.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {relatedBooks.map((related) => (
                <div key={related.id} onClick={() => navigate(`/book/${related.id}`)} className="cursor-pointer transition-transform hover:scale-105 relative group">
                  <BookCard
                    title={related.title}
                    author={related.author}
                    year={related.year}
                    coverUrl={related.cover}
                  />
                  {related.similarity && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-md z-10">
                      {(related.similarity * 100).toFixed(0)}%
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-gray-50 dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
              <p className="text-gray-500 dark:text-gray-400">No similar books found in the database.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default BookDetail;