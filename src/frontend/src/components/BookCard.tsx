import React from 'react';

interface BookCardProps {
  title: string;
  author: string;
  coverUrl: string;
  year: number;
}

const BookCard: React.FC<BookCardProps> = ({ title, author, coverUrl, year }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col h-full hover:-translate-y-1 transition-transform duration-300">
      
      {/* Image Section: Forced to be a nice vertical rectangle */}
      <div className="relative w-full aspect-[2/3] bg-gray-200">
        <img 
          src={coverUrl} 
          alt={title} 
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>

      {/* Content Section */}
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight mb-1">
          {title}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          {author}
        </p>
        
        <div className="mt-auto flex justify-between items-center border-t border-gray-100 dark:border-gray-700 pt-3">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
            {year}
          </span>
          <button className="text-sm text-blue-600 hover:text-blue-800 font-semibold">
            Details →
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookCard;