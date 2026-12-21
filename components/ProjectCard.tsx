import React, { useState, useEffect, useRef } from 'react';
import {
  Star,
  Gamepad2,
  Calculator,
  Image as ImageIcon,
  Clock,
  NotebookPen,
  Sparkles,
  GraduationCap,
  Heart,
  Video,
  Laptop,
  Globe,
  ExternalLink,
} from 'lucide-react';
import type { Project } from '../types';
import { GitHubIcon } from './IconComponents';
import { getSafeHostname } from '../data/githubRepos';
import Link from './Link';

interface ProjectCardProps {
  project: Project;
  index: number;
  onImageClick: () => void;
}

function getLanguageAccent(language?: string): { bar: string; badge: string; iconBg: string } {
  switch ((language || '').toLowerCase()) {
    case 'typescript':
      return { bar: '#2563eb', badge: 'bg-blue-600 text-white', iconBg: 'bg-blue-500/15 text-blue-700' };
    case 'javascript':
      return { bar: '#d97706', badge: 'bg-amber-500 text-stone-950', iconBg: 'bg-amber-500/15 text-amber-800' };
    case 'python':
      return { bar: '#059669', badge: 'bg-emerald-600 text-white', iconBg: 'bg-emerald-500/15 text-emerald-800' };
    case 'html':
      return { bar: '#ea580c', badge: 'bg-orange-600 text-white', iconBg: 'bg-orange-500/15 text-orange-800' };
    default:
      return { bar: '#57534e', badge: 'bg-stone-700 text-white', iconBg: 'bg-stone-500/15 text-stone-700' };
  }
}

function getCategoryIcon(project: Project): React.ComponentType<{ className?: string }> {
  const key = `${project.title} ${project.description} ${project.tags.join(' ')}`.toLowerCase();
  if (key.includes('2048') || key.includes('yahtzee') || key.includes('game') || key.includes('alchemiroll') || key.includes('clan')) {
    return Gamepad2;
  }
  if (key.includes('predictor') || key.includes('calculator') || key.includes('currency') || key.includes('marks')) {
    return Calculator;
  }
  if (key.includes('image') || key.includes('webp')) return ImageIcon;
  if (key.includes('time') || key.includes('date')) return Clock;
  if (key.includes('note')) return NotebookPen;
  if (key.includes('video') || key.includes('chrome')) return Video;
  if (key.includes('recipe') || key.includes('prompt') || key.includes('ai')) return Sparkles;
  if (key.includes('edu') || key.includes('study')) return GraduationCap;
  if (key.includes('heart') || key.includes('art')) return Heart;
  if (key.includes('laptop') || key.includes('audit')) return Laptop;
  return Globe;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, index, onImageClick }) => {
  const {
    title,
    description,
    tags,
    imageUrl,
    liveUrl,
    repoUrl,
    slug,
    caseStudy,
    stars,
    language,
  } = project;

  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.unobserve(el);
  }, []);

  const hasCaseStudy = Boolean(caseStudy && caseStudy.problem && caseStudy.solution);
  const accent = getLanguageAccent(language);
  const CategoryIcon = getCategoryIcon(project);
  const hostname = liveUrl ? getSafeHostname(liveUrl) : '';

  return (
    <article
      ref={cardRef}
      data-xray-component="ProjectCard"
      data-xray-file="components/ProjectCard.tsx"
      data-xray-note="GitHub live repository cartridge card with language stripe, smart category emblem, star count, and direct Live Site + Source links."
      className={`group relative bg-cream-100 rounded-lg overflow-hidden border border-cream-300/80 transition-all duration-300 ease-out flex flex-col h-full hover:-translate-y-1 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
      style={{ transitionDelay: `${Math.min(index, 8) * 35}ms` }}
    >
      {/* Top Language Color Bar */}
      <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: accent.bar }} aria-hidden="true" />

      {/* Media Cover or Retro Cartridge Header */}
      {imageUrl ? (
        <div
          className="relative w-full aspect-video bg-cream-200 cursor-pointer overflow-hidden"
          onClick={onImageClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onImageClick();
            }
          }}
          aria-label={`View details for ${title}`}
        >
          <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
        </div>
      ) : (
        <div
          onClick={onImageClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onImageClick();
            }
          }}
          aria-label={`View details for ${title}`}
          className="relative px-5 pt-4 pb-3 bg-cream-200/60 border-b border-cream-300/70 flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 border border-stone-900/15 ${accent.iconBg}`}>
              <CategoryIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-xray-mono text-[11px] font-semibold text-stone-700 truncate">
                {language || 'Web'}
              </div>
              {hostname && (
                <div className="font-xray-mono text-[10px] text-stone-500 truncate">
                  {hostname}
                </div>
              )}
            </div>
          </div>

          {typeof stars === 'number' && stars > 0 && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cream-50 border border-stone-300 font-xray-mono text-[11px] font-semibold text-stone-700 tabular-nums shrink-0"
              aria-label={`${stars} GitHub stars`}
            >
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              {stars}
            </span>
          )}
        </div>
      )}

      {/* Body */}
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-base font-bold text-stone-800 mb-2 leading-snug group-hover:text-amber-600 transition-colors line-clamp-1">
          {title}
        </h3>
        <p className="text-sm text-stone-600 leading-relaxed mb-4 line-clamp-3 flex-grow">
          {description}
        </p>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="bg-cream-200 text-stone-700 text-[11px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer Actions */}
        <div className="relative z-10 mt-auto pt-3.5 border-t border-cream-200 flex items-center justify-between gap-2">
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-amber-600 transition-colors whitespace-nowrap"
            aria-label={`View ${title} source code on GitHub`}
          >
            <GitHubIcon className="w-4 h-4" />
            <span>Source</span>
          </a>

          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs py-2 px-3.5 rounded-md transition-colors active:scale-[0.98] whitespace-nowrap"
            >
              <span>Live Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {hasCaseStudy && (
        <Link to={`#/projects/${slug}`} className="absolute inset-0" aria-label={`View case study for ${title}`} />
      )}
    </article>
  );
};

export default ProjectCard;
