import React, { useContext } from 'react';
import { FlaskConical, Globe } from 'lucide-react';
import { GitHubIcon, LinkedInIcon, FiverrIcon, MailIcon } from './IconComponents';
import Link from './Link';
import { useLab } from '../contexts/LabContext';
import { useSound } from '../contexts/SoundContext';
import { DataContext } from '../contexts/DataContext';

const Footer: React.FC = () => {
  const { toggleLabMenu } = useLab();
  const { play } = useSound();
  const { data } = useContext(DataContext);
  const { contact } = data.content;

  const socialLinks = [
    contact.github && { href: contact.github, label: 'GitHub', icon: <GitHubIcon /> },
    contact.email && { href: `mailto:${contact.email}`, label: 'Email', icon: <MailIcon /> },
    contact.linkedin && { href: contact.linkedin, label: 'LinkedIn', icon: <LinkedInIcon /> },
    contact.facebook && { href: contact.facebook, label: 'Facebook', icon: <Globe /> },
    contact.fiverr && { href: contact.fiverr, label: 'Fiverr', icon: <FiverrIcon /> },
  ].filter(Boolean) as Array<{ href: string; label: string; icon: React.ReactElement<{ className?: string }> }>;

  const navLinks = [
    { href: '/#about', label: 'About' },
    { href: '/#projects', label: 'Projects' },
    { href: '/#experience', label: 'Experience' },
    { href: '/#skills', label: 'Skills' },
    { href: '/#blog', label: 'Blog' },
    { href: '/#contact', label: 'Contact' },
  ];

  return (
    <footer
      data-xray-component="Footer"
      data-xray-file="components/Footer.tsx"
      data-xray-note="Responsive 3-zone footer using real verified social links and clean History-routed navigation."
      className="bg-cream-100/50 border-t border-cream-200"
    >
      <div className="container mx-auto px-6 md:px-12 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <Link to="/" className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-stone-800 whitespace-nowrap">
            <span className="inline-block w-3 h-3 bg-amber-500 border-2 border-stone-900" aria-hidden="true" />
            <span>NIBIR</span>
          </Link>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="text-sm font-medium text-stone-600 hover:text-amber-600 transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex justify-center space-x-6">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                rel={link.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                aria-label={`${link.label} Profile`}
                className="text-stone-500 hover:text-amber-600 transition-all duration-300 transform hover:scale-125"
              >
                {React.cloneElement(link.icon, { className: 'w-6 h-6' })}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-cream-200 text-center text-sm text-stone-500">
          <p>&copy; {new Date().getFullYear()} Nibir Mahmud · Rangpur, Bangladesh.</p>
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
            <Link to="/admin" className="text-stone-500 hover:text-amber-600 transition-colors text-xs whitespace-nowrap">
              Admin Panel
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;