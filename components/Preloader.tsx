import React from 'react';

const Preloader: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-cream-50 flex flex-col items-center justify-center z-[100] transition-opacity duration-300">
      <div className="inline-flex items-center gap-3 text-4xl font-extrabold tracking-tight text-stone-800 mb-4 whitespace-nowrap">
        <span className="inline-block w-4 h-4 bg-amber-500 border-2 border-stone-900" aria-hidden="true" />
        <span>NIBIR</span>
      </div>
      <div className="w-48 h-1 bg-cream-200 rounded-full overflow-hidden">
        <div className="h-full bg-amber-500 animate-loading-bar"></div>
      </div>
    </div>
  );
};

export default Preloader;