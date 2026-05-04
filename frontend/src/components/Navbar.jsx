import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText, Image as ImageIcon, Music, Activity, Cpu } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  const navItems = [
    { path: '/text', label: 'Text', icon: FileText },
    { path: '/image', label: 'Image', icon: ImageIcon },
    { path: '/audio', label: 'Audio', icon: Music },
    { path: '/visualize', label: 'Visualize', icon: Activity },
  ];

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 mb-8">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
          <Cpu className="text-indigo-400" />
          Huffman Core
        </Link>
        <div className="flex flex-wrap justify-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path === '/text' && location.pathname === '/');
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-indigo-500/20 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)] border border-indigo-500/30' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon size={18} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
