import { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';

interface Book {
  id: string | number;
  title: string;
  author: string;
  cover: string;
  year?: string;
}

interface BookRowProps {
  title: string;
  books: Book[];
  onBookClick: (id: string | number) => void;
}

const BookRow: React.FC<BookRowProps> = ({ title, books, onBookClick }) => {
  const [scrollPosition, setScrollPosition] = useState(0);
  const [hoveredBook, setHoveredBook] = useState<string | number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const displayBooks = books.slice(0, 8);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;

    const container = scrollContainerRef.current;
    const scrollAmount = container.clientWidth * 0.8;
    const newPosition = direction === 'left' 
      ? Math.max(0, scrollPosition - scrollAmount)
      : Math.min(container.scrollWidth - container.clientWidth, scrollPosition + scrollAmount);

    container.scrollTo({
      left: newPosition,
      behavior: 'smooth'
    });

    setScrollPosition(newPosition);
  };

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      setScrollPosition(scrollContainerRef.current.scrollLeft);
    }
  };

  const canScrollLeft = scrollPosition > 0;
  const canScrollRight = scrollContainerRef.current 
    ? scrollPosition < scrollContainerRef.current.scrollWidth - scrollContainerRef.current.clientWidth - 10
    : false;

  if (!displayBooks || displayBooks.length === 0) return null;

  return (
    <div className="group relative px-4 md:px-8 mb-10">
      
      <h2 className="text-gray-900 dark:text-white text-lg md:text-xl font-bold mb-4">
        {title}
      </h2>

      <div className="relative">
        
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-0 bottom-0 z-40 w-10 bg-gradient-to-r from-white dark:from-gray-900 to-transparent flex items-center justify-start opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            aria-label="Scroll left"
          >
            <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 shadow-lg flex items-center justify-center hover:scale-110 transition-transform border border-gray-200 dark:border-gray-700">
              <ChevronLeft className="w-4 h-4 text-gray-900 dark:text-white" />
            </div>
          </button>
        )}

        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex gap-2 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          {displayBooks.map((book) => (
            <div
              key={book.id}
              onClick={() => onBookClick(book.id)}
              onMouseEnter={() => setHoveredBook(book.id)}
              onMouseLeave={() => setHoveredBook(null)}
              className="flex-none w-24 md:w-28 cursor-pointer"
            >
              <div className="relative rounded-lg overflow-hidden bg-white dark:bg-gray-800 shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 group/card"
                   style={{
                     transform: hoveredBook === book.id ? 'translateY(-4px) scale(1.05)' : 'translateY(0) scale(1)',
                     zIndex: hoveredBook === book.id ? 20 : 1
                   }}>
                
                <div className="relative aspect-[2/3] bg-gray-100 dark:bg-gray-700">
                  <img
                    src={book.cover}
                    alt={book.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  
                  <div 
                    className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent transition-opacity duration-300 ${
                      hoveredBook === book.id ? 'opacity-100' : 'opacity-0'
                    }`}
                  />

                  {hoveredBook === book.id && (
                    <div className="absolute inset-0 flex items-center justify-center animate-fade-in">
                      <button className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-2 py-1 rounded font-semibold text-[10px] flex items-center gap-1 shadow-lg hover:scale-105 transition-transform">
                        <Eye className="w-3 h-3" />
                        View
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-2 space-y-0.5">
                  <h3 className="text-gray-900 dark:text-white text-[10px] md:text-xs font-bold line-clamp-2 leading-tight min-h-[1.8rem]">
                    {book.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-[9px] line-clamp-1">
                    {book.author}
                  </p>
                  
                  {book.year && book.year !== 'N/A' && (
                    <span className="inline-block text-[8px] text-gray-500 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-1 py-0 rounded">
                      {book.year}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-0 bottom-0 z-40 w-10 bg-gradient-to-l from-white dark:from-gray-900 to-transparent flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            aria-label="Scroll right"
          >
            <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 shadow-lg flex items-center justify-center hover:scale-110 transition-transform border border-gray-200 dark:border-gray-700">
              <ChevronRight className="w-4 h-4 text-gray-900 dark:text-white" />
            </div>
          </button>
        )}
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default BookRow;