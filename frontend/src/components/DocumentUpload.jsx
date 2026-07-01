import React, { useState } from 'react';

const DocumentUpload = ({ onUpload, requiredDocuments = [] }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    // Simulate upload delay for demo
    setTimeout(() => {
      onUpload(file);
      setUploading(false);
      setFile(null);
    }, 1500);
  };

  return (
    <div className="p-8 glass-dark rounded-3xl shadow-xl border border-white/50 transform transition-all hover:shadow-2xl">
      <div className="flex items-center mb-6">
        <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30 mr-4">
          📁
        </div>
        <h3 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-800">Secure Document Upload</h3>
      </div>
      
      <div className="mb-6 bg-blue-50/50 p-4 rounded-2xl border border-blue-100/50">
        <p className="text-sm font-semibold text-blue-800 mb-2 flex items-center">
          <span className="mr-2">ℹ️</span> Required Documents for Verification:
        </p>
        <ul className="flex gap-2 flex-wrap">
          {requiredDocuments.map((doc, i) => (
            <li key={i} className="bg-white px-3 py-1.5 rounded-lg text-xs font-bold text-blue-600 shadow-sm border border-blue-100">
              {doc.name || doc.doc_type}
            </li>
          ))}
        </ul>
      </div>

      <div 
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="relative overflow-hidden border-2 border-dashed border-blue-300/60 rounded-2xl p-12 text-center bg-white/40 hover:bg-white/70 hover:border-blue-500 transition-all duration-300 cursor-pointer group shadow-inner"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-400/5 to-purple-400/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        {file ? (
          <div className="flex flex-col items-center animate-slide-up">
            <span className="text-4xl mb-3 drop-shadow-md">📄</span>
            <p className="text-indigo-700 font-bold text-lg bg-indigo-50 px-4 py-1 rounded-full shadow-sm">{file.name}</p>
            <p className="text-xs text-indigo-400 mt-2 font-medium">Ready to verify</p>
          </div>
        ) : (
          <div className="flex flex-col items-center text-blue-500/80 group-hover:text-blue-600 transition-colors">
            <span className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300 drop-shadow-sm">☁️</span>
            <p className="font-bold text-lg mb-1">Drag & drop your files here</p>
            <p className="text-sm font-medium opacity-70">or click to browse from your device</p>
          </div>
        )}
      </div>

      <button 
        onClick={handleSubmit}
        disabled={!file || uploading}
        className={`mt-6 w-full font-bold py-4 rounded-2xl transition-all duration-300 flex justify-center items-center gap-2 shadow-lg
          ${(!file || uploading) 
            ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none" 
            : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-blue-500/40 hover:from-blue-700 hover:to-indigo-700 transform hover:-translate-y-1"}`}
      >
        {uploading ? (
          <>
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Analyzing Document securely...
          </>
        ) : "Upload & Verify"}
      </button>
    </div>
  );
};

export default DocumentUpload;
