import type { Project } from '../types';
import { slugify } from '../utils/slugify';

export interface GitHubLiveRepo {
  name: string;
  description: string;
  homepage: string;
  html_url: string;
  language: string;
  topics: string[];
  stargazers_count: number;
  pushed_at: string;
}

export const GITHUB_USERNAME = 'mahmudnibir';

export function formatRepoTitle(name: string): string {
  return name
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function getSafeHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function mapGitHubReposToProjects(repos: GitHubLiveRepo[]): Project[] {
  return repos.map((repo) => {
    const cleanLanguage = repo.language && repo.language.trim() ? repo.language.trim() : 'Web';
    const rawTags = [
      cleanLanguage,
      ...(Array.isArray(repo.topics) ? repo.topics.slice(0, 3) : []),
    ];
    const uniqueTags = Array.from(new Set(rawTags.map((t) => t.trim()).filter(Boolean)));
    const fallbackDesc = `Live ${cleanLanguage} project deployed at ${getSafeHostname(repo.homepage)}.`;

    return {
      id: `gh-${repo.name.toLowerCase()}`,
      slug: slugify(repo.name),
      title: formatRepoTitle(repo.name),
      description: repo.description?.trim() || fallbackDesc,
      tags: uniqueTags,
      imageUrl: '',
      liveUrl: repo.homepage,
      repoUrl: repo.html_url,
      displayType: 'live-demo',
      stars: repo.stargazers_count || 0,
      language: cleanLanguage,
      updatedAt: repo.pushed_at || '',
      isGitHub: true,
    };
  });
}

// Verified public non-fork repositories with live URLs for @mahmudnibir
export const INITIAL_GITHUB_REPOS: GitHubLiveRepo[] = [
  {
    name: 'Devfolio',
    description: 'portfolio',
    homepage: 'https://nibirsportfolio.vercel.app',
    html_url: 'https://github.com/mahmudnibir/Devfolio',
    language: 'TypeScript',
    topics: [],
    stargazers_count: 0,
    pushed_at: '2026-12-21T12:53:50Z',
  },
  {
    name: 'Probable-mark-predictor',
    description: 'Estimate your expected exam score, skipped questions, and success rate using negative marking and option-elimination probability rules.',
    homepage: 'https://probable-mark-predictor.vercel.app',
    html_url: 'https://github.com/mahmudnibir/Probable-mark-predictor',
    language: 'TypeScript',
    topics: [],
    stargazers_count: 0,
    pushed_at: '2026-12-13T19:27:13Z',
  },
  {
    name: 'Cognify',
    description: 'Chrome extension for total video control — precision speed dial, 8 real-time Web Audio voice modes, universal hover overlay on any site, auto ad-skip, timestamped bookmarks, and global keyboard shortcuts. Free & open-source.',
    homepage: 'https://mahmudnibir.github.io/Cognify/',
    html_url: 'https://github.com/mahmudnibir/Cognify',
    language: 'JavaScript',
    topics: ['chrome-extension', 'web-audio', 'productivity'],
    stargazers_count: 4,
    pushed_at: '2026-12-13T12:58:18Z',
  },
  {
    name: 'mahmudnibir',
    description: 'Interactive profile hub and README showcase for @mahmudnibir.',
    homepage: 'https://mahmudnibir.github.io/mahmudnibir/',
    html_url: 'https://github.com/mahmudnibir/mahmudnibir',
    language: 'Python',
    topics: ['readme'],
    stargazers_count: 15,
    pushed_at: '2026-12-21T03:29:21Z',
  },
  {
    name: 'Yahtzee',
    description: 'A polished browser-based Yahtzee game with solo play and a local computer opponent.',
    homepage: 'https://mahmudnibir.github.io/Yahtzee/',
    html_url: 'https://github.com/mahmudnibir/Yahtzee',
    language: 'JavaScript',
    topics: ['browser-game', 'dice-game', 'vanilla-javascript'],
    stargazers_count: 4,
    pushed_at: '2026-09-17T10:11:33Z',
  },
  {
    name: 'ImageDiet',
    description: 'A local-first browser tool for bulk image optimization. Resize, compress, convert, rename, and export up to 500 images as a ZIP without uploading your images to a server.',
    homepage: 'https://imgdiet.vercel.app/',
    html_url: 'https://github.com/mahmudnibir/ImageDiet',
    language: 'JavaScript',
    topics: ['image-optimizer', 'local-first', 'webp'],
    stargazers_count: 0,
    pushed_at: '2026-09-17T08:09:42Z',
  },
  {
    name: 'TimeDiff',
    description: 'TimeDiff is a minimalist date & time calculator for instant results, built for speed, privacy, and simplicity.',
    homepage: 'https://timediffcal.vercel.app/',
    html_url: 'https://github.com/mahmudnibir/TimeDiff',
    language: 'JavaScript',
    topics: ['date-calculator', 'time-calculator'],
    stargazers_count: 0,
    pushed_at: '2026-09-16T17:26:30Z',
  },
  {
    name: 'LaptopAudit',
    description: 'Utility for checking laptop specifications and hardware audit reports.',
    homepage: 'https://mahmudnibir.github.io/LaptopAudit/',
    html_url: 'https://github.com/mahmudnibir/LaptopAudit',
    language: 'Python',
    topics: [],
    stargazers_count: 1,
    pushed_at: '2026-09-16T16:05:09Z',
  },
  {
    name: 'F3LCON-ARMY-clan-website',
    description: 'A Community website for F3LCON ARMY clash of clans clan',
    homepage: 'https://f3lconarmy.vercel.app',
    html_url: 'https://github.com/mahmudnibir/F3LCON-ARMY-clan-website',
    language: 'TypeScript',
    topics: [],
    stargazers_count: 0,
    pushed_at: '2026-09-01T14:39:43Z',
  },
  {
    name: 'NotePro',
    description: 'A minimalist note-taking application designed for knowledge management workflows.',
    homepage: 'https://notedelta.vercel.app',
    html_url: 'https://github.com/mahmudnibir/NotePro',
    language: 'TypeScript',
    topics: ['note-taking', 'notes-app'],
    stargazers_count: 1,
    pushed_at: '2026-04-24T16:51:58Z',
  },
  {
    name: 'HeartArt',
    description: 'Creative interactive heart animation art experiment deployed on GitHub Pages.',
    homepage: 'https://mahmudnibir.github.io/HeartArt/',
    html_url: 'https://github.com/mahmudnibir/HeartArt',
    language: 'HTML',
    topics: [],
    stargazers_count: 1,
    pushed_at: '2026-03-25T20:33:09Z',
  },
  {
    name: 'My-Porfolio',
    description: 'Personal portfolio website showcasing projects, skills, and experience built with HTML, CSS, and JavaScript.',
    homepage: 'https://nibirmahmud.me/',
    html_url: 'https://github.com/mahmudnibir/My-Porfolio',
    language: 'HTML',
    topics: ['portfolio', 'html', 'css'],
    stargazers_count: 6,
    pushed_at: '2026-03-02T08:46:29Z',
  },
  {
    name: '2048',
    description: 'A modern and responsive web-based version of the classic 2048 puzzle. Built with HTML, CSS, and JavaScript, featuring smooth animations, intuitive controls, and a clean UI.',
    homepage: 'https://mahmudnibir.github.io/2048/',
    html_url: 'https://github.com/mahmudnibir/2048',
    language: 'HTML',
    topics: ['2048', 'web-game', 'javascript'],
    stargazers_count: 22,
    pushed_at: '2026-02-07T22:03:08Z',
  },
  {
    name: 'Education_Website',
    description: 'Responsive education platform showcase built with modern HTML and CSS.',
    homepage: 'https://mahmudnibir.github.io/Education_Website/',
    html_url: 'https://github.com/mahmudnibir/Education_Website',
    language: 'HTML',
    topics: [],
    stargazers_count: 0,
    pushed_at: '2026-01-14T08:08:04Z',
  },
  {
    name: 'Agri-Marks-Calculator',
    description: 'Quick web calculator for estimating agriculture admission test marks.',
    homepage: 'https://mahmudnibir.github.io/Agri-Marks-Calculator/',
    html_url: 'https://github.com/mahmudnibir/Agri-Marks-Calculator',
    language: 'HTML',
    topics: [],
    stargazers_count: 0,
    pushed_at: '2026-01-05T08:49:56Z',
  },
  {
    name: 'Exam-Mark-Predictor',
    description: 'Interactive web utility for projecting exam marks and score outcomes.',
    homepage: 'https://mahmudnibir.github.io/Exam-Mark-Predictor/',
    html_url: 'https://github.com/mahmudnibir/Exam-Mark-Predictor',
    language: 'HTML',
    topics: [],
    stargazers_count: 0,
    pushed_at: '2025-12-13T23:05:19Z',
  },
  {
    name: 'alchemiroll',
    description: 'A modern concept game',
    homepage: 'https://alchemiroll.vercel.app/',
    html_url: 'https://github.com/mahmudnibir/alchemiroll',
    language: 'TypeScript',
    topics: ['card-game', 'game-development'],
    stargazers_count: 2,
    pushed_at: '2025-09-27T20:19:15Z',
  },
  {
    name: 'SpoonAIRecipeMaker',
    description: 'A web app that turns your ingredients into personalized recipes. Customize meals by dietary preferences, cuisine type, or calorie goals.',
    homepage: 'https://spoonai.netlify.app/',
    html_url: 'https://github.com/mahmudnibir/SpoonAIRecipeMaker',
    language: 'TypeScript',
    topics: ['recipes', 'ai', 'webapplication'],
    stargazers_count: 1,
    pushed_at: '2025-09-08T20:12:46Z',
  },
  {
    name: 'prompt-hub',
    description: 'AI prompt Hub',
    homepage: 'https://promium-seven.vercel.app/',
    html_url: 'https://github.com/mahmudnibir/prompt-hub',
    language: 'TypeScript',
    topics: [],
    stargazers_count: 2,
    pushed_at: '2025-09-05T16:07:25Z',
  },
  {
    name: '2048-game',
    description: 'This is a web version of 2048 game. Compatible for any devices.',
    homepage: 'https://mahmudnibir.github.io/2048-game/',
    html_url: 'https://github.com/mahmudnibir/2048-game',
    language: 'JavaScript',
    topics: ['2048-game', 'web-game', 'html5'],
    stargazers_count: 5,
    pushed_at: '2025-09-05T13:23:17Z',
  },
  {
    name: 'CLIBasedGames',
    description: 'Collection of classic command-line games built in Python with online documentation.',
    homepage: 'https://mahmudnibir.github.io/CLIBasedGames/README.html',
    html_url: 'https://github.com/mahmudnibir/CLIBasedGames',
    language: 'Python',
    topics: [],
    stargazers_count: 4,
    pushed_at: '2025-04-08T08:43:10Z',
  },
  {
    name: 'ConvertCurrency',
    description: 'Browser currency converter supporting exchange rates including USD to BDT.',
    homepage: 'https://mahmudnibir.github.io/ConvertCurrency/',
    html_url: 'https://github.com/mahmudnibir/ConvertCurrency',
    language: 'JavaScript',
    topics: ['currency-converter', 'usdtobdt'],
    stargazers_count: 4,
    pushed_at: '2025-03-24T17:42:30Z',
  },
  {
    name: 'EduClass',
    description: 'A collaborative learning platform for students with study groups, shared resources, session scheduling, progress tracking, and real-time chat. Built with Next.js, React, Prisma, and NextAuth.js.',
    homepage: 'https://edu-class.vercel.app',
    html_url: 'https://github.com/mahmudnibir/EduClass',
    language: 'TypeScript',
    topics: ['edtech', 'nextjs', 'react'],
    stargazers_count: 5,
    pushed_at: '2025-03-10T16:40:34Z',
  },
];

export const INITIAL_GITHUB_PROJECTS: Project[] = mapGitHubReposToProjects(INITIAL_GITHUB_REPOS);
