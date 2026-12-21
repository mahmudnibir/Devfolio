import React, { useState, useEffect, useContext } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Testimonials from './components/Testimonials';
import Blog from './components/Blog';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ScrollToTopButton from './components/ScrollToTopButton';
import BlogPostPage from './components/BlogPostPage';
import AdminLayout from './components/admin/AdminLayout';
import { DataContext } from './contexts/DataContext';
import Preloader from './components/Preloader';
import ProjectCaseStudyPage from './components/ProjectCaseStudyPage';
import NotFoundPage from './components/NotFoundPage';
import { useAuth } from './contexts/AuthContext';
import { useXRay } from './contexts/XRayContext';
import { useLab } from './contexts/LabContext';
import AdminLogin from './components/admin/AdminLogin';
import XRayOverlay from './components/xray/XRayOverlay';
import GravityStage from './components/lab/GravityStage';
import CommandTerminal from './components/lab/CommandTerminal';
import AchievementToast from './components/lab/AchievementToast';
import CharacterSheetModal from './components/lab/CharacterSheetModal';
import StackBreakerGame from './components/lab/StackBreakerGame';
import { NAVIGATE_EVENT, isAdminPath, scrollToSectionId } from './utils/router';

const MainPortfolio: React.FC = () => {
  useEffect(() => {
    document.title = 'Nibir Mahmud – Software Engineer & Developer Portfolio';
    if (window.location.hash && !window.location.hash.startsWith('#/')) {
      window.setTimeout(() => scrollToSectionId(window.location.hash), 80);
    }
  }, []);

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 sm:px-6 md:px-12">
        <Hero />
        <About />
        <Projects />
        <Experience />
        <Skills />
        <Testimonials />
        <Blog />
        <Contact />
      </main>
      <Footer />
      <ScrollToTopButton />
    </>
  );
};

function normalizeInitialPathname(): string {
  // Seamlessly migrate legacy #/... links to clean real URLs
  if (window.location.hash.startsWith('#/')) {
    const cleanPath = window.location.hash.slice(1) || '/';
    window.history.replaceState({}, '', cleanPath);
    return cleanPath;
  }
  return window.location.pathname || '/';
}

const App: React.FC = () => {
  const [pathname, setPathname] = useState<string>(normalizeInitialPathname);
  const { loading } = useContext(DataContext);
  const { isAuthenticated } = useAuth();
  const { disable } = useXRay();
  const { stopGravity, closePalette, closeCharacterSheet, closeArcade } = useLab();

  useEffect(() => {
    const syncPath = () => {
      if (window.location.hash.startsWith('#/')) {
        const cleanPath = window.location.hash.slice(1) || '/';
        window.history.replaceState({}, '', cleanPath);
        setPathname(cleanPath);
        return;
      }
      setPathname(window.location.pathname || '/');
    };

    window.addEventListener('popstate', syncPath);
    window.addEventListener(NAVIGATE_EVENT, syncPath);
    window.addEventListener('hashchange', syncPath);
    return () => {
      window.removeEventListener('popstate', syncPath);
      window.removeEventListener(NAVIGATE_EVENT, syncPath);
      window.removeEventListener('hashchange', syncPath);
    };
  }, []);

  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const isAdminRoute = isAdminPath(cleanPath);

  useEffect(() => {
    if (isAdminRoute) {
      disable();
      stopGravity();
      closePalette();
      closeCharacterSheet();
      closeArcade();
    }
  }, [isAdminRoute, disable, stopGravity, closePalette, closeCharacterSheet, closeArcade]);

  const renderContent = () => {
    if (loading) {
      return <Preloader />;
    }

    if (cleanPath === '/') {
      return <MainPortfolio />;
    }

    if (cleanPath === '/blog') {
      return (
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-grow container mx-auto px-4 sm:px-6 md:px-12 py-8 sm:py-12">
            <Blog />
          </main>
          <Footer />
        </div>
      );
    }

    if (cleanPath.startsWith('/blog/')) {
      const slug = decodeURIComponent(cleanPath.slice('/blog/'.length));
      if (!slug || slug.includes('/')) return <NotFoundPage path={pathname} />;
      return <BlogPostPage slug={slug} />;
    }

    if (cleanPath === '/projects') {
      return (
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-grow container mx-auto px-4 sm:px-6 md:px-12 py-8 sm:py-12">
            <Projects />
          </main>
          <Footer />
        </div>
      );
    }

    if (cleanPath.startsWith('/projects/')) {
      const slug = decodeURIComponent(cleanPath.slice('/projects/'.length));
      if (!slug || slug.includes('/')) return <NotFoundPage path={pathname} />;
      return <ProjectCaseStudyPage slug={slug} />;
    }

    if (isAdminRoute) {
      return isAuthenticated ? <AdminLayout /> : <AdminLogin />;
    }

    return <NotFoundPage path={pathname} />;
  };

  return (
    <div className="min-h-screen bg-cream-50 font-sans overflow-x-clip">
      {renderContent()}
      {!loading && !isAdminRoute && (
        <>
          <GravityStage />
          <CommandTerminal />
          <CharacterSheetModal />
          <StackBreakerGame />
          <AchievementToast />
          <XRayOverlay />
        </>
      )}
    </div>
  );
};

export default App;