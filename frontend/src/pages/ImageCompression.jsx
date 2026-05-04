import React, { useState } from 'react';
import { imageService } from '../services/api';
import FileUploader from '../components/FileUploader';
import StatsCard from '../components/StatsCard';
import Loader from '../components/Loader';
import { Image as ImageIcon, Clock, Percent, HardDrive, Download, Upload, Activity } from 'lucide-react';

const ImageCompression = () => {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [mode, setMode] = useState('compress'); // 'compress' or 'decompress'

  const handleFileChange = (newFile) => {
    setFile(newFile);
    setError(null);
    setResult(null);
    
    // Create preview for images
    if (newFile && mode === 'compress') {
      const url = URL.createObjectURL(newFile);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleProcess = async () => {
    if (!file) {
      setError("Please select a file first.");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      if (mode === 'compress') {
        const data = await imageService.compress(file);
        setResult(data);
        
        // Auto-download compressed data
        const blob = new Blob([JSON.stringify({
          compressed_data: data.compressed_data,
          tree: data.tree,
          shape: data.shape,
          extra_padding: data.extra_padding
        })], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${file.name}.huff`;
        a.click();
      } else {
        // Read the .huff JSON file
        const text = await file.text();
        const payload = JSON.parse(text);
        const data = await imageService.decompress(payload);
        setResult(data);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  // Convert base64 decompressed image string back to a viewable source
  const getDecompressedImageSrc = () => {
    if (!result || !result.decompressed_image) return null;
    return `data:image/png;base64,${result.decompressed_image}`;
  };

  return (
    <div className="max-w-6xl mx-auto animate-slide-up">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">Image Compression</h1>
          <p className="text-slate-400 mt-2">Compress images (converted to grayscale) using Huffman coding.</p>
        </div>
        
        <div className="glass-panel p-1 flex rounded-xl">
          <button 
            className={`px-6 py-2 rounded-lg font-medium transition-all ${mode === 'compress' ? 'bg-pink-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            onClick={() => { setMode('compress'); setResult(null); handleFileChange(null); }}
          >
            Compress
          </button>
          <button 
            className={`px-6 py-2 rounded-lg font-medium transition-all ${mode === 'decompress' ? 'bg-pink-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            onClick={() => { setMode('decompress'); setResult(null); handleFileChange(null); }}
          >
            Decompress
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 glass p-6 rounded-2xl flex flex-col gap-6">
          <FileUploader 
            onFileSelect={handleFileChange} 
            accept={mode === 'compress' ? "image/png, image/jpeg" : ".huff"} 
            label={mode === 'compress' ? "Upload Image (.png, .jpg)" : "Upload .huff File"}
          />
          
          {file && (
            <div className="glass-panel p-4 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 overflow-hidden">
                  <ImageIcon className="text-pink-400 flex-shrink-0" />
                  <span className="text-slate-200 truncate">{file.name}</span>
                </div>
                <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded-md">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
              
              {previewUrl && (
                <div className="relative w-full h-32 rounded-lg overflow-hidden border border-slate-700">
                  <img src={previewUrl} alt="Preview" className="object-cover w-full h-full" />
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleProcess}
            disabled={!file || loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold shadow-lg shadow-pink-500/25 hover:shadow-pink-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {mode === 'compress' ? <Upload size={20} /> : <Download size={20} />}
            {loading ? "Processing..." : (mode === 'compress' ? "Compress Image" : "Decompress Image")}
          </button>
        </div>

        <div className="lg:col-span-2 glass p-6 rounded-2xl min-h-[400px] flex flex-col">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Activity className="text-pink-400" /> Results
          </h2>
          
          {loading ? (
            <div className="flex-grow flex items-center justify-center">
              <Loader text={mode === 'compress' ? "Converting to grayscale and building tree..." : "Decoding image matrices..."} />
            </div>
          ) : result ? (
            <div className="space-y-6 animate-fade-in">
              {mode === 'compress' ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <StatsCard title="Original Size" value={`${result.original_size} bytes`} icon={HardDrive} color="slate" />
                    <StatsCard title="Compressed Size" value={`${result.compressed_size} bytes`} icon={HardDrive} color="emerald" />
                    <StatsCard title="Compression Ratio" value={`${(result.compression_ratio * 100).toFixed(2)}%`} icon={Percent} color="pink" />
                    <StatsCard title="Execution Time" value={`${result.execution_time}s`} icon={Clock} color="amber" />
                  </div>
                  <div className="glass-panel p-4 mt-4 text-center text-emerald-400 bg-emerald-400/5 border-emerald-400/20 text-sm">
                    Compression complete! The compressed .huff file has been downloaded automatically.
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <StatsCard title="Execution Time" value={`${result.execution_time}s`} icon={Clock} color="amber" />
                  </div>
                  <div className="glass-panel p-4 mt-4 text-center text-emerald-400 bg-emerald-400/5 border-emerald-400/20 text-sm">
                    Decompression complete! The reconstructed image is shown below.
                  </div>
                  <div className="mt-4 flex flex-col items-center border border-slate-700 rounded-xl overflow-hidden bg-slate-900/50">
                    <div className="w-full py-2 bg-slate-800 text-center text-xs text-slate-400 border-b border-slate-700">Reconstructed Grayscale Image</div>
                    <img src={getDecompressedImageSrc()} alt="Decompressed Output" className="max-w-full max-h-[300px] object-contain p-2" />
                    <a 
                      href={getDecompressedImageSrc()} 
                      download={`decompressed_${file.name.replace('.huff', '.png')}`}
                      className="w-full py-2 bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 text-center text-sm font-medium transition-colors border-t border-slate-700"
                    >
                      Download Image
                    </a>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-slate-500">
              <ImageIcon size={64} className="opacity-20 mb-4" />
              <p>Upload an image and process it to see results here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageCompression;
