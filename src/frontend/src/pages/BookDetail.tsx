import { useParams, useNavigate } from 'react-router-dom';
import { books } from '../data'; 
import BookCard from '../components/BookCard'; // Import BookCard

const BookDetail = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();

  // 1. Find the current book
  const book = books.find((b) => b.id === Number(id));

  // 2. SIMULATE "Related Books" (LSA Algorithm Placeholder)
  // In a real app, you would fetch this from API: /api/recommendations?id=1
  // Here, we just take other books that are NOT the current one
  const relatedBooks = books
    .filter((b) => b.id !== Number(id)) // Remove current book
    .slice(0, 3); // Take only 3 recommendations

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Book Not Found</h1>
        <button 
          onClick={() => navigate('/')}
          className="text-blue-600 hover:underline"
        >
          Return to Library
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white p-6">
      
      {/* Navigation */}
      <div className="max-w-6xl mx-auto">
        <button 
          onClick={() => navigate('/')}
          className="mb-6 flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors"
        >
          ← Back to Library
        </button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Left: Image */}
          <div className="md:col-span-1">
            <div className="rounded-lg overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700 sticky top-6">
              <img 
                src={book.cover} 
                alt={book.title} 
                className="w-full h-auto object-cover"
              />
            </div>
          </div>

          {/* Right: Details */}
          <div className="md:col-span-2 flex flex-col">
            <h1 className="text-4xl md:text-5xl font-bold mb-2">{book.title}</h1>
            <p className="text-xl text-gray-500 dark:text-gray-400 mb-6">{book.author}</p>
            
            <div className="prose dark:prose-invert max-w-none mb-10">
              <h3 className="text-2xl font-semibold mb-4 border-b dark:border-gray-700 pb-2">Synopsis</h3>
              <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300">
                {book.synopsis}
              </p>
            </div>

            {/* Stats Tags */}
            <div className="flex gap-4 mb-12">
               <div className="bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-lg text-center">
                 <span className="block text-xs text-gray-500 uppercase">Year</span>
                 <span className="font-bold">{book.year}</span>
               </div>
            </div>

            {/* --- NEW SECTION: RELATED BOOKS (LSA) --- */}
            <div className="mt-auto">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                Recommended Books
                <span className="text-xs font-normal bg-blue-100 text-blue-600 px-2 py-1 rounded-full">Based on LSA</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedBooks.map((related) => (
                  <div 
                    key={related.id} 
                    onClick={() => {
                      navigate(`/book/${related.id}`);
                      window.scrollTo(0, 0); // Scroll to top when clicking recommendation
                    }} 
                    className="cursor-pointer"
                  >
                    {/* Reusing your BookCard component but slightly smaller */}
                    <BookCard 
                      title={related.title} 
                      author={related.author} 
                      year={related.year} 
                      coverUrl={related.cover} 
                    />
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetail;