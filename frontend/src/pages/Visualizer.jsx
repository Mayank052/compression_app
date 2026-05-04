import React, { useState } from 'react';
import { visualizeService } from '../services/api';
import FileUploader from '../components/FileUploader';
import Loader from '../components/Loader';
import { Activity, Clock, FileText } from 'lucide-react';

const Visualizer = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select a .txt file.");
      return;
    }
    
    setLoading(true); 
    setError(null);
    setResult(null);
    
    try {
      const data = await visualizeService.getTree(file);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-slide-up">
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">Tree Visualizer</h1>
        <p className="text-slate-400 mt-2">Upload a text file to see its Huffman tree frequencies and generated codes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 glass p-6 rounded-2xl flex flex-col gap-6">
          <FileUploader 
            onFileSelect={setFile} 
            accept=".txt" 
            label="Upload .txt file" 
          />
          
          {file && (
            <div className="glass-panel p-4 flex items-center justify-between">
              <div className="flex items-center gap-3 overflow-hidden">
                <FileText className="text-amber-400 flex-shrink-0" />
                <span className="text-slate-200 truncate">{file.name}</span>
              </div>
            </div>
          )}
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm">
              {error}
            </div>
          )}
          
          <button 
            onClick={handleAnalyze} 
            disabled={!file || loading} 
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 disabled:opacity-50 transition-all"
          >
            {loading ? "Analyzing..." : "Generate Tree"}
          </button>
        </div>

        <div className="lg:col-span-2 glass p-6 rounded-2xl min-h-[400px]">
          {loading ? (
            <div className="flex-grow flex items-center justify-center h-full">
              <Loader text="Building Huffman Tree..." />
            </div>
          ) : result ? (
            <div className="animate-fade-in flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Activity className="text-amber-400" /> Analysis Results
                </h2>
                <span className="text-sm text-slate-400 flex items-center gap-1">
                  <Clock size={14}/> {result.execution_time}s
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-panel p-4 flex flex-col">
                  <h3 className="text-emerald-400 font-medium mb-4 border-b border-slate-700 pb-2">Character Frequencies (Top 20)</h3>
                  <div className="max-h-64 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                    {Object.entries(result.frequencies).sort((a,b)=>b[1]-a[1]).slice(0, 20).map(([char, freq]) => (
                      <div key={char} className="flex justify-between items-center text-sm">
                        <span className="font-mono bg-slate-800 px-2 rounded text-slate-300 border border-slate-700">{char}</span>
                        <span className="text-slate-400 font-medium">{freq}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel p-4 flex flex-col">
                  <h3 className="text-cyan-400 font-medium mb-4 border-b border-slate-700 pb-2">Generated Codes (Top 20)</h3>
                  <div className="max-h-64 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                    {Object.entries(result.codes).slice(0, 20).map(([char, code]) => (
                      <div key={char} className="flex justify-between items-center text-sm">
                        <span className="font-mono bg-slate-800 px-2 rounded text-slate-300 border border-slate-700">{char}</span>
                        <span className="text-indigo-300 font-mono text-xs">{code}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="glass-panel p-4 mt-2">
                <h3 className="text-indigo-400 font-medium mb-4 border-b border-slate-700 pb-2">Raw Tree Structure (JSON)</h3>
                <pre className="text-xs text-slate-400 overflow-x-auto max-h-48 custom-scrollbar">
                  {JSON.stringify(result.tree, null, 2)}
                </pre>
              </div>
            </div>
          ) : (
            <div className="flex-grow flex items-center justify-center h-full text-slate-500">
              <div className="flex flex-col items-center gap-4">
                <Activity size={64} className="opacity-20" />
                <p>Upload a file and process it to see the tree structure</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Visualizer;
