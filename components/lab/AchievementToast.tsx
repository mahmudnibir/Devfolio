import React from 'react';
import { Trophy, X } from 'lucide-react';
import { ACHIEVEMENTS, useSound } from '../../contexts/SoundContext';

const AchievementToast: React.FC = () => {
  const { recentToast, dismissToast, unlocked } = useSound();

  if (!recentToast) return null;

  return (
    <div
      data-lab-ui="true"
      data-xray-ui="true"
      className="fixed top-20 right-4 sm:right-6 z-[85] max-w-xs w-[calc(100%-2rem)] bg-stone-950 text-cream-50 border-2 border-amber-400 p-3.5 animate-fade-in-up"
      style={{ boxShadow: '4px 4px 0px #1F1B2E' }}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 bg-amber-500 text-stone-950 flex items-center justify-center border-2 border-stone-950 shrink-0">
          <Trophy className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-xray-mono text-[10px] text-amber-400 tracking-wider">
            Achievement Unlocked · {unlocked.length}/{ACHIEVEMENTS.length}
          </div>
          <div className="text-sm font-bold text-white leading-snug mt-0.5">
            {recentToast.title}
          </div>
          <div className="text-xs text-stone-300 mt-0.5">
            {recentToast.desc}
          </div>
        </div>
        <button
          data-lab-control="true"
          data-xray-control="true"
          onClick={dismissToast}
          className="text-stone-400 hover:text-white p-1 shrink-0"
          aria-label="Dismiss achievement"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default AchievementToast;
