import React, { useState, useRef } from 'react';
import { X, Upload, Loader2 } from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  // New Prop: A function to send the results back to the parent (App.tsx)
  onSearchResults: (results: any[]) => void; 
}

const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onSearchResults }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  // Reference for the hidden file input
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // --- THE LOGIC TO HANDLE REAL UPLOAD ---
  const processFile = async (file: File) => {
    // 1. Validation: Is it an image?
    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file");
      return;
    }

    setIsUploading(true);

    try {
      // 2. Create a form to send the file
      const formData = new FormData();
      formData.append('cover_image', file); // 'cover_image' must match your Backend variable name

      // 3. Send to your Backend (Replace URL with your real Python/Go backend URL)
      const response = await fetch('http://localhost:8000/api/search-by-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      // 4. Get the recommended books (PCA results)
      const data = await response.json();
      
      // 5. Send data back to App and close modal
      onSearchResults(data); 
      onClose();

    } catch (error) {
      console.error("Error uploading:", error);
      alert("Failed to process image. Is the backend running?");
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Drag and Drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Handle Click Upload
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden relative">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Search by Image (PCA)</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="p-8">
          {/* Hidden Input for Click Upload */}
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileSelect}
          />

          <div 
            // On click, trigger the hidden input
            onClick={() => fileInputRef.current?.click()} 
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
              isDragging 
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            {isUploading ? (
              <div className="flex flex-col items-center text-blue-500">
                <Loader2 className="w-10 h-10 animate-spin mb-3" />
                <p>Processing PCA Algorithm...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center text-gray-500 dark:text-gray-400">
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-full mb-4">
                  <Upload className="w-8 h-8" />
                </div>
                <p className="text-lg font-medium mb-1">Click or Drag image here</p>
                <p className="text-sm text-gray-400">Supports JPG, PNG</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;