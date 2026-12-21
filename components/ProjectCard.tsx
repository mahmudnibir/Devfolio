
import React, { useState, useEffect, useRef } from 'react';
import type { Project } from '../types';
import { GitHubIcon, ExternalLinkIcon } from './IconComponents';
import Link from './Link';

interface ProjectCardProps {
  project: Project;
  index: number;
  onImageClick: () => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, index, onImageClick }) => {
  const { title, description, tags, imageUrl, liveUrl, repoUrl, slug, caseStudy, iframeUrl, displayType } = project;
  const [isVisible, setIsVisible] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(cardRef.current!);
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        observer.unobserve(cardRef.current);
      }
    };
  }, []);

  const hasCaseStudy = caseStudy && caseStudy.problem && caseStudy.solution;

  return (
    <div
      ref={cardRef}
      data-xray-component="ProjectCard"
      data-xray-file="components/ProjectCard.tsx"
      data-xray-note="Interactive card with IntersectionObserver reveal, optional live-preview sandboxed iframe toggle, and slug-based case study overlay link."
      className={`group relative bg-cream-100 rounded-lg overflow-hidden shadow-lg transition-all duration-500 ease-out flex flex-col hover:shadow-2xl hover:shadow-amber-500/10 hover:-translate-y-2 hover:scale-[1.03] ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      }`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div 
        className="relative w-full aspect-video bg-cream-200 cursor-pointer z-10"
        onClick={onImageClick}
        role="button"
        aria-label={`View details for ${title}`}
      >
        {showLivePreview && iframeUrl ? (
          <iframe
            src={iframeUrl}
            title={`${title} Live Preview`}
            className="w-full h-full border-0 animate-fade-in-up"
            sandbox="allow-scripts allow-same-origin"
          ></iframe>
        ) : (
          <>
            <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
              <span className="text-white font-semibold text-lg">View Details</span>
            </div>
          </>
        )}
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-stone-800 mb-2 transition-all duration-300 group-hover:text-amber-600 group-hover:drop-shadow-[0_0_4px_rgba(245,158,11,0.4)]">{title}</h3>
        <p className="text-stone-600 mb-4 flex-grow">{description}</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {tags.map((tag) => (
            <span key={tag} className="bg-cream-200 text-stone-600 text-xs font-semibold px-2.5 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>
        <div className="relative z-10 mt-auto pt-4 border-t border-cream-200 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <a href={repoUrl} target="_blank" rel="noopener noreferrer" className="text-stone-500 hover:text-amber-600 transition-colors duration-300" aria-label="GitHub Repository">
              <GitHubIcon />
            </a>
          </div>
          <div className="flex items-center space-x-4">
            {(!displayType || displayType === 'live-preview') && iframeUrl && (
              <button
                onClick={(e) => {
                  e.stopPropagation(); // Prevent the card's link from firing
                  setShowLivePreview(!showLivePreview);
                }}
                className="text-sm font-semibold text-stone-600 hover:text-amber-600 transition-colors"
              >
                {showLivePreview ? 'Hide Preview' : 'Live Preview'}
              </button>
            )}
            {(!displayType || displayType === 'live-demo') && liveUrl && (
              <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center bg-cream-200 text-stone-700 font-semibold text-sm py-2 px-4 rounded-md hover:bg-cream-300 transition-all duration-300">
                Live Demo
                <ExternalLinkIcon />
              </a>
            )}
          </div>
        </div>
      </div>
      
      {hasCaseStudy && (
        <Link to={`#/projects/${slug}`} className="absolute inset-0" aria-label={`View case study for ${title}`} />
      )}
    </div>
  );
};

export default ProjectCard;
