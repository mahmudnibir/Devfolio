
import React, { useEffect, useRef } from 'react';
import type { Project } from '../types';

interface ProjectDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
}

const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({ isOpen, onClose, project }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      modalRef.current?.focus();
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !project) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 transition-opacity duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        ref={modalRef}
        className="bg-cream-100 rounded-lg shadow-2xl w-full max-w-2xl mx-auto transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
        style={{ animationFillMode: 'forwards' }}
      >
        <div className="relative">
            <img src={project.imageUrl} alt={project.title} className="w-full h-64 object-cover rounded-t-lg" />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white bg-black/40 rounded-full p-1.5 hover:bg-black/60 transition-colors"
              aria-label="Close modal"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
        </div>
        <div className="p-6 md:p-8">
            <h2 id="project-modal-title" className="text-2xl font-bold text-stone-800">
                {project.title}
            </h2>
            <p className="mt-4 text-stone-600">{project.description}</p>
        </div>
         <div className="bg-cream-200/50 px-6 py-4 rounded-b-lg text-right">
             <button
              onClick={onClose}
              className="bg-amber-500 text-white font-semibold py-2 px-5 rounded-md hover:bg-amber-600 transition-all duration-300"
            >
              Close
            </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailModal;
