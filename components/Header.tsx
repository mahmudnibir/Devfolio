import React, { useState, useEffect } from 'react';
import { FlaskConical } from 'lucide-react';
import Link from './Link';
import { useLab } from '../contexts/LabContext';
import { useSound } from '../contexts/SoundContext';

const NavLink: React.FC<{ to: string; children: React.ReactNode; onClick: () => void; isActive: boolean }> = ({ to, children, onClick, isActive }) => (
    <Link 
        to={to} 
        onClick={onClick} 
        className="relative group transition-all duration-300 px-3 py-2 rounded-lg text-sm font-medium text-stone-600 hover:text-amber-600 whitespace-nowrap"
    >
        <span className={`${isActive ? 'text-amber-600 font-semibold' : ''}`}>{children}</span>
        <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-amber-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out origin-center ${isActive ? 'scale-x-100' : ''}`}></span>
    </Link>
);

const Header: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState('');
    const { labMenuOpen, labDiscovered, toggleLabMenu } = useLab();
    const { play } = useSound();
    
    // Full list for mobile menu and section observation
    const allNavLinks = [
        { href: '#about', label: 'About' },
        { href: '#projects', label: 'Projects' },
        { href: '#experience', label: 'Experience' },
        { href: '#skills', label: 'Skills' },
        { href: '#blog', label: 'Blog' },
    ];

    // Core section links shown cleanly across desktop and mobile
    const mainNavLinks = [
        { href: '#about', label: 'About' },
        { href: '#projects', label: 'Projects' },
        { href: '#experience', label: 'Experience' },
        { href: '#skills', label: 'Skills' },
        { href: '#blog', label: 'Blog' },
    ];

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        
        // Observe all sections to highlight even those not in main nav
        const sections = allNavLinks.map(link => document.querySelector(link.href));
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setActiveSection(`#${entry.target.id}`);
                }
            });
        }, { rootMargin: '-40% 0px -60% 0px' });

        sections.forEach(section => {
            if (section) observer.observe(section);
        });

        const handleResize = () => {
            if (window.innerWidth >= 768) {
                setIsOpen(false);
            }
        };
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleResize);
            sections.forEach(section => {
                if (section) observer.unobserve(section);
            });
        };
    }, []);

    const closeMenu = () => setIsOpen(false);

    const handleLabToggle = () => {
        play('click');
        setIsOpen(false);
        toggleLabMenu();
    };

    return (
        <header
            data-xray-component="Header"
            data-xray-file="components/Header.tsx"
            data-xray-note="Sticky 3-zone header using IntersectionObserver (-40% / -60% rootMargin) with a tucked-away Secret Lab trigger beside Contact."
            className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled || isOpen ? 'bg-cream-50/95 backdrop-blur-lg shadow-sm border-b border-cream-200/80' : 'bg-transparent'}`}
        >
            <nav className="container mx-auto px-4 sm:px-6 md:px-12 h-[72px] flex items-center" aria-label="Primary">
                <div className="w-full flex items-center justify-between gap-4">
                    <div className="flex-shrink-0">
                        <Link to="#" className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-stone-800 whitespace-nowrap shrink-0">
                            <span className="inline-block w-3 h-3 bg-amber-500 border-2 border-stone-900" aria-hidden="true" />
                            <span>NIBIR</span>
                        </Link>
                    </div>
                    <div className="hidden md:flex items-center gap-1 lg:gap-2">
                        {mainNavLinks.map(link => (
                            <NavLink key={link.href} to={link.href} onClick={closeMenu} isActive={activeSection === link.href}>{link.label}</NavLink>
                        ))}
                    </div>
                    <div className="hidden md:flex items-center gap-2.5 shrink-0">
                        <Link
                            to="#contact"
                            onClick={closeMenu}
                            className="inline-flex items-center justify-center bg-amber-500 text-white font-semibold py-2 px-5 rounded-md hover:bg-amber-600 transition-all duration-200 active:scale-[0.98] whitespace-nowrap"
                        >
                            Contact
                        </Link>
                        <button
                            type="button"
                            data-lab-trigger="true"
                            data-lab-control="true"
                            data-xray-control="true"
                            onClick={handleLabToggle}
                            aria-label="Open Secret Lab"
                            aria-expanded={labMenuOpen}
                            title="Secret Lab (?) — hidden modes & themes"
                            className={`relative w-10 h-10 inline-flex items-center justify-center rounded-md border transition-colors active:scale-[0.96] shrink-0 ${
                                labMenuOpen
                                    ? 'bg-stone-900 text-amber-400 border-stone-900'
                                    : 'bg-cream-100/80 text-stone-700 border-stone-300/90 hover:bg-stone-900 hover:text-amber-400 hover:border-stone-900'
                            }`}
                        >
                            <FlaskConical className="w-4 h-4" />
                            {!labDiscovered && !labMenuOpen && (
                                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5" aria-hidden="true">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500 border border-stone-900" />
                                </span>
                            )}
                        </button>
                    </div>
                    <div className="md:hidden flex items-center gap-1">
                        <button
                            type="button"
                            data-lab-trigger="true"
                            data-lab-control="true"
                            data-xray-control="true"
                            onClick={handleLabToggle}
                            aria-label="Open Secret Lab"
                            aria-expanded={labMenuOpen}
                            title="Secret Lab"
                            className={`relative w-11 h-11 inline-flex items-center justify-center rounded-md border transition-colors active:scale-[0.96] shrink-0 ${
                                labMenuOpen
                                    ? 'bg-stone-900 text-amber-400 border-stone-900'
                                    : 'bg-cream-100/80 text-stone-700 border-stone-300/90 hover:bg-stone-900 hover:text-amber-400'
                            }`}
                        >
                            <FlaskConical className="w-4 h-4" />
                            {!labDiscovered && !labMenuOpen && (
                                <span className="absolute top-1.5 right-1.5 flex h-2 w-2" aria-hidden="true">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500 border border-stone-900" />
                                </span>
                            )}
                        </button>
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="w-11 h-11 inline-flex items-center justify-center rounded-md text-stone-700 hover:text-stone-900 hover:bg-cream-200/70 focus:outline-none z-50 transition-colors"
                            aria-label="Toggle menu"
                            aria-expanded={isOpen}
                        >
                            <div className="w-5 h-4 flex flex-col justify-between items-center">
                                <span className={`block w-5 h-0.5 bg-current transform transition duration-300 ease-in-out ${isOpen ? 'rotate-45 translate-y-[7px]' : ''}`}></span>
                                <span className={`block w-5 h-0.5 bg-current transition duration-300 ease-in-out ${isOpen ? 'opacity-0' : 'opacity-100'}`}></span>
                                <span className={`block w-5 h-0.5 bg-current transform transition duration-300 ease-in-out ${isOpen ? '-rotate-45 -translate-y-[7px]' : ''}`}></span>
                            </div>
                        </button>
                    </div>
                </div>
            </nav>
            <div className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out bg-cream-50/95 border-b border-cream-200 ${isOpen ? 'max-h-[420px] opacity-100' : 'max-h-0 opacity-0 border-b-0'}`}>
                <div className="px-4 pt-2 pb-4 space-y-1">
                    {allNavLinks.map(link => (
                       <Link
                           key={link.href}
                           to={link.href}
                           onClick={closeMenu}
                           className={`flex items-center px-4 min-h-[44px] rounded-md text-base font-medium transition-colors whitespace-nowrap ${
                               activeSection === link.href ? 'bg-cream-200 text-stone-900 font-semibold' : 'text-stone-600 hover:bg-cream-200/70 hover:text-stone-900'
                           }`}
                       >
                           {link.label}
                       </Link>
                    ))}
                    <div className="pt-2">
                        <Link
                            to="#contact"
                            onClick={closeMenu}
                            className="w-full min-h-[44px] inline-flex items-center justify-center bg-amber-500 text-white font-semibold py-2.5 px-6 rounded-md hover:bg-amber-600 transition-all duration-200 whitespace-nowrap"
                        >
                           Contact
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;