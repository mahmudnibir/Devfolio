

import React, { useState, useMemo, useContext, useCallback, useRef, useEffect } from 'react';
import Section from './Section';
import ProjectCard from './ProjectCard';
import { DataContext } from '../contexts/DataContext';
import { CodeBracketIcon, ChevronLeftIcon, ChevronRightIcon } from './IconComponents';
import { Project } from '../types';
import ProjectDetailModal from './ProjectDetailModal';


const Projects: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const { data } = useContext(DataContext);
  const { projects } = data;

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    projects.forEach(p => p.tags.forEach(tag => tags.add(tag)));
    return ['All', ...Array.from(tags)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') {
      return projects;
    }
    return projects.filter(p => p.tags.includes(activeFilter));
  }, [activeFilter, projects]);
  
  const checkScrollability = useCallback(() => {
    const el = scrollContainerRef.current;
    if (el) {
      const isScrollable = el.scrollWidth > el.clientWidth;
      setCanScrollLeft(el.scrollLeft > 0);
      setCanScrollRight(isScrollable && el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
    }
  }, []);

  useEffect(() => {
    // Reset scroll position when filter changes
    if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollLeft = 0;
    }
    checkScrollability();
    const el = scrollContainerRef.current;
    el?.addEventListener('scroll', checkScrollability, { passive: true });
    window.addEventListener('resize', checkScrollability);

    return () => {
      el?.removeEventListener('scroll', checkScrollability);
      window.removeEventListener('resize', checkScrollability);
    };
  }, [filteredProjects, checkScrollability]);


  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.clientWidth * 0.8;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleImageClick = (project: Project) => {
    setSelectedProject(project);
  };

  const handleCloseModal = () => {
    setSelectedProject(null);
  };

  return (
    <>
      <Section id="projects" title="My Projects" icon={<CodeBracketIcon />}>
        <div className="flex justify-center flex-wrap gap-2 mb-12">
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setActiveFilter(tag)}
              className={`px-4 py-2 text-sm font-semibold rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 focus:ring-offset-cream-50 ${
                activeFilter === tag 
                  ? 'bg-amber-500 text-white shadow-md' 
                  : 'text-stone-500 bg-cream-100 hover:bg-cream-200 hover:text-stone-700'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
        <div
          data-xray-component="Projects"
          data-xray-file="components/Projects.tsx"
          data-xray-note="Horizontal CSS scroll-snap carousel with memoized tag filtering and resize-safe prev/next button disabled state."
          className="relative"
        >
           <div
            ref={scrollContainerRef}
            className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth pb-8 -mx-6 px-6 gap-8 no-scrollbar"
          >
            {filteredProjects.map((project, index) => (
              <div key={project.id} className="flex-shrink-0 w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.334rem)] snap-center">
                <ProjectCard 
                  project={project} 
                  index={index}
                  onImageClick={() => handleImageClick(project)}
                />
              </div>
            ))}
          </div>

          <button 
              onClick={() => scroll('left')}
              className={`absolute top-1/2 -translate-y-[calc(50%+1rem)] left-0 -translate-x-4 bg-cream-100/80 hover:bg-cream-100 text-stone-700 p-2 rounded-full shadow-lg transition-all duration-300 z-20 disabled:opacity-0 disabled:cursor-not-allowed`}
              aria-label="Scroll left"
              disabled={!canScrollLeft}
            >
              <ChevronLeftIcon className="w-6 h-6" />
            </button>
          <button 
              onClick={() => scroll('right')}
              className="absolute top-1/2 -translate-y-[calc(50%+1rem)] right-0 translate-x-4 bg-cream-100/80 hover:bg-cream-100 text-stone-700 p-2 rounded-full shadow-lg transition-all duration-300 z-20 disabled:opacity-0 disabled:cursor-not-allowed"
              aria-label="Scroll right"
              disabled={!canScrollRight}
            >
              <ChevronRightIcon className="w-6 h-6" />
            </button>
        </div>
      </Section>
      <ProjectDetailModal
        isOpen={!!selectedProject}
        onClose={handleCloseModal}
        project={selectedProject}
      />
    </>
  );
};

export default Projects;
