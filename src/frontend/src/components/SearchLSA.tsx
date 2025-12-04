import React, { useState } from 'react';

interface SearchLSAProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

const SearchLSA: React.FC<SearchLSAProps> = ({ onSearch, isLoading }) => {
  const [activeTab, setActiveTab] = useState<'text' | 'file'>('text');
  const [textQuery, setTextQuery] = useState('');
  const [fileName, setFileName] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setTextQuery(content); // Isi textQuery dengan isi file
      };
      reader.readAsText(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textQuery.trim()) onSearch(textQuery);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 mb-8 transition-all duration-300">
      <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
        🔍 Smart Document Search (LSA)
      </h2>
      
      {/* Tabs */}
      <div className="flex space-x-4 mb-4 border-b border-gray-200 dark:border-gray-700">
        <button
          type="button"
          onClick={() => setActiveTab('text')}
          className={`pb-2 px-1 text-sm font-medium transition-colors ${
            activeTab === 'text' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
          }`}
        >
          Ketik Query
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('file')}
          className={`pb-2 px-1 text-sm font-medium transition-colors ${
            activeTab === 'file' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
          }`}
        >
          Upload .txt
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {activeTab === 'text' ? (
          <textarea
            value={textQuery}
            onChange={(e) => setTextQuery(e.target.value)}
            placeholder="Ketik kalimat atau paragraf yang ingin dicari..."
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all"
            rows={3}
          />
        ) : (
          <div className="mb-4">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 dark:bg-gray-700 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-600">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Klik upload</span> file .txt</p>
              </div>
              <input type="file" className="hidden" accept=".txt" onChange={handleFileUpload} />
            </label>
            {fileName && <p className="mt-2 text-sm text-green-600">File terpilih: {fileName}</p>}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || !textQuery}
          className={`w-full py-2.5 px-5 rounded-lg text-sm font-medium text-white transition-colors
            ${isLoading || !textQuery ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          {isLoading ? 'Sedang Menganalisis...' : 'Cari Dokumen'}
        </button>
      </form>
    </div>
  );
};

export default SearchLSA;