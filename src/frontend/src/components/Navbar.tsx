import React, { useState } from 'react';
import { Search, Camera } from 'lucide-react';
import { searchByImage } from '../services/api';

interface NavbarProps {
  onSearch?: (query: string) => void;
  onImageSearch?: (results: any) => void;
  onHomeClick?: () => void; 
}

const Navbar: React.FC<NavbarProps> = ({ onSearch, onImageSearch, onHomeClick }) => {
  const [inputValue, setInputValue] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(inputValue);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImageSearch) {
      // Logic upload image... (sesuaikan dengan kode lama Anda)
      const results = await searchByImage(file);
      onImageSearch(results);
    }
  };

  return (
    <nav className="bg-gray-900 text-white py-4 px-8 shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        
        <div 
          onClick={onHomeClick} // Pasang handler klik disini
          className="text-2xl font-bold tracking-wide cursor-pointer hover:text-blue-400 transition-colors flex items-center gap-2"
        >
          <span>Library</span>
          <span className="text-blue-500">App</span>
        </div>

        {/* Search Bar & Upload */}
        <div className="flex items-center gap-4">
          {onSearch && (
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search books..."
                className="bg-gray-800 text-gray-200 rounded-full py-2 pl-10 pr-4 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            </form>
          )}

          {onImageSearch && (
            <label className="cursor-pointer bg-gray-800 p-2 rounded-full hover:bg-gray-700 transition-colors">
              <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              <Camera className="w-5 h-5 text-gray-300" />
            </label>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;