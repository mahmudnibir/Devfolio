import React, { useState, useEffect, useContext } from 'react';
import { DataContext } from '../contexts/DataContext';

const WorldMap: React.FC<{ locations: { id: number; top: string; left: string; }[] }> = ({ locations }) => (
    <div className="relative w-full aspect-[2/1] bg-slate-200 dark:bg-slate-700/50 rounded-lg overflow-hidden">
        <svg viewBox="0 0 1000 500" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            {/* Simple world map path - can be replaced with a more detailed one */}
            <path d="M499.999 499.5c-165.234 0-299.27-133.818-299.27-298.756 0-164.939 134.036-298.756 299.27-298.756s299.27 133.818 299.27 298.756c0 164.939-134.036 298.756-299.27 298.756zM182.235 241.97c-.39-.148-.779-.297-1.168-.445l-5.753-2.183c-1.37-5.328-2.614-10.74-3.722-16.216l3.228-3.056c.49-.464.966-.94 1.428-1.428l2.067-2.213c3.085-1.503 6.304-2.81 9.63-3.896l3.355.97c.594.172 1.185.348 1.772.528l.148.049z" fill="#D1D5DB" className="dark:fill-slate-600" />
            <path d="M819.23 200.744c-35.15-81.82-108.31-137.98-195.91-152.17-1.92-.31-3.85-.6-5.79-.86-22.75-3.13-46.03-4.73-69.53-4.73s-46.78 1.6-69.53 4.73c-1.94.26-3.87.55-5.79.86-87.6 14.19-160.76 70.35-195.91 152.17-.79 1.84-1.56 3.7-2.31 5.58-30.82 77.08-47.53 162.72-47.53 252.37 0 .84.01 1.68.02 2.52 46.54 3.4 93.9 5.14 141.73 5.14 90.45 0 177.34-6.4 257.25-18.78 79.91 12.38 166.8 18.78 257.25 18.78 47.83 0 95.19-1.74 141.73-5.14.01-.84.02-1.68.02-2.52 0-89.65-16.71-175.29-47.53-252.37-.75-1.88-1.52-3.74-2.31-5.58z" fill="#9CA3AF" className="dark:fill-slate-500" />
        </svg>
        {locations.map(loc => (
            <div
                key={loc.id}
                className="absolute w-2 h-2 rounded-full bg-sky-500 shadow-[0_0_6px_2px_theme(colors.sky.500/0.7)] animate-pulse"
                style={{ top: loc.top, left: loc.left, animationDelay: `${Math.random() * 2}s` }}
            ></div>
        ))}
    </div>
);


const VisitorStats: React.FC = () => {
    const { data, updateVisitorData } = useContext(DataContext);
    const { visitorData } = data;

    useEffect(() => {
        const hasVisited = localStorage.getItem('hasVisited');
        if (!hasVisited) {
            const newCount = visitorData.count + 1;
            
            const newLocation = {
                id: Date.now(),
                top: `${20 + Math.random() * 60}%`, // Avoid placing dots at the very edges
                left: `${10 + Math.random() * 80}%`,
            };

            const newLocations = [...visitorData.locations, newLocation].slice(-15); // Keep last 15 locations

            updateVisitorData({ count: newCount, locations: newLocations });
            localStorage.setItem('hasVisited', 'true');
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="mt-12">
            <h4 className="text-2xl font-bold text-slate-700 dark:text-slate-200 mb-6 text-center md:text-left">Visitor Insights</h4>
            <div className="grid sm:grid-cols-2 gap-8 items-center bg-slate-100 dark:bg-slate-800/50 p-6 rounded-lg border border-slate-200 dark:border-slate-700">
                <WorldMap locations={visitorData.locations} />
                <div className="text-center">
                    <p className="text-6xl font-extrabold text-sky-500">{visitorData.count.toLocaleString()}</p>
                    <p className="text-lg font-semibold text-slate-600 dark:text-slate-300 mt-2">Unique Visitors</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">(This is a simulation for demonstration)</p>
                </div>
            </div>
        </div>
    );
};

export default VisitorStats;