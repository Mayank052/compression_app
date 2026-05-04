import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import TextCompression from './pages/TextCompression';
import ImageCompression from './pages/ImageCompression';
import AudioCompression from './pages/AudioCompression';
import Visualizer from './pages/Visualizer';

function App() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 -left-40 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-20 animate-blob"></div>
      <div className="absolute top-0 -right-40 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-40 left-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-20 animate-blob animation-delay-4000"></div>

      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 py-8 relative z-10 flex flex-col">
        <Routes>
          <Route path="/" element={<Navigate to="/text" replace />} />
          <Route path="/text" element={<TextCompression />} />
          <Route path="/image" element={<ImageCompression />} />
          <Route path="/audio" element={<AudioCompression />} />
          <Route path="/visualize" element={<Visualizer />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
