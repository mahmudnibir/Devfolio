import React, { useEffect } from 'react';
import { Compass, Home, FolderGit2, BookOpen, FlaskConical } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import Link from './Link';
import { useLab } from '../contexts/LabContext';
import { useSound } from '../contexts/SoundContext';

interface NotFoundPageProps {
  path?: string;
  heading?: string;
  message?: string;
}

const NotFoundPage: React.FC<NotFoundPageProps> = ({
  path,
  heading = 'Page Not Found',
  message,
}) => {
  const { toggleLabMenu } = useLab();
  const { play } = useSound();
  const currentPath = path || (typeof window !== 'undefined' ? window.location.pathname : '/unknown');

  useEffect(() => {
    document.title = '404 – Page Not Found | Nibir Mahmud';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <Header />
      <main className="flex-grow container mx-auto px-4 sm:px-6 md:px-12 py-12 sm:py-16 md:py-24 flex items-center justify-center">
        <div
          data-xray-component="NotFoundPage"
          data-xray-file="components/NotFoundPage.tsx"
          data-xray-note="Era-aware 404 screen matching Pixel Day/Sunset/Night, Brutalist, and Swiss themes with direct real-URL recovery links."
          className="w-full max-w-2xl bg-cream-100 border-2 border-stone-900 rounded-lg p-6 sm:p-10 md:p-12 text-center"
          style={{ boxShadow: '6px 6px 0px #1f1b2e' }}
        >
          {/* Icon & Status Badge */}
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-amber-500/20 border-2 border-stone-900 text-amber-700 mb-5 sm:mb-6">
            <Compass className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>

          <p className="font-xray-mono text-xs font-bold uppercase tracking-[0.2em] text-amber-700 mb-2">
            Error 404 · Uncharted Map
          </p>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-stone-900 mb-4 leading-tight break-words">
            {heading}
          </h1>

          <p className="text-sm sm:text-base text-stone-600 max-w-lg mx-auto leading-relaxed mb-6">
            {message ||
              "Looks like you wandered off the main quest. The route you requested doesn't exist or may have moved."}
          </p>

          {/* Safely rendered missing path readout */}
          <div className="inline-flex items-center gap-2 max-w-full px-4 py-2 bg-cream-200/80 border border-stone-900/30 font-xray-mono text-xs text-stone-700 mb-8">
            <span className="text-amber-700 font-bold shrink-0">PATH</span>
            <span className="truncate">{currentPath}</span>
          </div>

          {/* Primary Recovery Actions */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm px-5 py-2.5 rounded-md border border-stone-900 transition-colors active:scale-[0.98] whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
            <Link
              to="/#projects"
              data-project-control="true"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-cream-50 hover:bg-cream-200 text-stone-800 font-semibold text-sm px-5 py-2.5 rounded-md border border-stone-300 transition-colors active:scale-[0.98] whitespace-nowrap"
            >
              <FolderGit2 className="w-4 h-4" />
              <span>Live Projects</span>
            </Link>
            <Link
              to="/#blog"
              data-project-control="true"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-cream-50 hover:bg-cream-200 text-stone-800 font-semibold text-sm px-5 py-2.5 rounded-md border border-stone-300 transition-colors active:scale-[0.98] whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>Read Blog</span>
            </Link>
          </div>

          <div className="mt-8 pt-6 border-t border-cream-300/80 flex justify-center">
            <button
              type="button"
              data-lab-control="true"
              data-xray-control="true"
              onClick={() => {
                play('click');
                toggleLabMenu();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-amber-600 transition-colors whitespace-nowrap"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Or explore the Secret Lab (?)</span>
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFoundPage;
