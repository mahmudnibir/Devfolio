import React, { useContext, useMemo, useState } from 'react';
import { ArrowUpRight, Briefcase, BookOpen, Code2, Layers, Cloud, CheckCircle2, Star } from 'lucide-react';
import Section from './Section';
import type { Skill } from '../types';
import { DataContext } from '../contexts/DataContext';
import { useSound } from '../contexts/SoundContext';
import { SparklesIcon, GitHubIcon } from './IconComponents';
import Link from './Link';

type SkillBranch = 'frontend' | 'backend' | 'cloud';

const BRANCH_META: Record<
  SkillBranch,
  { label: string; subtitle: string; icon: React.ReactNode; match: string[] }
> = {
  frontend: {
    label: 'Web & Frontend',
    subtitle: 'Interfaces, browser tools & extensions',
    icon: <Layers className="w-4 h-4" />,
    match: ['html', 'css', 'javascript', 'react', 'typescript', 'tailwind', 'next.js'],
  },
  backend: {
    label: 'Python, Games & Systems',
    subtitle: 'Automation, Pygame, C/C++ & APIs',
    icon: <Code2 className="w-4 h-4" />,
    match: ['python', 'pygame', 'node', 'api', 'c & c++', 'django', 'sql', 'java'],
  },
  cloud: {
    label: 'Tooling & Platforms',
    subtitle: 'Version control, containers & deploys',
    icon: <Cloud className="w-4 h-4" />,
    match: ['git', 'docker', 'linux', 'bash', 'vercel', 'pages', 'deploy'],
  },
};

function classifySkill(skill: Skill): SkillBranch {
  const hay = `${skill.name} ${skill.description}`.toLowerCase();
  if (BRANCH_META.cloud.match.some((k) => hay.includes(k))) return 'cloud';
  if (BRANCH_META.backend.match.some((k) => hay.includes(k))) return 'backend';
  return 'frontend';
}

const LANG_COLORS: Record<string, string> = {
  Python: '#059669',
  JavaScript: '#d97706',
  TypeScript: '#2563eb',
  HTML: '#ea580c',
  C: '#57534e',
  Java: '#b45309',
  Batchfile: '#44403c',
  AutoHotkey: '#0f766e',
};

const Skills: React.FC = () => {
  const { data, githubProfile } = useContext(DataContext);
  const { skills, projects, experiences, blogPosts } = data;
  const { play, unlock } = useSound();

  const grouped = useMemo(() => {
    const map: Record<SkillBranch, Skill[]> = { frontend: [], backend: [], cloud: [] };
    skills.forEach((s) => {
      map[classifySkill(s)].push(s);
    });
    return map;
  }, [skills]);

  const [selectedId, setSelectedId] = useState<string>(skills[0]?.id || '');

  const selectedSkill = useMemo(
    () => skills.find((s) => s.id === selectedId) || skills[0] || null,
    [skills, selectedId]
  );

  const proof = useMemo(() => {
    if (!selectedSkill) return { matchedProjects: [], matchedRoles: [], matchedPosts: [] };
    const tokens = selectedSkill.name
      .toLowerCase()
      .split(/[&/,\s]+/)
      .map((t) => t.replace(/\.js$/, '').trim())
      .filter((t) => t.length >= 2 && t !== 'and');

    const hasTerm = (text: string) => {
      const hay = text.toLowerCase();
      return tokens.some((tok) => hay.includes(tok));
    };

    const matchedProjects = projects.filter(
      (p) =>
        p.tags.some((t) => hasTerm(t)) ||
        hasTerm(p.title) ||
        hasTerm(p.description) ||
        (p.language ? hasTerm(p.language) : false)
    );

    const matchedRoles = experiences.filter(
      (e) => hasTerm(e.description) || e.tasks.some((t) => hasTerm(t))
    );

    const matchedPosts = blogPosts.filter(
      (b) => b.tags.some((t) => hasTerm(t)) || hasTerm(b.title) || hasTerm(b.summary)
    );

    return { matchedProjects, matchedRoles, matchedPosts };
  }, [selectedSkill, projects, experiences, blogPosts]);

  const handleSelect = (skillId: string) => {
    setSelectedId(skillId);
    play('click');
    unlock('skill');
  };

  if (!selectedSkill) return null;

  const branchOrder: SkillBranch[] = ['frontend', 'backend', 'cloud'];
  const maxRepoCount = Math.max(1, ...githubProfile.languages.map((l) => l.repos));

  return (
    <Section id="skills" title="Skills & GitHub Mastery" icon={<SparklesIcon />}>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Live GitHub Language Breakdown Strip */}
        <div className="bg-cream-100 border border-cream-200 rounded-lg p-4 sm:p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-cream-200">
            <div className="flex items-center gap-2 text-stone-800 min-w-0">
              <GitHubIcon className="w-5 h-5 text-amber-600 shrink-0" />
              <h3 className="text-sm font-bold break-words">
                Live GitHub Footprint · @{githubProfile.login}
              </h3>
            </div>
            <p className="font-xray-mono text-xs text-stone-600 leading-relaxed">
              {githubProfile.originalRepos} original repos · {githubProfile.liveApps} live apps · {githubProfile.totalStars} stars · {githubProfile.followers} followers
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3">
            {githubProfile.languages.slice(0, 4).map((lang) => {
              const pct = Math.max(10, Math.round((lang.repos / maxRepoCount) * 100));
              const barColor = LANG_COLORS[lang.name] || '#d97706';
              return (
                <div key={lang.name}>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-stone-800">{lang.name}</span>
                    <span className="inline-flex items-center gap-1.5 font-xray-mono text-[11px] text-stone-600 tabular-nums">
                      <span>{lang.repos} repos</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-700">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        {lang.stars}
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-cream-200 border border-stone-900/20 overflow-hidden">
                    <div
                      className="h-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          data-xray-component="Skills"
          data-xray-file="components/Skills.tsx"
          data-xray-note="Interactive Skill-to-Proof tree dynamically cross-referencing GitHub mastery nodes against live projects, roles, and articles."
          className="grid lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left: 3 Connected Skill Branches */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6 min-w-0">
            {branchOrder.map((branchKey, bIdx) => {
              const meta = BRANCH_META[branchKey];
              const nodes = grouped[branchKey];
              if (nodes.length === 0) return null;

              return (
                <div
                  key={branchKey}
                  className="relative bg-cream-100 border border-cream-200 rounded-lg p-4 sm:p-5 min-w-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-4 pb-3 border-b border-cream-200">
                    <div className="flex items-center gap-2.5 text-stone-800 min-w-0">
                      <span className="text-amber-600 shrink-0">{meta.icon}</span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold leading-tight">{meta.label}</h3>
                        <p className="text-xs text-stone-500">{meta.subtitle}</p>
                      </div>
                    </div>
                    <span className="font-xray-mono text-[11px] text-stone-500 shrink-0">
                      0{bIdx + 1} · {nodes.length} nodes
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 sm:gap-2.5">
                    {nodes.map((skill) => {
                      const isSelected = skill.id === selectedSkill.id;
                      return (
                        <button
                          data-lab-control="true"
                          data-xray-control="true"
                          key={skill.id}
                          type="button"
                          onClick={() => handleSelect(skill.id)}
                          className={`relative px-3.5 sm:px-4 py-2 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold border transition-all duration-150 active:scale-[0.98] whitespace-nowrap ${
                            isSelected
                              ? 'bg-amber-500 text-stone-950 border-stone-900'
                              : 'bg-cream-50 text-stone-700 border-cream-300 hover:border-amber-500 hover:text-stone-900'
                          }`}
                          style={isSelected ? { boxShadow: '3px 3px 0px #1F1B2E' } : undefined}
                          aria-pressed={isSelected}
                        >
                          {skill.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Live Proof Inspector Card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 min-w-0">
            <div className="bg-cream-100 border border-cream-200 rounded-lg p-5 sm:p-6 space-y-5 min-w-0">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-xray-mono text-[11px] text-amber-600">
                    Selected Node · {BRANCH_META[classifySkill(selectedSkill)].label}
                  </span>
                  <span className="font-xray-mono text-[11px] text-stone-500">
                    {proof.matchedProjects.length + proof.matchedRoles.length + proof.matchedPosts.length} links
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-stone-800">{selectedSkill.name}</h3>
                <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                  {selectedSkill.description}
                </p>
              </div>

              {selectedSkill.details && selectedSkill.details.length > 0 && (
                <div className="border-t border-cream-200 pt-4">
                  <h4 className="font-xray-mono text-[11px] text-stone-500 mb-2.5">
                    Real-World Proof
                  </h4>
                  <ul className="space-y-2">
                    {selectedSkill.details.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-stone-700">
                        <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border-t border-cream-200 pt-4 space-y-3">
                <h4 className="font-xray-mono text-[11px] text-stone-500">
                  Where I Shipped {selectedSkill.name}
                </h4>

                {proof.matchedProjects.length === 0 &&
                proof.matchedRoles.length === 0 &&
                proof.matchedPosts.length === 0 ? (
                  <a
                    href={githubProfile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3 py-2 bg-cream-50 border border-cream-300 rounded-md text-xs font-medium text-stone-800 hover:border-amber-500 transition-colors"
                  >
                    <span className="truncate">Explore repos on GitHub (@{githubProfile.login})</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  </a>
                ) : (
                  <div className="space-y-2">
                    {proof.matchedProjects.slice(0, 4).map((p) => (
                      <Link
                        key={p.id}
                        to={p.caseStudy ? `/projects/${p.slug}` : '/#projects'}
                        className="flex items-center justify-between gap-2 px-3 py-2 bg-cream-50 border border-cream-300 rounded-md text-xs font-medium text-stone-800 hover:border-amber-500 transition-colors"
                      >
                        <span className="truncate">Project: {p.title}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      </Link>
                    ))}

                    {proof.matchedRoles.slice(0, 2).map((e) => (
                      <Link
                        key={e.id}
                        to="/#experience"
                        className="flex items-center justify-between gap-2 px-3 py-2 bg-cream-50 border border-cream-300 rounded-md text-xs font-medium text-stone-800 hover:border-amber-500 transition-colors"
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <Briefcase className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                          <span className="truncate">
                            {e.role} @ {e.company}
                          </span>
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      </Link>
                    ))}

                    {proof.matchedPosts.slice(0, 3).map((b) => (
                      <Link
                        key={b.id}
                        to={`/blog/${b.slug}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 bg-cream-50 border border-cream-300 rounded-md text-xs font-medium text-stone-800 hover:border-amber-500 transition-colors"
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <BookOpen className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                          <span className="truncate">{b.title}</span>
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </Section>
  );
};

export default Skills;