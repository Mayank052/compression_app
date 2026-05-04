import React, { useState } from 'react';
import { textService } from '../services/api';
import FileUploader from '../components/FileUploader';
import StatsCard from '../components/StatsCard';
import Loader from '../components/Loader';
import { FileText, Clock, Percent, HardDrive, Download, Upload, Activity } from 'lucide-react';

const TextCompression = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [mode, setMode] = useState('compress'); // 'compress' or 'decompress'

  const handleProcess = async () => {
    console.log("clicked");
    if (!file) {
      setError("Please select a file first.");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      if (mode === 'compress') {
        const data = await textService.compress(file);
        setResult(data);
        
        // Auto-download compressed data
        const blob = new Blob([JSON.stringify({
          compressed_data: data.compressed_data,
          tree: data.tree,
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
        const data = await textService.decompress(payload);
        setResult(data);
        
        // Auto-download decompressed file
        const blob = new Blob([data.decompressed_text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `decompressed_${file.name.replace('.huff', '.txt')}`;
        a.click();
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto animate-slide-up">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Text Compression</h1>
          <p className="text-slate-400 mt-2">Compress and decompress text files using Huffman coding.</p>
        </div>
        
        <div className="glass-panel p-1 flex rounded-xl">
          <button 
            className={`px-6 py-2 rounded-lg font-medium transition-all ${mode === 'compress' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            onClick={() => { setMode('compress'); setResult(null); setFile(null); setError(null); }}
          >
            Compress
          </button>
          <button 
            className={`px-6 py-2 rounded-lg font-medium transition-all ${mode === 'decompress' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            onClick={() => { setMode('decompress'); setResult(null); setFile(null); setError(null); }}
          >
            Decompress
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 glass p-6 rounded-2xl flex flex-col gap-6">
          <FileUploader 
            onFileSelect={setFile} 
            accept={mode === 'compress' ? ".txt" : ".huff"} 
            label={mode === 'compress' ? "Upload .txt File" : "Upload .huff File"}
          />
          
          {file && (
            <div className="glass-panel p-4 flex items-center justify-between">
              <div className="flex items-center gap-3 overflow-hidden">
                <FileText className="text-indigo-400 flex-shrink-0" />
                <span className="text-slate-200 truncate">{file.name}</span>
              </div>
              <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded-md">
                {(file.size / 1024).toFixed(1)} KB
              </span>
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
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {mode === 'compress' ? <Upload size={20} /> : <Download size={20} />}
            {loading ? "Processing..." : (mode === 'compress' ? "Compress File" : "Decompress File")}
          </button>
        </div>

        <div className="lg:col-span-2 glass p-6 rounded-2xl min-h-[400px] flex flex-col">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Activity className="text-cyan-400" /> Results
          </h2>
          
          {loading ? (
            <div className="flex-grow flex items-center justify-center">
              <Loader text={mode === 'compress' ? "Analyzing text and building tree..." : "Decoding binary stream..."} />
            </div>
          ) : result ? (
            <div className="space-y-6 animate-fade-in">
              {mode === 'compress' ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <StatsCard title="Original Size" value={`${result.original_size} bytes`} icon={HardDrive} color="slate" />
                    <StatsCard title="Compressed Size" value={`${result.compressed_size} bytes`} icon={HardDrive} color="emerald" />
                    <StatsCard title="Compression Ratio" value={`${(result.compression_ratio * 100).toFixed(2)}%`} icon={Percent} color="indigo" />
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
                    Decompression complete! The original text file has been downloaded automatically.
                  </div>
                  <div className="mt-4">
                    <h3 className="text-sm text-slate-400 mb-2">Preview (first 500 chars):</h3>
                    <div className="glass-panel p-4 text-sm text-slate-300 font-mono h-48 overflow-y-auto whitespace-pre-wrap">
                      {result.decompressed_text.substring(0, 500)}...
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-slate-500">
              <FileText size={64} className="opacity-20 mb-4" />
              <p>Upload a file and process it to see results here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TextCompression;
