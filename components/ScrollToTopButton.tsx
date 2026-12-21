import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

const ScrollToTopButton: React.FC = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const toggleVisibility = () => {
            setIsVisible(window.scrollY > 300);
        };
        toggleVisibility();
        window.addEventListener('scroll', toggleVisibility, { passive: true });
        return () => {
            window.removeEventListener('scroll', toggleVisibility);
        };
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-6 right-4 sm:right-6 z-50" data-lab-ui="true">
            <button
                data-lab-control="true"
                data-xray-control="true"
                onClick={scrollToTop}
                className="w-11 h-11 inline-flex items-center justify-center bg-stone-900 text-amber-400 border border-stone-700 rounded-lg hover:bg-stone-800 hover:text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all duration-200 active:scale-[0.98]"
                aria-label="Go to top"
                title="Back to top"
            >
                <ArrowUp className="w-4 h-4" />
            </button>
        </div>
    );
};

export default ScrollToTopButton;