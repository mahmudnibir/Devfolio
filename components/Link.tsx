import React from 'react';
import { isExternalHref, navigateTo } from '../utils/router';

interface LinkProps {
  to: string;
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const Link: React.FC<LinkProps & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>> = ({
  to,
  children,
  className,
  onClick,
  ...rest
}) => {
  const href = to.startsWith('#/') ? to.slice(1) : to === '#' ? '/' : to.startsWith('#') ? `/${to}` : to;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      rest.target === '_blank' ||
      isExternalHref(to)
    ) {
      if (onClick) onClick();
      return;
    }

    e.preventDefault();
    navigateTo(to);
    if (onClick) {
      onClick();
    }
  };

  return (
    <a href={href} onClick={handleClick} className={className} {...rest}>
      {children}
    </a>
  );
};

export default Link;