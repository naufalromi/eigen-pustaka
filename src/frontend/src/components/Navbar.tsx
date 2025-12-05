import { useState, useEffect } from 'react';
import { Search, Upload, FileText, BookOpen, X, Moon, Sun } from 'lucide-react';
import { searchByImage, searchByLSA } from '../services/api';
import { type Book } from '../services/api';

interface NavbarProps {
  onSearchResults: (results: Book[], type: string, query: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ onSearchResults }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchType, setSearchType] = useState<'image' | 'text' | 'document'>('image');
  const [isSearching, setIsSearching] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  const [textQuery, setTextQuery] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    
    setIsDarkMode(shouldBeDark);
    if (shouldBeDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

const handleImageSearch = async (file: File) => {
    setIsSearching(true);
    try {
      const results = await searchByImage(file);
      onSearchResults(results, 'PCA Image Search', file.name);
      setShowSearchModal(false);
      setSelectedFile(null);
    } catch (error) {
      console.error('Image search failed:', error);
      alert('Image search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

const handleTextSearch = async () => {
    if (!textQuery.trim()) return;
    setIsSearching(true);
    try {
      const results = await searchByLSA(textQuery);
      onSearchResults(results, 'LSA Keyword Search', textQuery);
      setShowSearchModal(false);
      setTextQuery('');
    } catch (error) {
      console.error('Text search failed:', error);
      alert('Text search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

const handleDocumentSearch = async () => {
    if (!selectedFile) return;
    setIsSearching(true);
    try {
      const text = await selectedFile.text();
      const results = await searchByLSA(text);
      onSearchResults(results, 'LSA Document Search', selectedFile.name);
      setShowSearchModal(false);
      setSelectedFile(null);
    } catch (error) {
      console.error('Document search failed:', error);
      alert('Document search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (searchType === 'image' && file.type.startsWith('image/')) {
      handleImageSearch(file);
    } else if (searchType === 'document' && file.name.endsWith('.txt')) {
      setSelectedFile(file);
    }
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
          isScrolled 
            ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800 shadow-sm' 
            : 'bg-white dark:bg-gray-900 border-b border-transparent' // Ubah ini agar tidak transparan di awal jika itu masalahnya
        }`}
      >
        <div className="max-w-full px-6 md:px-12 py-3.5">
          <div className="flex items-center justify-between">
            
            {/* Logo */}
            <a href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-gray-900 dark:bg-gray-100 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white dark:text-gray-900" />
              </div>
              <span className="text-gray-900 dark:text-gray-100 text-xl font-bold tracking-tight hidden sm:block">
                EigenPustaka
              </span>
            </a>

            {/* Actions */}
            <div className="flex items-center gap-2.5">
              
              {/* Dark Mode */}
              <button
                onClick={toggleDarkMode}
                className="w-9 h-9 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 flex items-center justify-center transition-colors"
                title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDarkMode ? (
                  <Moon className="w-4 h-4 text-gray-700 dark:text-gray-200" />
                ) : (
                  <Sun className="w-4 h-4 text-gray-700 dark:text-gray-200" />
                )}
              </button>

              {/* Search */}
              <button
                onClick={() => setShowSearchModal(true)}
                className="flex items-center gap-2 bg-gray-900 dark:bg-gray-100 hover:bg-gray-800 dark:hover:bg-gray-200 text-white dark:text-gray-900 px-4 py-2 text-sm font-medium transition-colors"
              >
                <Search className="w-4 h-4" />
                <span className="hidden sm:inline">Search</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Search Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-850 w-full max-w-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
            
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Search Library</h2>
              <button
                onClick={() => {
                  setShowSearchModal(false);
                  setTextQuery('');
                  setSelectedFile(null);
                }}
                className="w-9 h-9 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-gray-700 dark:text-gray-300" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-800">
              <button
                onClick={() => setSearchType('image')}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors ${
                  searchType === 'image'
                    ? 'text-gray-900 dark:text-gray-100 border-b-2 border-gray-900 dark:border-gray-100 bg-gray-50 dark:bg-gray-900'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>Image</span>
              </button>
              
              <button
                onClick={() => setSearchType('text')}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors ${
                  searchType === 'text'
                    ? 'text-gray-900 dark:text-gray-100 border-b-2 border-gray-900 dark:border-gray-100 bg-gray-50 dark:bg-gray-900'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <Search className="w-4 h-4" />
                <span>Keyword</span>
              </button>
              
              <button
                onClick={() => setSearchType('document')}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors ${
                  searchType === 'document'
                    ? 'text-gray-900 dark:text-gray-100 border-b-2 border-gray-900 dark:border-gray-100 bg-gray-50 dark:bg-gray-900'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Document</span>
              </button>
            </div>

            {/* Content */}
            <div className="p-5">
              {searchType === 'image' && (
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                    Upload a book cover to find similar books using PCA
                  </p>
                  <label className="flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-gray-300 dark:border-gray-700 cursor-pointer hover:border-gray-400 dark:hover:border-gray-600 transition-colors bg-gray-50 dark:bg-gray-900">
                    <Upload className="w-10 h-10 text-gray-400 dark:text-gray-600 mb-2" />
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                      <span className="font-medium">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">JPG, PNG (MAX. 10MB)</p>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileSelect} disabled={isSearching} />
                  </label>
                </div>
              )}

              {searchType === 'text' && (
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                    Enter keywords or topics to find similar books using LSA
                  </p>
                  <textarea
                    value={textQuery}
                    onChange={(e) => setTextQuery(e.target.value)}
                    placeholder="Enter text here..."
                    className="w-full h-28 p-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-500 focus:outline-none focus:border-gray-500 dark:focus:border-gray-500 resize-none text-sm"
                    disabled={isSearching}
                  />
                  <button
                    onClick={handleTextSearch}
                    disabled={isSearching || !textQuery.trim()}
                    className="w-full mt-4 bg-gray-900 dark:bg-gray-100 hover:bg-gray-800 dark:hover:bg-gray-200 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed text-white dark:text-gray-900 font-medium py-2.5 transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    {isSearching ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white dark:border-gray-900/30 dark:border-t-gray-900 rounded-full animate-spin" />
                        Searching...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        Search Books
                      </>
                    )}
                  </button>
                </div>
              )}

              {searchType === 'document' && (
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                    Upload a text document to find similar books using LSA
                  </p>
                  <label className="flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-gray-300 dark:border-gray-700 cursor-pointer hover:border-gray-400 dark:hover:border-gray-600 transition-colors bg-gray-50 dark:bg-gray-900">
                    <FileText className="w-10 h-10 text-gray-400 dark:text-gray-600 mb-2" />
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                      <span className="font-medium">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">TXT files only</p>
                    <input type="file" className="hidden" accept=".txt" onChange={handleFileSelect} disabled={isSearching} />
                  </label>
                  {selectedFile && (
                    <div className="mt-4 space-y-3">
                      <div className="flex items-center gap-3 p-3 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                        <FileText className="w-4 h-4 text-green-700 dark:text-green-600" />
                        <span className="text-gray-900 dark:text-gray-100 text-sm flex-1 font-medium">{selectedFile.name}</span>
                        <button onClick={() => setSelectedFile(null)} className="text-gray-500 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-300">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        onClick={handleDocumentSearch}
                        disabled={isSearching}
                        className="w-full bg-gray-900 dark:bg-gray-100 hover:bg-gray-800 dark:hover:bg-gray-200 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white dark:text-gray-900 font-medium py-2.5 transition-colors flex items-center justify-center gap-2 text-sm"
                      >
                        {isSearching ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white dark:border-gray-900/30 dark:border-t-gray-900 rounded-full animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Search className="w-4 h-4" />
                            Search by Document
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
