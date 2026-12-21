export interface GitHubProfileSnapshot {
  login: string;
  name: string;
  company: string;
  location: string;
  bio: string;
  email: string;
  avatarUrl: string;
  githubUrl: string;
  websiteUrl: string;
  facebookUrl: string;
  fiverrUrl: string;
  memberSince: string;
  publicRepos: number;
  originalRepos: number;
  liveApps: number;
  followers: number;
  totalStars: number;
  languages: Array<{ name: string; repos: number; stars: number }>;
  topStarred: Array<{ name: string; stars: number; language: string; url: string; liveUrl?: string }>;
}

/**
 * Verified snapshot pulled directly from github.com/mahmudnibir,
 * /users/mahmudnibir/repos, /social_accounts, and mahmudnibir/README.md.
 * Live updates sync dynamically through GET /api/github/profile.
 */
export const INITIAL_GITHUB_PROFILE: GitHubProfileSnapshot = {
  login: 'mahmudnibir',
  name: 'Nibir Mahmud',
  company: 'Niviron Labs',
  location: 'Rangpur, Bangladesh',
  bio: 'Techy | Game Dev | Student',
  email: 'nibirbbkr@gmail.com',
  avatarUrl: 'https://avatars.githubusercontent.com/u/172995143?v=4',
  githubUrl: 'https://github.com/mahmudnibir',
  websiteUrl: 'https://nibirmahmud.me/',
  facebookUrl: 'https://www.facebook.com/devnibir',
  fiverrUrl: 'https://www.fiverr.com/codepythonics',
  memberSince: '2024',
  publicRepos: 61,
  originalRepos: 57,
  liveApps: 23,
  followers: 1134,
  totalStars: 220,
  languages: [
    { name: 'Python', repos: 21, stars: 118 },
    { name: 'JavaScript', repos: 10, stars: 30 },
    { name: 'TypeScript', repos: 9, stars: 11 },
    { name: 'HTML', repos: 8, stars: 32 },
    { name: 'C', repos: 4, stars: 9 },
    { name: 'Java', repos: 1, stars: 4 },
    { name: 'Batchfile', repos: 1, stars: 5 },
    { name: 'AutoHotkey', repos: 1, stars: 3 },
  ],
  topStarred: [
    {
      name: '2048',
      stars: 22,
      language: 'HTML',
      url: 'https://github.com/mahmudnibir/2048',
      liveUrl: 'https://mahmudnibir.github.io/2048/',
    },
    {
      name: 'shooting-game',
      stars: 10,
      language: 'Python',
      url: 'https://github.com/mahmudnibir/shooting-game',
    },
    {
      name: 'CleanUpFollowing',
      stars: 10,
      language: 'Python',
      url: 'https://github.com/mahmudnibir/CleanUpFollowing',
    },
    {
      name: 'Scream-game',
      stars: 9,
      language: 'Python',
      url: 'https://github.com/mahmudnibir/Scream-game',
    },
    {
      name: 'Square-race-Game',
      stars: 8,
      language: 'Python',
      url: 'https://github.com/mahmudnibir/Square-race-Game',
    },
    {
      name: 'HiddenMessage',
      stars: 8,
      language: 'Python',
      url: 'https://github.com/mahmudnibir/HiddenMessage',
    },
    {
      name: 'Forscape-Game',
      stars: 8,
      language: 'Python',
      url: 'https://github.com/mahmudnibir/Forscape-Game',
    },
  ],
};
