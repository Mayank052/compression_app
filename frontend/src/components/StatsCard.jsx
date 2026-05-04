import React from 'react';

const StatsCard = ({ title, value, icon: Icon, color = "indigo" }) => {
  const colors = {
    indigo: "text-indigo-400 bg-indigo-400/10 border-indigo-500/20",
    emerald: "text-emerald-400 bg-emerald-400/10 border-emerald-500/20",
    amber: "text-amber-400 bg-amber-400/10 border-amber-500/20",
    cyan: "text-cyan-400 bg-cyan-400/10 border-cyan-500/20",
    purple: "text-purple-400 bg-purple-400/10 border-purple-500/20"
  };

  return (
    <div className="glass-panel p-6 flex items-center gap-4 animate-fade-in hover:shadow-xl hover:shadow-slate-900/50 transition-all duration-300">
      <div className={`p-4 rounded-2xl border ${colors[color]}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm text-slate-400 font-medium mb-1">{title}</p>
        <p className="text-2xl font-bold text-slate-100">{value}</p>
      </div>
    </div>
  );
};

export default StatsCard;
