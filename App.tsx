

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

const MainPortfolio: React.FC = () => (
  <>
    <Header />
    <main className="container mx-auto px-6 md:px-12">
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

const App: React.FC = () => {
  const [route, setRoute] = useState(window.location.hash);
  const { loading } = useContext(DataContext);
  const { isAuthenticated } = useAuth();
  const { disable } = useXRay();
  const { stopGravity, closePalette, closeCharacterSheet, closeArcade } = useLab();

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(window.location.hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const isAdminRoute = route.startsWith('#/admin');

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
    
    if (route.startsWith('#/blog/')) {
      const slug = route.split('#/blog/')[1];
      return <BlogPostPage slug={slug} />;
    }

    if (route.startsWith('#/projects/')) {
      const slug = route.split('#/projects/')[1];
      return <ProjectCaseStudyPage slug={slug} />;
    }

    if (route.startsWith('#/admin')) {
      return isAuthenticated ? <AdminLayout /> : <AdminLogin />;
    }

    return <MainPortfolio />;
  };

  return (
    <div className="min-h-screen bg-cream-50 font-sans">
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