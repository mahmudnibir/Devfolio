import React from 'react';

interface LinkProps {
  to: string;
  // FIX: Made the `children` prop optional to allow the Link component to be used as a full-card overlay without needing to pass explicit children, resolving a TypeScript error in `ProjectCard.tsx`.
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

// FIX: Update component props to accept all standard anchor attributes (e.g., `title`) to fix type errors.
const Link: React.FC<LinkProps & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>> = ({ to, children, className, onClick, ...rest }) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault(); // This is the crucial fix.

    if (window.location.hash !== to) {
      window.location.hash = to;
    } else if (to === '#' || to.startsWith('#hero')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const element = document.querySelector(to);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }

    if (onClick) {
      onClick();
    }
  };

  return (
    <a
      href={to}
      onClick={handleClick}
      className={className}
      {...rest}
    >
      {children}
    </a>
  );
};

export default Link;