import React, { useState, useEffect, useRef, useMemo, useContext } from 'react';
import {
  Search,
  Terminal as TerminalIcon,
  Scan,
  Orbit,
  Palette,
  ArrowUpRight,
  Copy,
  Mail,
  BookOpen,
  Briefcase,
  X,
  CornerDownLeft,
} from 'lucide-react';
import { DataContext } from '../../contexts/DataContext';
import { useXRay } from '../../contexts/XRayContext';
import { DESIGN_ERAS, DesignEra, useEra } from '../../contexts/EraContext';
import { useLab } from '../../contexts/LabContext';

interface PaletteAction {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  shortcut?: string;
  icon: React.ReactNode;
  run: () => void;
}

interface TermLine {
  id: number;
  kind: 'input' | 'output' | 'accent' | 'error';
  text: string;
}

const KNOWN_COMMANDS = [
  'help',
  'whoami',
  'ls',
  'ls projects',
  'ls skills',
  'ls experience',
  'ls blog',
  'cat story',
  'open ',
  'xray full',
  'xray lens',
  'xray off',
  'era pixel',
  'era brutalist',
  'era swiss',
  'era blueprint',
  'gravity on',
  'gravity zero',
  'gravity invert',
  'gravity off',
  'contact',
  'copy email',
  'sudo hire nibir',
  'date',
  'clear',
  'exit',
];

const INITIAL_TERM_LINES: TermLine[] = [
  {
    id: 1,
    kind: 'accent',
    text: 'nibir.dev interactive shell — type "help" for commands, Tab to autocomplete.',
  },
];

function scrollToSection(id: string) {
  if (window.location.hash.startsWith('#/')) {
    window.location.hash = '';
    window.setTimeout(() => {
      document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
    return;
  }
  document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
}

const CommandTerminal: React.FC = () => {
  const { data } = useContext(DataContext);
  const { enabled: xrayEnabled, enable: enableXRay, disable: disableXRay } = useXRay();
  const { era, setEra } = useEra();
  const {
    paletteOpen,
    paletteTab,
    closePalette,
    setPaletteTab,
    startGravity,
    stopGravity,
    triggerShake,
    gravityActive,
  } = useLab();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);

  // Terminal state
  const [termLines, setTermLines] = useState<TermLine[]>(INITIAL_TERM_LINES);
  const [termInput, setTermInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const termInputRef = useRef<HTMLInputElement>(null);
  const termEndRef = useRef<HTMLDivElement>(null);
  const nextLineId = useRef(2);

  const pushLines = (lines: Omit<TermLine, 'id'>[]) => {
    setTermLines((prev) => [
      ...prev,
      ...lines.map((l) => ({ ...l, id: nextLineId.current++ })),
    ]);
  };

  // Focus appropriate input whenever modal opens or tab changes
  useEffect(() => {
    if (!paletteOpen) return;
    setQuery('');
    setSelectedIndex(0);
    const timer = window.setTimeout(() => {
      if (paletteTab === 'palette') {
        searchInputRef.current?.focus();
      } else {
        termInputRef.current?.focus();
      }
    }, 30);
    return () => window.clearTimeout(timer);
  }, [paletteOpen, paletteTab]);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [termLines, paletteTab]);

  const copyEmail = async (): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(data.content.contact.email);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 1800);
      return true;
    } catch {
      return false;
    }
  };

  // Build dynamic Palette actions straight from live portfolio data
  const allActions = useMemo<PaletteAction[]>(() => {
    const actions: PaletteAction[] = [
      {
        id: 'xray-full',
        group: 'Interactive Modes',
        label: xrayEnabled ? 'Switch to Design View' : 'Enable X-Ray Blueprint Mode',
        subtitle: 'Inspect grid, frames, box model, and CSS',
        shortcut: 'X',
        icon: <Scan className="w-4 h-4 text-amber-400" />,
        run: () => {
          if (xrayEnabled) disableXRay();
          else enableXRay('full');
          closePalette();
        },
      },
      {
        id: 'xray-lens',
        group: 'Interactive Modes',
        label: 'Activate X-Ray Lens Loupe',
        subtitle: 'Circular blueprint viewer over the live page',
        icon: <Scan className="w-4 h-4 text-blue-400" />,
        run: () => {
          enableXRay('lens');
          closePalette();
        },
      },
      {
        id: 'gravity-on',
        group: 'Interactive Modes',
        label: gravityActive ? 'Restore Gravity Layout' : 'Drop Page (Zero-Gravity Physics)',
        subtitle: 'Drag and toss cards, pills, and headings',
        shortcut: 'G',
        icon: <Orbit className="w-4 h-4 text-emerald-400" />,
        run: () => {
          if (gravityActive) stopGravity();
          else startGravity('normal');
          closePalette();
        },
      },
      {
        id: 'gravity-zero',
        group: 'Interactive Modes',
        label: 'Launch Weightless Zero-G Drift',
        subtitle: 'Float elements gently in zero gravity',
        icon: <Orbit className="w-4 h-4 text-sky-400" />,
        run: () => {
          startGravity('zero');
          closePalette();
        },
      },
      {
        id: 'open-terminal',
        group: 'Interactive Modes',
        label: 'Open Interactive Dev Terminal',
        subtitle: 'Run commands like ls projects, sudo hire nibir',
        shortcut: '`',
        icon: <TerminalIcon className="w-4 h-4 text-emerald-300" />,
        run: () => {
          setPaletteTab('terminal');
        },
      },
      ...DESIGN_ERAS.map((item) => ({
        id: `era-${item.id}`,
        group: 'Design Eras',
        label: `Era: ${item.label}${era === item.id ? ' (active)' : ''}`,
        subtitle: item.shortDesc,
        icon: <Palette className="w-4 h-4" style={{ color: item.swatchAccent }} />,
        run: () => {
          setEra(item.id);
          closePalette();
        },
      })),
      {
        id: 'nav-about',
        group: 'Navigate',
        label: 'About Me',
        icon: <ArrowUpRight className="w-4 h-4 text-stone-400" />,
        run: () => {
          closePalette();
          scrollToSection('#about');
        },
      },
      {
        id: 'nav-projects',
        group: 'Navigate',
        label: 'Projects',
        icon: <ArrowUpRight className="w-4 h-4 text-stone-400" />,
        run: () => {
          closePalette();
          scrollToSection('#projects');
        },
      },
      {
        id: 'nav-experience',
        group: 'Navigate',
        label: 'Work Experience',
        icon: <Briefcase className="w-4 h-4 text-stone-400" />,
        run: () => {
          closePalette();
          scrollToSection('#experience');
        },
      },
      {
        id: 'nav-skills',
        group: 'Navigate',
        label: 'Skills',
        icon: <ArrowUpRight className="w-4 h-4 text-stone-400" />,
        run: () => {
          closePalette();
          scrollToSection('#skills');
        },
      },
      {
        id: 'nav-blog',
        group: 'Navigate',
        label: 'Blog',
        icon: <BookOpen className="w-4 h-4 text-stone-400" />,
        run: () => {
          closePalette();
          scrollToSection('#blog');
        },
      },
      {
        id: 'nav-contact',
        group: 'Navigate',
        label: 'Contact',
        icon: <Mail className="w-4 h-4 text-stone-400" />,
        run: () => {
          closePalette();
          scrollToSection('#contact');
        },
      },
      {
        id: 'copy-email',
        group: 'Quick Actions',
        label: copiedNotice ? 'Copied Email!' : `Copy Email (${data.content.contact.email})`,
        icon: <Copy className="w-4 h-4 text-amber-400" />,
        run: async () => {
          await copyEmail();
        },
      },
      ...data.projects.map((p) => ({
        id: `proj-${p.id}`,
        group: 'Projects',
        label: p.title,
        subtitle: p.tags.join(' · '),
        icon: <ArrowUpRight className="w-4 h-4 text-amber-400" />,
        run: () => {
          closePalette();
          if (p.caseStudy) {
            window.location.hash = `#/projects/${p.slug}`;
          } else {
            scrollToSection('#projects');
          }
        },
      })),
      ...data.blogPosts.map((post) => ({
        id: `blog-${post.id}`,
        group: 'Articles',
        label: post.title,
        subtitle: post.publishedDate,
        icon: <BookOpen className="w-4 h-4 text-blue-300" />,
        run: () => {
          closePalette();
          window.location.hash = `#/blog/${post.slug}`;
        },
      })),
    ];

    return actions;
  }, [data, xrayEnabled, era, gravityActive, copiedNotice, enableXRay, disableXRay, setEra, startGravity, stopGravity, closePalette, setPaletteTab]);

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allActions;
    return allActions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        (a.subtitle && a.subtitle.toLowerCase().includes(q))
    );
  }, [allActions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Execute real dev terminal command
  const runCommand = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    pushLines([{ kind: 'input', text: `visitor@nibir.dev:~$ ${trimmed}` }]);
    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 39)]);
    setHistoryIdx(-1);
    setTermInput('');

    const lower = trimmed.toLowerCase();
    const parts = lower.split(/\s+/);
    const cmd = parts[0];
    const arg = parts.slice(1).join(' ');

    if (cmd === 'clear') {
      setTermLines([]);
      return;
    }

    if (cmd === 'exit' || cmd === 'quit') {
      closePalette();
      return;
    }

    if (cmd === 'help') {
      pushLines([
        { kind: 'accent', text: 'Available commands:' },
        { kind: 'output', text: '  whoami              — About Nibir' },
        { kind: 'output', text: '  ls [projects|skills|experience|blog]' },
        { kind: 'output', text: '  cat story           — Personal story' },
        { kind: 'output', text: '  open <name|section> — Open project, article, or section' },
        { kind: 'output', text: '  xray [full|lens|off]' },
        { kind: 'output', text: '  era <pixel|brutalist|swiss|blueprint>' },
        { kind: 'output', text: '  gravity [on|zero|invert|shake|off]' },
        { kind: 'output', text: '  contact | copy email | date | clear | exit' },
        { kind: 'output', text: '  sudo hire nibir     — ???' },
      ]);
      return;
    }

    if (cmd === 'whoami') {
      pushLines([
        { kind: 'accent', text: `${data.content.hero.name} — ${data.content.hero.title}` },
        { kind: 'output', text: data.content.hero.subtitle },
      ]);
      return;
    }

    if (cmd === 'date') {
      pushLines([{ kind: 'output', text: new Date().toString() }]);
      return;
    }

    if (cmd === 'cat' && arg === 'story') {
      pushLines([{ kind: 'output', text: data.content.about.story }]);
      return;
    }

    if (cmd === 'ls') {
      if (!arg) {
        pushLines([
          { kind: 'output', text: 'projects/   skills/   experience/   blog/   story.txt   contact.json' },
        ]);
        return;
      }
      if (arg === 'projects') {
        pushLines(
          data.projects.map((p, i) => ({
            kind: 'output' as const,
            text: `  0${i + 1}  ${p.slug.padEnd(28, ' ')} [${p.tags.slice(0, 3).join(', ')}]`,
          }))
        );
        return;
      }
      if (arg === 'skills') {
        pushLines([{ kind: 'output', text: data.skills.map((s) => s.name).join('  ·  ') }]);
        return;
      }
      if (arg === 'experience') {
        pushLines(
          data.experiences.map((e) => ({
            kind: 'output' as const,
            text: `  ${e.period.padEnd(16, ' ')} ${e.role} @ ${e.company}`,
          }))
        );
        return;
      }
      if (arg === 'blog') {
        pushLines(
          data.blogPosts.map((b) => ({
            kind: 'output' as const,
            text: `  ${b.publishedDate.padEnd(20, ' ')} ${b.title}`,
          }))
        );
        return;
      }
      pushLines([{ kind: 'error', text: `ls: cannot access '${arg}': try projects, skills, experience, or blog.` }]);
      return;
    }

    if (cmd === 'xray') {
      if (!arg || arg === 'full' || arg === 'on') {
        enableXRay('full');
        pushLines([{ kind: 'accent', text: 'X-Ray Blueprint Mode enabled.' }]);
        return;
      }
      if (arg === 'lens') {
        enableXRay('lens');
        pushLines([{ kind: 'accent', text: 'X-Ray Lens Loupe enabled. Move cursor across the page.' }]);
        closePalette();
        return;
      }
      if (arg === 'off') {
        disableXRay();
        pushLines([{ kind: 'output', text: 'X-Ray Mode disabled.' }]);
        return;
      }
      pushLines([{ kind: 'error', text: `Usage: xray [full | lens | off]` }]);
      return;
    }

    if (cmd === 'era' || cmd === 'theme') {
      const valid: DesignEra[] = ['pixel', 'brutalist', 'swiss', 'blueprint'];
      if (valid.includes(arg as DesignEra)) {
        setEra(arg as DesignEra);
        pushLines([{ kind: 'accent', text: `Design era switched to "${arg}".` }]);
        return;
      }
      pushLines([{ kind: 'error', text: `Usage: era <${valid.join(' | ')}>` }]);
      return;
    }

    if (cmd === 'gravity') {
      if (!arg || arg === 'on' || arg === 'normal') {
        startGravity('normal');
        pushLines([{ kind: 'accent', text: 'Gravity released. Drag and throw elements on the page.' }]);
        return;
      }
      if (arg === 'zero') {
        startGravity('zero');
        pushLines([{ kind: 'accent', text: 'Zero-G drift activated.' }]);
        return;
      }
      if (arg === 'invert') {
        startGravity('invert');
        pushLines([{ kind: 'accent', text: 'Gravity inverted.' }]);
        return;
      }
      if (arg === 'shake') {
        if (!gravityActive) startGravity('normal');
        window.setTimeout(triggerShake, 120);
        pushLines([{ kind: 'accent', text: 'Impulse applied.' }]);
        return;
      }
      if (arg === 'off' || arg === 'restore') {
        stopGravity();
        pushLines([{ kind: 'output', text: 'Layout restored.' }]);
        return;
      }
      pushLines([{ kind: 'error', text: 'Usage: gravity [on | zero | invert | shake | off]' }]);
      return;
    }

    if (cmd === 'contact') {
      const c = data.content.contact;
      pushLines([
        { kind: 'output', text: `  email:    ${c.email}` },
        { kind: 'output', text: `  github:   ${c.github}` },
        { kind: 'output', text: `  linkedin: ${c.linkedin}` },
      ]);
      return;
    }

    if (lower === 'copy email') {
      const ok = await copyEmail();
      pushLines([
        ok
          ? { kind: 'accent', text: `Copied ${data.content.contact.email} to clipboard.` }
          : { kind: 'output', text: `Email: ${data.content.contact.email}` },
      ]);
      return;
    }

    if (cmd === 'open') {
      const sectionNames = ['about', 'projects', 'experience', 'skills', 'testimonials', 'blog', 'contact'];
      if (sectionNames.includes(arg)) {
        closePalette();
        scrollToSection(`#${arg}`);
        return;
      }
      const proj = data.projects.find(
        (p) => p.slug.includes(arg) || p.title.toLowerCase().includes(arg)
      );
      if (proj && arg) {
        closePalette();
        window.location.hash = proj.caseStudy ? `#/projects/${proj.slug}` : '#projects';
        return;
      }
      const post = data.blogPosts.find(
        (b) => b.slug.includes(arg) || b.title.toLowerCase().includes(arg)
      );
      if (post && arg) {
        closePalette();
        window.location.hash = `#/blog/${post.slug}`;
        return;
      }
      pushLines([{ kind: 'error', text: `open: "${arg || '(empty)'}" not found. Try: open projects, open e-commerce` }]);
      return;
    }

    if (lower === 'sudo hire nibir' || lower === 'hire') {
      pushLines([
        { kind: 'accent', text: '[sudo] password not required — great taste detected.' },
        { kind: 'output', text: `Opening contact section — or email ${data.content.contact.email} directly.` },
      ]);
      window.setTimeout(() => {
        closePalette();
        scrollToSection('#contact');
      }, 900);
      return;
    }

    pushLines([
      { kind: 'error', text: `command not found: ${cmd}. Type "help" to see available commands.` },
    ]);
  };

  const handlePaletteKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(filteredActions.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filteredActions[selectedIndex]) {
      e.preventDefault();
      filteredActions[selectedIndex].run();
    }
  };

  const handleTermKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(termInput);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const next = Math.min(cmdHistory.length - 1, historyIdx + 1);
      setHistoryIdx(next);
      setTermInput(cmdHistory[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setTermInput('');
        return;
      }
      const next = historyIdx - 1;
      setHistoryIdx(next);
      setTermInput(cmdHistory[next]);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const lower = termInput.toLowerCase();
      if (!lower) return;
      const match = KNOWN_COMMANDS.find((c) => c.startsWith(lower) && c !== lower);
      if (match) setTermInput(match);
    }
  };

  if (!paletteOpen) return null;

  // Group filtered palette items preserving order
  const groups = filteredActions.reduce<{ name: string; items: { action: PaletteAction; flatIndex: number }[] }[]>(
    (acc, action, flatIndex) => {
      let g = acc.find((item) => item.name === action.group);
      if (!g) {
        g = { name: action.group, items: [] };
        acc.push(g);
      }
      g.items.push({ action, flatIndex });
      return acc;
    },
    []
  );

  return (
    <div
      data-lab-ui="true"
      data-xray-ui="true"
      className="fixed inset-0 z-[90] flex items-start justify-center pt-[10vh] sm:pt-[14vh] px-4 bg-stone-950/65 backdrop-blur-sm"
      onClick={closePalette}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette and Developer Terminal"
    >
      <div
        className="w-full max-w-xl rounded-xl bg-stone-950 border border-stone-700 text-stone-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Tab Switcher */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-stone-800 bg-stone-900/70">
          <div className="flex items-center gap-1">
            <button
              data-lab-control="true"
              data-xray-control="true"
              onClick={() => setPaletteTab('palette')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                paletteTab === 'palette'
                  ? 'bg-stone-800 text-white border border-stone-600'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Command Palette</span>
            </button>
            <button
              data-lab-control="true"
              data-xray-control="true"
              onClick={() => setPaletteTab('terminal')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                paletteTab === 'terminal'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/50'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <TerminalIcon className="w-3.5 h-3.5" />
              <span>Dev Shell</span>
            </button>
          </div>
          <button
            data-lab-control="true"
            data-xray-control="true"
            onClick={closePalette}
            className="p-1.5 text-stone-400 hover:text-white rounded-md transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PALETTE VIEW */}
        {paletteTab === 'palette' ? (
          <div>
            <div className="flex items-center gap-3 px-4 py-3 border-b border-stone-800">
              <Search className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handlePaletteKeyDown}
                placeholder="Type a command, project, or design era..."
                className="w-full bg-transparent text-sm text-stone-100 placeholder-stone-500 focus:outline-none"
              />
              <kbd className="hidden sm:inline-block font-xray-mono text-[10px] px-1.5 py-0.5 rounded bg-stone-800 border border-stone-700 text-stone-400">
                ESC
              </kbd>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-2 custom-scrollbar">
              {groups.length === 0 ? (
                <div className="py-10 text-center text-sm text-stone-500">
                  No matching commands for “{query}”.
                </div>
              ) : (
                groups.map((group) => (
                  <div key={group.name} className="mb-2 last:mb-0">
                    <div className="px-2.5 py-1.5 text-[11px] font-medium text-stone-500">
                      {group.name}
                    </div>
                    {group.items.map(({ action, flatIndex }) => {
                      const active = flatIndex === selectedIndex;
                      return (
                        <button
                          data-lab-control="true"
                          data-xray-control="true"
                          key={action.id}
                          onMouseEnter={() => setSelectedIndex(flatIndex)}
                          onClick={action.run}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                            active ? 'bg-stone-800/90 text-white' : 'text-stone-300 hover:bg-stone-800/50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="shrink-0">{action.icon}</span>
                            <div className="min-w-0">
                              <div className="text-sm font-medium truncate">{action.label}</div>
                              {action.subtitle && (
                                <div className="text-xs text-stone-500 truncate">{action.subtitle}</div>
                              )}
                            </div>
                          </div>
                          {action.shortcut ? (
                            <kbd className="font-xray-mono text-[10px] px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-stone-400 shrink-0">
                              {action.shortcut}
                            </kbd>
                          ) : active ? (
                            <CornerDownLeft className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          /* TERMINAL VIEW */
          <div className="font-xray-mono text-xs bg-[#070E0A]">
            <div className="h-[310px] overflow-y-auto p-4 space-y-1.5 custom-scrollbar">
              {termLines.map((line) => (
                <div
                  key={line.id}
                  className={
                    line.kind === 'input'
                      ? 'text-emerald-300 font-medium pt-1'
                      : line.kind === 'accent'
                        ? 'text-amber-300'
                        : line.kind === 'error'
                          ? 'text-rose-400'
                          : 'text-stone-200 whitespace-pre-wrap leading-relaxed'
                  }
                >
                  {line.text}
                </div>
              ))}
              <div ref={termEndRef} />
            </div>

            {/* Quick clickable starter commands */}
            <div className="flex flex-wrap gap-1.5 px-4 py-2 border-t border-emerald-900/50 bg-[#050A07]">
              {['ls projects', 'era pixel', 'era swiss', 'gravity zero', 'xray lens', 'sudo hire nibir'].map((cmd) => (
                <button
                  data-lab-control="true"
                  data-xray-control="true"
                  key={cmd}
                  onClick={() => runCommand(cmd)}
                  className="text-[10px] px-2 py-1 rounded bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-800/60 text-emerald-300 transition-colors whitespace-nowrap"
                >
                  {cmd}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(termInput);
              }}
              className="flex items-center gap-2 px-4 py-3 border-t border-emerald-900/60 bg-[#040805]"
            >
              <span className="text-emerald-400 shrink-0">~$</span>
              <input
                ref={termInputRef}
                type="text"
                value={termInput}
                onChange={(e) => setTermInput(e.target.value)}
                onKeyDown={handleTermKeyDown}
                placeholder="Type a command (try: help)"
                className="w-full bg-transparent text-emerald-200 placeholder-emerald-800 focus:outline-none"
                autoComplete="off"
                spellCheck={false}
              />
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommandTerminal;
