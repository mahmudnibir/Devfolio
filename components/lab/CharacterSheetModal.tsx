import React, { useContext, useMemo, useEffect } from 'react';
import { X, Printer, Mail, ExternalLink, Shield, Sword, Cloud, Sparkles } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '../IconComponents';
import { DataContext } from '../../contexts/DataContext';
import { useLab } from '../../contexts/LabContext';
import { useSound } from '../../contexts/SoundContext';

const CharacterSheetModal: React.FC = () => {
  const { characterSheetOpen, closeCharacterSheet } = useLab();
  const { data } = useContext(DataContext);
  const { play, unlock } = useSound();

  // Derive real RPG attributes dynamically from portfolio records
  const stats = useMemo(() => {
    const allTags = [
      ...data.projects.flatMap((p) => p.tags),
      ...data.blogPosts.flatMap((b) => b.tags),
      ...data.skills.map((s) => s.name),
    ].map((t) => t.toLowerCase());

    const countMatches = (keywords: string[]) =>
      allTags.filter((tag) => keywords.some((kw) => tag.includes(kw))).length;

    const frontendScore = Math.min(98, 52 + countMatches(['react', 'next', 'type', 'tail', 'css', 'html', 'js', 'javascript', 'front']) * 7);
    const backendScore = Math.min(96, 48 + countMatches(['node', 'express', 'api', 'mongo', 'sql', 'python', 'stripe', 'socket']) * 8);
    const cloudScore = Math.min(94, 44 + countMatches(['aws', 'cloud', 'docker', 'git', 'serverless', 'deploy', 'ci']) * 10);
    const shippingScore = Math.min(99, 55 + data.projects.length * 8 + data.experiences.length * 6);

    const level = Math.max(1, data.experiences.length * 3 + data.projects.length * 2 + data.blogPosts.length);

    return {
      level,
      xpPercent: Math.min(100, ((data.projects.length * 17 + data.skills.length * 7) % 100) || 72),
      bars: [
        { label: 'Frontend Craft', value: frontendScore, icon: Sparkles },
        { label: 'Backend Systems', value: backendScore, icon: Sword },
        { label: 'Cloud & Tooling', value: cloudScore, icon: Cloud },
        { label: 'Product Delivery', value: shippingScore, icon: Shield },
      ],
    };
  }, [data]);

  useEffect(() => {
    if (!characterSheetOpen) return;
    unlock('sheet');
  }, [characterSheetOpen, unlock]);

  if (!characterSheetOpen) return null;

  const { hero, about, contact } = data.content;

  return (
    <div
      data-lab-ui="true"
      data-xray-ui="true"
      className="fixed inset-0 z-[82] flex items-center justify-center p-3 sm:p-6 bg-stone-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Character Sheet Résumé"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          play('click');
          closeCharacterSheet();
        }
      }}
    >
      <div
        id="character-sheet-print"
        data-lab-popover="true"
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl bg-[#faf4e6] text-[#1f1b2e] border-2 border-[#1f1b2e] p-5 sm:p-8 custom-scrollbar"
        style={{ boxShadow: '6px 6px 0px #1f1b2e' }}
      >
        {/* Top Action Bar (Hidden when printing) */}
        <div className="no-print flex items-center justify-between gap-3 pb-4 mb-6 border-b-2 border-[#1f1b2e]/15">
          <div className="font-xray-mono text-xs font-semibold uppercase tracking-wider text-amber-800">
            Character Sheet · Live Résumé
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-lab-control="true"
              data-xray-control="true"
              onClick={() => {
                play('switch');
                window.print();
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border-2 border-[#1f1b2e] bg-amber-400 hover:bg-amber-300 text-[#1f1b2e] text-xs font-semibold transition-colors active:scale-[0.98] whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              data-lab-control="true"
              data-xray-control="true"
              onClick={() => {
                play('click');
                closeCharacterSheet();
              }}
              aria-label="Close Character Sheet"
              className="w-9 h-9 inline-flex items-center justify-center rounded-md border-2 border-[#1f1b2e] bg-white hover:bg-stone-100 text-[#1f1b2e] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Character Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 border-b-2 border-[#1f1b2e]">
          <img
            src={about.profileImageUrl}
            alt={hero.name}
            className="w-20 h-20 object-cover border-2 border-[#1f1b2e] shrink-0"
            style={{ boxShadow: '4px 4px 0px #d97706' }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1f1b2e]">
                {hero.name}
              </h2>
              <span className="font-xray-mono text-xs font-bold px-2.5 py-0.5 bg-[#1f1b2e] text-amber-300 whitespace-nowrap">
                LVL {stats.level}
              </span>
            </div>
            <p className="text-sm font-semibold text-emerald-800 mt-1">{hero.title}</p>
            <p className="text-xs text-stone-700 leading-relaxed mt-1.5 max-w-2xl">
              {hero.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-stone-700">
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-amber-700 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{contact.email}</span>
                </a>
              )}
              {contact.github && (
                <a
                  href={contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-amber-700 transition-colors"
                >
                  <GitHubIcon className="w-3.5 h-3.5" />
                  <span>GitHub</span>
                </a>
              )}
              {contact.linkedin && (
                <a
                  href={contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-amber-700 transition-colors"
                >
                  <LinkedInIcon className="w-3.5 h-3.5" />
                  <span>LinkedIn</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Attribute Bars + Equipped Skills */}
        <div className="grid md:grid-cols-2 gap-6 py-6 border-b-2 border-[#1f1b2e]/15">
          <div>
            <h3 className="font-xray-mono text-xs font-bold uppercase tracking-wider text-[#1f1b2e] mb-3">
              Core Attributes
            </h3>
            <div className="space-y-3">
              {stats.bars.map((bar) => {
                const Icon = bar.icon;
                return (
                  <div key={bar.label}>
                    <div className="flex items-center justify-between text-xs font-semibold mb-1">
                      <span className="inline-flex items-center gap-1.5 text-stone-800">
                        <Icon className="w-3.5 h-3.5 text-amber-700" />
                        <span>{bar.label}</span>
                      </span>
                      <span className="font-xray-mono tabular-nums text-stone-700">
                        {bar.value}/100
                      </span>
                    </div>
                    <div className="w-full h-3 bg-stone-200 border border-[#1f1b2e]">
                      <div
                        className="h-full bg-emerald-700"
                        style={{ width: `${bar.value}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-xray-mono text-xs font-bold uppercase tracking-wider text-[#1f1b2e] mb-3">
              Equipped Loadout ({data.skills.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {data.skills.map((skill) => (
                <span
                  key={skill.id}
                  className="px-2.5 py-1 text-xs font-medium bg-white border border-[#1f1b2e] text-[#1f1b2e] whitespace-nowrap"
                >
                  {skill.name}
                </span>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-[#1f1b2e]/15">
              <div className="font-xray-mono text-[10px] uppercase tracking-wider text-stone-600 mb-1">
                Origin Note
              </div>
              <p className="text-xs leading-relaxed text-stone-700">{about.story}</p>
            </div>
          </div>
        </div>

        {/* Quest Log (Experience) */}
        <div className="py-6 border-b-2 border-[#1f1b2e]/15">
          <h3 className="font-xray-mono text-xs font-bold uppercase tracking-wider text-[#1f1b2e] mb-4">
            Quest History (Experience)
          </h3>
          <div className="space-y-4">
            {data.experiences.map((exp) => (
              <div key={exp.id} className="bg-white border border-[#1f1b2e] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-sm font-bold text-[#1f1b2e]">
                    {exp.role} <span className="text-amber-800 font-semibold">@ {exp.company}</span>
                  </div>
                  <span className="font-xray-mono text-[11px] text-stone-600 whitespace-nowrap">
                    {exp.period}
                  </span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed mt-1.5">{exp.description}</p>
                {exp.tasks.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs text-stone-700 list-disc list-inside">
                    {exp.tasks.map((task, idx) => (
                      <li key={idx}>{task}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Featured Builds (Projects) */}
        <div className="pt-6">
          <h3 className="font-xray-mono text-xs font-bold uppercase tracking-wider text-[#1f1b2e] mb-4">
            Completed Builds (Selected Projects)
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {data.projects.map((proj) => (
              <div key={proj.id} className="bg-white border border-[#1f1b2e] p-3.5 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#1f1b2e]">{proj.title}</h4>
                  {proj.liveUrl && proj.liveUrl !== '#' && (
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="no-print text-amber-700 hover:text-amber-900 shrink-0"
                      aria-label={`Open ${proj.title}`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                <p className="text-xs text-stone-700 leading-relaxed mt-1 flex-1">
                  {proj.description}
                </p>
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {proj.tags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="font-xray-mono text-[10px] px-1.5 py-0.5 bg-[#f2ead8] border border-[#1f1b2e]/40 text-stone-800 whitespace-nowrap"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Print Footer */}
        <div className="mt-6 pt-4 border-t border-[#1f1b2e]/15 flex items-center justify-between font-xray-mono text-[10px] text-stone-600">
          <span>Generated live from portfolio records</span>
          <span>XP {stats.xpPercent}% to Level {stats.level + 1}</span>
        </div>
      </div>
    </div>
  );
};

export default CharacterSheetModal;
