import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, BookOpen } from 'lucide-react';
import { type Book } from '../services/api';

interface HeroProps {
  books: Book[];
}

const ANIMATION_DURATION = 50; 

const Hero: React.FC<HeroProps> = ({ books }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const featuredBooks = books.slice(0, 8);

  console.log('Total books received:', books.length);
  console.log('Featured books:', featuredBooks.length);
  
  const currentBook = featuredBooks[currentIndex] || books[0];

  const nextSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev + 1) % featuredBooks.length);
    setTimeout(() => setIsAnimating(false), ANIMATION_DURATION);
  };

  const prevSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev - 1 + featuredBooks.length) % featuredBooks.length);
    setTimeout(() => setIsAnimating(false), ANIMATION_DURATION);
  };

  const goToSlide = (index: number) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex(index);
    setTimeout(() => setIsAnimating(false), ANIMATION_DURATION);
  };

  if (!currentBook) return null;

  return (
    <div className="relative w-full h-[60vh] min-h-[450px] max-h-[550px] overflow-hidden bg-gradient-to-b from-gray-100 to-gray-50 dark:from-gray-850 dark:to-gray-900 border-b border-gray-200 dark:border-gray-800">
      
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-[0.02] dark:opacity-[0.03]" style={{
        backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }} />

      {/* Content */}
      <div className="relative z-10 h-full max-w-7xl mx-auto px-6 md:px-12 flex items-center">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full items-center">
          
          {/* Left: Text */}
          {/* Tambahkan key di sini untuk memaksa remount saat buku berubah, memastikan transisi masuk (translate-y-8 ke translate-y-0) dimainkan kembali */}
          <div className="space-y-5" key={currentBook.id}>
            
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-gray-800 dark:bg-gray-200 px-3 py-1.5 text-white dark:text-gray-900">
              <BookOpen className="w-3.5 h-3.5" />
              <span className="text-xs font-semibold uppercase tracking-wide">Featured</span>
            </div>

            {/* Title */}
            <h1 
              className={`text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 leading-tight transition-all duration-700 ${isAnimating ? 'translate-y-8 opacity-0' : 'translate-y-0 opacity-100'}`}
            >
              {currentBook.title}
            </h1>

            {/* Author */}
            <p 
              className={`text-base text-gray-700 dark:text-gray-300 transition-all duration-700 delay-75 ${isAnimating ? 'translate-y-8 opacity-0' : 'translate-y-0 opacity-100'}`}
            >
              by <span className="font-medium">{currentBook.author}</span>
            </p>

            {/* Description */}
            <p 
              className={`text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-4 transition-all duration-700 delay-150 ${isAnimating ? 'translate-y-8 opacity-0' : 'translate-y-0 opacity-100'}`}
            >
              {currentBook.contents?.substring(0, 220)}...
            </p>

            {/* Buttons */}
            <div 
              className={`flex gap-3 transition-all duration-700 delay-200 ${isAnimating ? 'translate-y-8 opacity-0' : 'translate-y-0 opacity-100'}`}
            >
              <button
                onClick={() => window.location.href = `/book/${currentBook.id}`}
                className="flex items-center gap-2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 px-5 py-2.5 text-sm font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
              >
                <span>View Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => window.location.href = `/book/${currentBook.id}`}
                className="flex items-center gap-2 bg-transparent border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 px-5 py-2.5 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>Read Now</span>
              </button>
            </div>

            {/* Dots */}
            {featuredBooks.length > 1 && (
              <div className="flex gap-2 pt-2">
                {featuredBooks.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    disabled={isAnimating}
                    className={`h-1 transition-all duration-300 ${
                      index === currentIndex 
                        ? 'bg-gray-900 dark:bg-gray-200 w-7' 
                        : 'bg-gray-300 dark:bg-gray-700 w-5 hover:bg-gray-400 dark:hover:bg-gray-600'
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right: Cover */}
          {/* Tambahkan key di sini untuk memaksa remount saat buku berubah */}
          <div 
            className={`hidden md:flex justify-center items-center transition-all duration-700 ${isAnimating ? 'translate-x-8 opacity-0' : 'translate-x-0 opacity-100'}`}
            key={currentBook.id + '-cover'}
          >
            <div className="relative group">
              {/* Subtle shadow */}
              <div className="absolute inset-0 bg-gray-900/10 dark:bg-gray-100/10 blur-2xl transform scale-90 group-hover:scale-95 transition-transform duration-500" />
              
              {/* Cover */}
              <div className="relative w-64 lg:w-80 aspect-[2/3] overflow-hidden border border-gray-200 dark:border-gray-800 shadow-lg transform group-hover:scale-[1.02] transition-all duration-500">
                <img
                  src={currentBook.cover}
                  alt={currentBook.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Arrows */}
      {featuredBooks.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            disabled={isAnimating}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/90 dark:bg-gray-850/90 hover:bg-white dark:hover:bg-gray-850 border border-gray-200 dark:border-gray-800 flex items-center justify-center transition-all disabled:opacity-30 hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5 text-gray-900 dark:text-gray-100" />
          </button>

          <button
            onClick={nextSlide}
            disabled={isAnimating}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/90 dark:bg-gray-850/90 hover:bg-white dark:hover:bg-gray-850 border border-gray-200 dark:border-gray-800 flex items-center justify-center transition-all disabled:opacity-30 hover:scale-105"
          >
            <ChevronRight className="w-5 h-5 text-gray-900 dark:text-gray-100" />
          </button>
        </>
      )}
    </div>
  );
};

export default Hero;