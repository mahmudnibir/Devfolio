export const NAVIGATE_EVENT = 'nibir:navigate';

export function isExternalHref(to: string): boolean {
  return /^(https?:|mailto:|tel:)/i.test(to);
}

export function isAdminPath(pathname: string = window.location.pathname): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export function scrollToSectionId(sectionId: string): void {
  const cleanId = sectionId.startsWith('#') ? sectionId : `#${sectionId}`;
  const target = document.querySelector(cleanId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth' });
  }
}

export function navigateTo(to: string, options?: { replace?: boolean }): void {
  if (!to || to === '#') {
    if (window.location.pathname !== '/' || window.location.hash) {
      if (options?.replace) {
        window.history.replaceState({}, '', '/');
      } else {
        window.history.pushState({}, '', '/');
      }
      window.dispatchEvent(new Event(NAVIGATE_EVENT));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  // Handle section anchor like "#projects" or "/#projects"
  if (to.startsWith('#') && !to.startsWith('#/')) {
    if (window.location.pathname !== '/') {
      const nextUrl = `/${to}`;
      if (options?.replace) {
        window.history.replaceState({}, '', nextUrl);
      } else {
        window.history.pushState({}, '', nextUrl);
      }
      window.dispatchEvent(new Event(NAVIGATE_EVENT));
      window.setTimeout(() => scrollToSectionId(to), 120);
    } else {
      window.history.replaceState({}, '', to === '#hero' ? '/' : `/${to}`);
      if (to === '#hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        scrollToSectionId(to);
      }
    }
    return;
  }

  if (to.startsWith('/#')) {
    const hash = to.slice(1);
    if (window.location.pathname !== '/') {
      if (options?.replace) {
        window.history.replaceState({}, '', to);
      } else {
        window.history.pushState({}, '', to);
      }
      window.dispatchEvent(new Event(NAVIGATE_EVENT));
      window.setTimeout(() => scrollToSectionId(hash), 120);
    } else {
      window.history.replaceState({}, '', to);
      scrollToSectionId(hash);
    }
    return;
  }

  // Normalize legacy hash routes ("#/blog/foo" -> "/blog/foo")
  const normalized = to.startsWith('#/') ? to.slice(1) : to;
  const targetUrl = normalized.startsWith('/') ? normalized : `/${normalized}`;

  if (window.location.pathname + window.location.hash !== targetUrl) {
    if (options?.replace) {
      window.history.replaceState({}, '', targetUrl);
    } else {
      window.history.pushState({}, '', targetUrl);
    }
    window.dispatchEvent(new Event(NAVIGATE_EVENT));
  }
}
