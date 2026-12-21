import React from 'react';
import { FlaskConical } from 'lucide-react';
import { GitHubIcon, LinkedInIcon, FiverrIcon } from './IconComponents';
import Link from './Link';
import { useLab } from '../contexts/LabContext';
import { useSound } from '../contexts/SoundContext';

const Footer: React.FC = () => {
  const { toggleLabMenu } = useLab();
  const { play } = useSound();
  const socialLinks = [
    { href: 'https://github.com', label: 'GitHub', icon: <GitHubIcon /> },
    { href: 'https://linkedin.com', label: 'LinkedIn', icon: <LinkedInIcon /> },
    { href: 'https://fiverr.com/codepythonics', label: 'Fiverr', icon: <FiverrIcon /> },
  ];
  
  const navLinks = [
      { href: '#about', label: 'About' },
      { href: '#projects', label: 'Projects' },
      { href: '#experience', label: 'Experience' },
      { href: '#skills', label: 'Skills' },
      { href: '#contact', label: 'Contact' },
  ];

  return (
    <footer
      data-xray-component="Footer"
      data-xray-file="components/Footer.tsx"
      data-xray-note="Responsive 3-zone footer linking back to anchor sections, external social profiles, and the hash-routed Admin CMS."
      className="bg-cream-100/50 border-t border-cream-200"
    >
      <div className="container mx-auto px-6 md:px-12 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <Link to="#" className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-stone-800 whitespace-nowrap">
                <span className="inline-block w-3 h-3 bg-amber-500 border-2 border-stone-900" aria-hidden="true" />
                <span>NIBIR</span>
            </Link>
          
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {navLinks.map(link => (
              <Link key={link.href} to={link.href} className="text-sm font-medium text-stone-600 hover:text-amber-600 transition-colors">
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex justify-center space-x-6">
            {socialLinks.map(link => (
              <a 
                key={link.label} 
                href={link.href} 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label={`${link.label} Profile`} 
                className="text-stone-500 hover:text-amber-600 transition-all duration-300 transform hover:scale-125"
              >
                {React.cloneElement(link.icon, { className: 'w-6 h-6' })}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-cream-200 text-center text-sm text-stone-500">
          <p>&copy; {new Date().getFullYear()} Nibir Mahmud. All Rights Reserved.</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <button
              type="button"
              data-lab-trigger="true"
              data-lab-control="true"
              data-xray-control="true"
              onClick={() => {
                play('click');
                toggleLabMenu();
              }}
              className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-amber-600 transition-colors whitespace-nowrap"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Secret Lab (?)</span>
            </button>
            <span className="text-stone-300" aria-hidden="true">·</span>
            <Link to="#/admin" className="text-stone-500 hover:text-amber-600 transition-colors text-xs whitespace-nowrap">
              Admin Panel
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;