import React, { useContext, useState, useEffect } from 'react';
import { Scan, Orbit, Terminal, Palette } from 'lucide-react';
import { DataContext } from '../contexts/DataContext';
import { useXRay } from '../contexts/XRayContext';
import { useLab } from '../contexts/LabContext';
import { useEra } from '../contexts/EraContext';
import Link from './Link';

const AnimatedOrb = () => {
    return (
        <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute w-72 h-72 md:w-96 md:h-96 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-400/20 blur-3xl animate-pulse"></div>
            <div className="hero-orb-outer relative w-64 h-64 md:w-80 md:h-80 rounded-full border-2 border-amber-400/30 flex items-center justify-center transition-all duration-300">
                <div className="hero-orb-inner w-48 h-48 md:w-64 md:h-64 rounded-full border-2 border-amber-400/50 animate-spin-slow"></div>
                <div className="hero-orb-core absolute w-1 h-1 bg-amber-300 rounded-full shadow-[0_0_10px_2px_#fbbf24]"></div>
            </div>
        </div>
    );
};

const TypingEffect: React.FC<{ text: string; delay: number }> = ({ text, delay }) => {
    const [displayedText, setDisplayedText] = useState('');
    const [isTypingComplete, setIsTypingComplete] = useState(false);

    useEffect(() => {
        // FIX: Replaced NodeJS.Timeout with a browser-compatible type for the setTimeout return value.
        let timeout: ReturnType<typeof setTimeout>;
        const startTyping = () => {
            setDisplayedText('');
            setIsTypingComplete(false);
            let i = 0;
            const type = () => {
                if (i < text.length) {
                    setDisplayedText(prev => prev + text.charAt(i));
                    i++;
                    setTimeout(type, 70);
                } else {
                    setIsTypingComplete(true);
                }
            };
            type();
        }

        timeout = setTimeout(startTyping, delay);

        return () => clearTimeout(timeout);
    }, [text, delay]);

    return (
        <h3 className="text-2xl sm:text-4xl md:text-6xl font-bold text-stone-600 mb-6 sm:mb-8 min-h-[3.75rem] sm:min-h-[4.5rem] md:min-h-0 leading-tight">
            {displayedText}
            {!isTypingComplete && <span className="inline-block w-1 h-7 sm:h-10 md:h-14 bg-stone-600 animate-blink align-middle ml-1"></span>}
        </h3>
    );
};

const Hero: React.FC = () => {
    const { data } = useContext(DataContext);
    const { hero } = data.content;
    const { enabled, enable, setViewMode } = useXRay();
    const { toggleGravity, openPalette } = useLab();
    const { cycleEra } = useEra();
    const [offsetY, setOffsetY] = useState(0);

    const handleScroll = () => setOffsetY(window.pageYOffset);

    useEffect(() => {
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <section
            id="hero"
            data-xray-section="hero"
            data-xray-component="Hero"
            data-xray-file="components/Hero.tsx"
            data-xray-note="2-column asymmetric split with staggered CSS entrance delays and lightweight scroll-linked vertical parallax (transform only, GPU-composited)."
            className="relative min-h-[calc(100svh-72px)] py-12 md:py-16 flex items-center justify-center overflow-hidden"
        >
             <div className="hero-sky-bg absolute inset-0 bg-cream-50" style={{ backgroundImage: 'radial-gradient(ellipse at center, rgba(217, 119, 6, 0.1), transparent 70%)' }}></div>
             {/* Cozy pixel starfield visible exclusively in Pixel Night mode */}
             <div className="hero-pixel-stars absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                <span className="pixel-star" style={{ top: '14%', left: '8%', width: 4, height: 4 }} />
                <span className="pixel-star pixel-star-slow" style={{ top: '22%', left: '24%', width: 3, height: 3 }} />
                <span className="pixel-star" style={{ top: '11%', left: '42%', width: 4, height: 4 }} />
                <span className="pixel-star pixel-star-slow" style={{ top: '28%', left: '54%', width: 3, height: 3 }} />
                <span className="pixel-star" style={{ top: '16%', left: '72%', width: 5, height: 5 }} />
                <span className="pixel-star pixel-star-slow" style={{ top: '32%', left: '86%', width: 3, height: 3 }} />
                <span className="pixel-star" style={{ top: '44%', left: '14%', width: 3, height: 3 }} />
                <span className="pixel-star pixel-star-slow" style={{ top: '58%', left: '92%', width: 4, height: 4 }} />
                <span className="pixel-star" style={{ top: '72%', left: '6%', width: 4, height: 4 }} />
                <span className="pixel-star pixel-star-slow" style={{ top: '80%', left: '78%', width: 3, height: 3 }} />
                <span className="pixel-star" style={{ top: '64%', left: '38%', width: 3, height: 3 }} />
                <span className="pixel-star pixel-star-slow" style={{ top: '8%', left: '90%', width: 4, height: 4 }} />
                <span className="pixel-moon" aria-hidden="true" />
             </div>
            
            <div className="w-full max-w-6xl mx-auto px-0 sm:px-2 md:px-4 grid md:grid-cols-2 gap-10 md:gap-12 items-center relative z-10">
                <div className="max-w-xl mx-auto md:mx-0 text-center md:text-left min-w-0">
                     <div className="animate-fade-in-up" style={{ opacity: 0, animationDelay: '100ms' }}>
                        <h1 className="text-amber-600 font-mono text-base sm:text-lg mb-3 sm:mb-4">{hero.greeting}</h1>
                    </div>
                    <div className="animate-fade-in-up" style={{ opacity: 0, animationDelay: '200ms' }}>
                        <h2 className="text-4xl sm:text-5xl md:text-7xl font-bold text-stone-800 mb-3 sm:mb-4 bg-gradient-to-r from-amber-500 to-orange-500 text-transparent bg-clip-text break-words">
                            {hero.name}
                        </h2>
                    </div>
                    <TypingEffect text={hero.title} delay={300} />

                    <div className="animate-fade-in-up" style={{ opacity: 0, animationDelay: '2800ms' }}>
                         <p className="text-base sm:text-lg max-w-xl mb-8 sm:mb-12 leading-relaxed">
                           {hero.subtitle}
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 justify-center md:justify-start animate-fade-in-up" style={{ opacity: 0, animationDelay: '2900ms' }}>
                        <Link
                            to="#contact"
                            className="inline-flex items-center justify-center min-h-[44px] bg-amber-500 text-white font-semibold py-3 px-6 rounded-md hover:bg-amber-600 transition-all duration-300 shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 transform hover:-translate-y-1 whitespace-nowrap"
                        >
                            Let's Collaborate
                        </Link>
                        <Link
                            to="#projects"
                            className="inline-flex items-center justify-center min-h-[44px] bg-transparent border border-amber-500 text-amber-500 font-semibold py-3 px-6 rounded-md hover:bg-amber-500/10 transition-all duration-300 whitespace-nowrap"
                        >
                            Explore My Work
                        </Link>
                    </div>
                    <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-x-3 sm:gap-x-4 gap-y-2 text-xs sm:text-sm animate-fade-in-up" style={{ opacity: 0, animationDelay: '3050ms' }}>
                        <button
                            data-lab-control="true"
                            data-xray-control="true"
                            type="button"
                            onClick={() => (enabled ? setViewMode('lens') : enable('full'))}
                            className="inline-flex items-center gap-1.5 text-stone-500 hover:text-amber-600 transition-colors whitespace-nowrap"
                        >
                            <Scan className="w-3.5 h-3.5 text-amber-500" />
                            <span>X-Ray</span>
                            <span className="font-xray-mono text-[11px] text-stone-400">(X)</span>
                        </button>
                        <span className="text-stone-300" aria-hidden="true">·</span>
                        <button
                            data-lab-control="true"
                            data-xray-control="true"
                            type="button"
                            onClick={cycleEra}
                            className="inline-flex items-center gap-1.5 text-stone-500 hover:text-amber-600 transition-colors whitespace-nowrap"
                        >
                            <Palette className="w-3.5 h-3.5 text-amber-500" />
                            <span>Remix Era</span>
                        </button>
                        <span className="text-stone-300" aria-hidden="true">·</span>
                        <button
                            data-lab-control="true"
                            data-xray-control="true"
                            type="button"
                            onClick={toggleGravity}
                            className="inline-flex items-center gap-1.5 text-stone-500 hover:text-amber-600 transition-colors whitespace-nowrap"
                        >
                            <Orbit className="w-3.5 h-3.5 text-amber-500" />
                            <span>Gravity</span>
                            <span className="font-xray-mono text-[11px] text-stone-400">(G)</span>
                        </button>
                        <span className="text-stone-300" aria-hidden="true">·</span>
                        <button
                            data-lab-control="true"
                            data-xray-control="true"
                            type="button"
                            onClick={() => openPalette('terminal')}
                            className="inline-flex items-center gap-1.5 text-stone-500 hover:text-amber-600 transition-colors whitespace-nowrap"
                        >
                            <Terminal className="w-3.5 h-3.5 text-amber-500" />
                            <span>Shell</span>
                            <span className="font-xray-mono text-[11px] text-stone-400">(`)</span>
                        </button>
                    </div>
                </div>

                 <div 
                    className="hidden md:flex items-center justify-center animate-fade-in-up" 
                    style={{ opacity: 0, animationDelay: '600ms', transform: `translateY(${offsetY * 0.1}px)` }}
                >
                    <AnimatedOrb />
                </div>
            </div>
        </section>
    );
};

export default Hero;