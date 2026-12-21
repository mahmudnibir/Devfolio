import React, { useEffect, useRef } from 'react';
import { ExternalLink, Star, X } from 'lucide-react';
import type { Project } from '../types';
import { GitHubIcon } from './IconComponents';
import { getSafeHostname } from '../data/githubRepos';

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

  const hostname = project.liveUrl ? getSafeHostname(project.liveUrl) : '';

  return (
    <div
      data-lab-ui="true"
      className="fixed inset-0 bg-stone-950/70 backdrop-blur-sm z-[80] flex items-center justify-center p-4 transition-opacity duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        ref={modalRef}
        data-lab-popover="true"
        className="bg-[#faf4e6] text-[#1f1b2e] border-2 border-[#1f1b2e] rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto custom-scrollbar mx-auto"
        style={{ boxShadow: '6px 6px 0px #1f1b2e' }}
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        {project.imageUrl ? (
          <div className="relative">
            <img src={project.imageUrl} alt={project.title} className="w-full h-56 object-cover" />
            <button
              type="button"
              data-lab-control="true"
              onClick={onClose}
              className="absolute top-3 right-3 w-9 h-9 inline-flex items-center justify-center rounded-md bg-stone-950/80 text-white hover:bg-stone-950 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="px-6 py-4 bg-[#f2ead8] border-b-2 border-[#1f1b2e] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {project.language && (
                <span className="font-xray-mono text-[11px] font-bold px-2 py-0.5 bg-[#1f1b2e] text-amber-300 whitespace-nowrap">
                  {project.language}
                </span>
              )}
              {hostname && (
                <span className="font-xray-mono text-xs text-stone-700 truncate">
                  {hostname}
                </span>
              )}
            </div>
            <button
              type="button"
              data-lab-control="true"
              onClick={onClose}
              className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-[#1f1b2e] bg-white hover:bg-stone-100 text-[#1f1b2e] transition-colors shrink-0"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id="project-modal-title" className="text-xl font-extrabold text-[#1f1b2e]">
              {project.title}
            </h2>
            {typeof project.stars === 'number' && project.stars > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-[#1f1b2e] font-xray-mono text-xs font-bold shrink-0">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                {project.stars}
              </span>
            )}
          </div>

          <p className="mt-3 text-sm text-stone-700 leading-relaxed">{project.description}</p>

          {project.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="font-xray-mono text-[11px] px-2 py-0.5 bg-white border border-[#1f1b2e]/40 text-stone-800 whitespace-nowrap"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#f2ead8] px-6 py-4 border-t border-[#1f1b2e]/20 flex flex-wrap items-center justify-between gap-3">
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#1f1b2e] hover:text-amber-700 transition-colors whitespace-nowrap"
          >
            <GitHubIcon className="w-4 h-4" />
            <span>View Source on GitHub</span>
          </a>
          <div className="flex items-center gap-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border-2 border-[#1f1b2e] bg-amber-400 hover:bg-amber-300 text-[#1f1b2e] text-xs font-bold transition-colors whitespace-nowrap"
              >
                <span>Open Live Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              data-lab-control="true"
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-[#1f1b2e] bg-white hover:bg-stone-100 text-[#1f1b2e] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailModal;
