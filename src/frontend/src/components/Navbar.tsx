import React, { useState, useEffect } from 'react';
import { Camera, Sun, Moon } from 'lucide-react'; 
import SearchModal from './SearchModal';

interface NavbarProps {
  onSearch?: (query: string) => void; 
  onImageSearch?: (results: any[]) => void;
}

const Navbar: React.FC<NavbarProps> = ({ onSearch, onImageSearch }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Theme State
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') || 
             window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    if (newTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <>
      <nav className="bg-white dark:bg-gray-800 shadow sticky top-0 z-40 transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="font-bold text-xl text-gray-800 dark:text-white flex items-center gap-2">
            Library<span className="text-blue-600">App</span>
          </div>

          <div className="flex w-full sm:w-auto items-center gap-3">
            
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-yellow-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {onSearch && (
              <div className="relative flex-grow sm:flex-grow-0">
                <input 
                  type="text" 
                  placeholder="Search books..." 
                  className="w-full sm:w-64 px-4 py-2 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                  onChange={(e) => onSearch(e.target.value)}
                />
              </div>
            )}

            {onImageSearch && (
              <button 
                onClick={() => setIsModalOpen(true)}
                className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-blue-100 hover:text-blue-600 transition-colors"
                title="Search by Image"
              >
                <Camera className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </nav>

      {onImageSearch && (
        <SearchModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onSearchResults={(results) => {
            onImageSearch(results); 
            setIsModalOpen(false);
          }}
        />
      )}
    </>
  );
};

export default Navbar;