import React from 'react';

interface PaginationProps {
  itemsPerPage: number;
  totalItems: number;
  paginate: (pageNumber: number) => void;
  currentPage: number;
}

const Pagination: React.FC<PaginationProps> = ({
  itemsPerPage,
  totalItems,
  paginate,
  currentPage,
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  if (totalPages <= 1) return null;

  // Logika untuk membuat array halaman dengan '...' (dots)
  const getPageNumbers = () => {
    const delta = 1; // Jumlah halaman di kiri/kanan halaman aktif
    const range = [];
    const rangeWithDots: (number | string)[] = [];
    let l;

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
        range.push(i);
      }
    }

    for (let i of range) {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push('...');
        }
      }
      rangeWithDots.push(i);
      l = i;
    }

    return rangeWithDots;
  };

  const pageNumbers = getPageNumbers();

  return (
    <nav className="flex justify-center items-center mt-10 gap-2 select-none">
      {/* Tombol Previous */}
      <button
        onClick={() => paginate(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className={`px-3 py-2 rounded-md border text-sm font-medium transition-colors
          ${currentPage === 1 
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200' 
            : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-700'
          }`}
      >
        Prev
      </button>

      {/* Deretan Angka */}
      <div className="flex gap-1">
        {pageNumbers.map((number, index) => {
          if (number === '...') {
            return (
              <span key={`dots-${index}`} className="px-2 py-2 text-gray-500 dark:text-gray-400">
                ...
              </span>
            );
          }

          return (
            <button
              key={number}
              onClick={() => paginate(number as number)}
              className={`min-w-[40px] px-3 py-2 rounded-md border text-sm font-medium transition-colors duration-200
                ${currentPage === number
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-700'
                }`}
            >
              {number}
            </button>
          );
        })}
      </div>

      {/* Tombol Next */}
      <button
        onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className={`px-3 py-2 rounded-md border text-sm font-medium transition-colors
          ${currentPage === totalPages 
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200' 
            : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-700'
          }`}
      >
        Next
      </button>
    </nav>
  );
};

export default Pagination;