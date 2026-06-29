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
    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold mb-4">Document Upload</h3>
      
      <div className="mb-4 text-sm text-gray-600">
        <p>Required Documents:</p>
        <ul className="list-disc ml-5 mt-2">
          {requiredDocuments.map((doc, i) => (
            <li key={i}>{doc.name || doc.doc_type}</li>
          ))}
        </ul>
      </div>

      <div 
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center hover:bg-gray-50 transition-colors cursor-pointer"
      >
        {file ? (
          <p className="text-blue-600 font-medium">{file.name}</p>
        ) : (
          <p className="text-gray-500">Drag & drop Aadhaar, PAN, etc. here or click to browse</p>
        )}
      </div>

      <button 
        onClick={handleSubmit}
        disabled={!file || uploading}
        className="mt-4 w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {uploading ? "Analyzing Document..." : "Upload & Verify"}
      </button>
    </div>
  );
};

export default DocumentUpload;
