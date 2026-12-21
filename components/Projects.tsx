import React, { useState, useMemo, useEffect } from 'react';
import { Search, Star, Clock, RefreshCw } from 'lucide-react';
import Section from './Section';
import ProjectCard from './ProjectCard';
import { CodeBracketIcon } from './IconComponents';
import { Project } from '../types';
import ProjectDetailModal from './ProjectDetailModal';
import {
  GITHUB_USERNAME,
  INITIAL_GITHUB_PROJECTS,
  mapGitHubReposToProjects,
  type GitHubLiveRepo,
} from '../data/githubRepos';
import { useSound } from '../contexts/SoundContext';

type SortMode = 'recent' | 'stars';

const Projects: React.FC = () => {
  const { play } = useSound();
  const [projects, setProjects] = useState<Project[]>(INITIAL_GITHUB_PROJECTS);
  const [activeLanguage, setActiveLanguage] = useState('All');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('recent');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchLiveRepos = async (manual = false) => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/github/projects');
      if (!res.ok) return;
      const payload = (await res.json()) as { repos?: GitHubLiveRepo[] };
      if (Array.isArray(payload.repos) && payload.repos.length > 0) {
        setProjects(mapGitHubReposToProjects(payload.repos));
        if (manual) play('unlock');
      }
    } catch {
      // Keep verified snapshot silently on network failure
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchLiveRepos(false);
  }, []);

  const languageCounts = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((p) => {
      const lang = p.language || 'Web';
      counts.set(lang, (counts.get(lang) || 0) + 1);
    });
    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    return [{ name: 'All', count: projects.length }, ...sorted.map(([name, count]) => ({ name, count }))];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (activeLanguage !== 'All' && (p.language || 'Web') !== activeLanguage) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        (p.liveUrl || '').toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'stars') {
        const diff = (b.stars || 0) - (a.stars || 0);
        if (diff !== 0) return diff;
      }
      return (b.updatedAt || '').localeCompare(a.updatedAt || '');
    });
  }, [projects, activeLanguage, query, sortBy]);

  return (
    <>
      <Section id="projects" title="Live Projects" icon={<CodeBracketIcon />}>
        <div
          data-xray-component="Projects"
          data-xray-file="components/Projects.tsx"
          data-xray-note="Responsive 3-column grid synced via /api/github/projects showing all public non-fork @mahmudnibir repositories with live deployment URLs."
          className="space-y-8"
        >
          {/* Subtitle + Sync */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 max-w-4xl mx-auto">
            <p className="text-sm text-stone-600 text-center sm:text-left">
              Showing <strong className="text-stone-800">{filteredProjects.length}</strong> of{' '}
              <strong className="text-stone-800">{projects.length}</strong> live public repositories from{' '}
              <a
                href={`https://github.com/${GITHUB_USERNAME}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-amber-600 hover:underline whitespace-nowrap"
              >
                @{GITHUB_USERNAME}
              </a>
            </p>
            <div className="flex items-center justify-center sm:justify-end gap-2">
              <div className="inline-flex items-center border border-stone-300 rounded-md overflow-hidden bg-cream-100" role="group" aria-label="Sort repositories">
                <button
                  type="button"
                  data-project-control="true"
                  onClick={() => {
                    play('click');
                    setSortBy('recent');
                  }}
                  aria-pressed={sortBy === 'recent'}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-xs font-semibold transition-colors whitespace-nowrap ${
                    sortBy === 'recent'
                      ? 'bg-stone-900 text-cream-50'
                      : 'text-stone-600 hover:bg-cream-200'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Recent</span>
                </button>
                <button
                  type="button"
                  data-project-control="true"
                  onClick={() => {
                    play('click');
                    setSortBy('stars');
                  }}
                  aria-pressed={sortBy === 'stars'}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-xs font-semibold transition-colors whitespace-nowrap ${
                    sortBy === 'stars'
                      ? 'bg-stone-900 text-cream-50'
                      : 'text-stone-600 hover:bg-cream-200'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                  <span>Stars</span>
                </button>
              </div>
              <button
                type="button"
                data-project-control="true"
                onClick={() => {
                  play('click');
                  fetchLiveRepos(true);
                }}
                disabled={isSyncing}
                title="Refresh live repositories from GitHub"
                aria-label="Refresh live repositories from GitHub"
                className="w-10 h-10 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-md border border-stone-300 bg-cream-100 text-stone-700 hover:bg-cream-200 disabled:opacity-60 transition-colors shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Search + Language Filter Row */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              {languageCounts.map(({ name, count }) => {
                const active = activeLanguage === name;
                return (
                  <button
                    type="button"
                    data-project-control="true"
                    key={name}
                    onClick={() => {
                      play('click');
                      setActiveLanguage(name);
                    }}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-md border transition-colors whitespace-nowrap active:scale-[0.98] ${
                      active
                        ? 'bg-amber-500 text-stone-950 border-stone-900'
                        : 'text-stone-700 bg-cream-100 border-stone-300 hover:bg-cream-200'
                    }`}
                  >
                    <span>{name}</span>
                    <span className="font-xray-mono text-[10px] opacity-75 tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>

            <label className="relative w-full md:w-64 shrink-0">
              <span className="sr-only">Search repositories</span>
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search repos or tools..."
                className="w-full min-h-[42px] pl-9 pr-3 py-2 text-base sm:text-sm rounded-md border border-stone-300 bg-cream-100 text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>
          </div>

          {/* All Live Repositories Grid */}
          {filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  onImageClick={() => setSelectedProject(project)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-cream-100/70 border border-dashed border-stone-300 rounded-lg">
              <p className="text-stone-600 text-sm">
                No repositories match <strong>"{query}"</strong>.
              </p>
              <button
                type="button"
                data-project-control="true"
                onClick={() => {
                  setQuery('');
                  setActiveLanguage('All');
                }}
                className="mt-3 px-4 py-2 text-xs font-semibold rounded-md bg-amber-500 text-stone-950 border border-stone-900 whitespace-nowrap"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </Section>

      <ProjectDetailModal
        isOpen={!!selectedProject}
        onClose={() => setSelectedProject(null)}
        project={selectedProject}
      />
    </>
  );
};

export default Projects;
