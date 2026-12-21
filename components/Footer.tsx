import React, { useContext } from 'react';
import { FlaskConical, Globe } from 'lucide-react';
import { GitHubIcon, LinkedInIcon, MailIcon } from './IconComponents';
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
      data-xray-note="High-contrast responsive 3-zone footer using real verified social links. Admin stays accessible directly at /admin."
      className="site-footer border-t"
    >
      <div className="container mx-auto px-4 sm:px-6 md:px-12 py-10 sm:py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 sm:gap-8">
          <Link to="/" className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight whitespace-nowrap transition-colors">
            <span className="inline-block w-3 h-3 bg-amber-500 border-2 border-current" aria-hidden="true" />
            <span>NIBIR</span>
          </Link>

          <div className="flex flex-wrap justify-center gap-x-5 sm:gap-x-6 gap-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="text-sm font-medium transition-colors whitespace-nowrap py-1"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex justify-center items-center gap-3 sm:gap-4">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                rel={link.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                aria-label={`${link.label} Profile`}
                className="w-10 h-10 inline-flex items-center justify-center transition-all duration-200 transform hover:scale-110"
              >
                {React.cloneElement(link.icon, { className: 'w-5 h-5 sm:w-6 sm:h-6' })}
              </a>
            ))}
          </div>
        </div>

        <div className="site-footer-divider mt-10 pt-8 border-t text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Nibir Mahmud · Rangpur, Bangladesh.</p>
          <div className="mt-4 flex items-center justify-center">
            <button
              type="button"
              data-lab-trigger="true"
              data-lab-control="true"
              data-xray-control="true"
              onClick={() => {
                play('click');
                toggleLabMenu();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Secret Lab (?)</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;