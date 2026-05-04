import React from 'react';
import { Loader2 } from 'lucide-react';

const Loader = ({ text = "Processing..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 animate-fade-in">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-500 rounded-full blur-xl opacity-20 animate-pulse"></div>
        <Loader2 size={48} className="text-indigo-400 animate-spin relative z-10" />
      </div>
      <p className="mt-4 text-slate-400 font-medium">{text}</p>
    </div>
  );
};

export default Loader;
