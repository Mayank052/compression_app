import React, { useCallback, useState } from 'react';
import { UploadCloud } from 'lucide-react';

const FileUploader = ({ onFileSelect, accept, label = "Upload File" }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative w-full h-48 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all duration-300 group cursor-pointer ${
        isDragging 
          ? 'border-indigo-400 bg-indigo-500/10 shadow-[0_0_30px_rgba(99,102,241,0.2)]' 
          : 'border-slate-600 hover:border-indigo-500/50 hover:bg-slate-800/50 glass-panel'
      }`}
    >
      <input 
        type="file" 
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
        accept={accept}
        onChange={handleChange}
      />
      <div className={`p-4 rounded-full mb-4 transition-all duration-300 ${isDragging ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'bg-slate-800 text-slate-400 group-hover:bg-indigo-500/20 group-hover:text-indigo-400'}`}>
        <UploadCloud size={32} />
      </div>
      <p className="text-lg font-medium text-slate-300">{label}</p>
      <p className="text-sm text-slate-500 mt-2">Drag and drop or click to browse</p>
    </div>
  );
};

export default FileUploader;
