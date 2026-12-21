import { PortfolioData } from '../types';
import { slugify } from '../utils/slugify';
import { INITIAL_GITHUB_PROFILE } from './githubProfile';
import projEcommerceImg from '../src/assets/images/proj_ecommerce_pixel_1797852883936.jpg';
import projChatImg from '../src/assets/images/proj_chat_pixel_1797852884551.jpg';
import projDatavizImg from '../src/assets/images/proj_dataviz_pixel_1797852885033.jpg';
import projCloudImg from '../src/assets/images/proj_cloud_pixel_1797852885262.jpg';
import blogImageDietImg from '../src/assets/images/blog_imagediet_cover_1797859887478.jpg';
import blogGamesImg from '../src/assets/images/blog_games_cover_1797859890182.jpg';
import blogCognifyImg from '../src/assets/images/blog_cognify_cover_1797859889158.jpg';
import blogPredictorImg from '../src/assets/images/blog_predictor_cover_1797859907613.jpg';
import blogPythonImg from '../src/assets/images/blog_python_cover_1797859909079.jpg';

const blogPostsRaw = [
  {
    title: 'Building ImageDiet: Local-First Bulk Image Optimization in the Browser',
    summary:
      'How I designed a fast, privacy-friendly browser tool to resize, compress, and convert images in bulk without uploading files to any server.',
    content: `When you need to shrink twenty screenshots before uploading them to a site, most online compressors force you through slow uploads, file limits, and ads. I built **[ImageDiet](https://imgdiet.vercel.app/)** ([source on GitHub](https://github.com/mahmudnibir/ImageDiet)) to handle bulk optimization directly inside the browser.

### Why Local-First Wins

Processing images on the client eliminates upload latency and keeps private screenshots on the user's device:

- **Zero backend cost:** Static hosting on Vercel handles traffic effortlessly.
- **Instant feedback:** Adjusting compression quality updates outputs in real time.
- **Batch workflow:** Drop multiple images at once, tweak target dimensions or format, and export them together.

### Core Browser Primitives

Modern browsers already include fast image decoding and encoding primitives:

1. **\`createImageBitmap()\`** decodes dropped files off the main thread.
2. **HTML5 Canvas** scales dimensions cleanly with configurable smoothing.
3. **\`canvas.toBlob(callback, 'image/webp', quality)\`** generates compressed WebP or JPEG blobs locally.

### What I Learned

Handling large batches teaches you quickly to release object URLs with \`URL.revokeObjectURL()\` after downloads and to process queues gracefully so the tab stays responsive even on older hardware.`,
    tags: ['JavaScript', 'Web Performance', 'Tools'],
    imageUrl: blogImageDietImg,
    publishedDate: 'December 12, 2026',
  },
  {
    title: 'Inside 2048 & Yahtzee: Crisp Browser Games Without Heavy Engines',
    summary:
      'Lessons from building responsive puzzle and dice games in vanilla HTML and JavaScript — state modeling, win detection, and tactile feedback.',
    content: `My most-starred web project on GitHub is a responsive rebuild of **[2048](https://mahmudnibir.github.io/2048/)** (22★), followed closely by **[Yahtzee](https://mahmudnibir.github.io/Yahtzee/)** (4★). Neither uses a giant game engine — just clean state, CSS grid layout, and tight input handling.

### Separate State From Rendering

The fastest way to introduce bugs in a puzzle game is storing game truth inside DOM elements. Keeping a plain data structure makes every move predictable:

\`\`\`javascript
// Slide and merge a single 2048 row from left to right
function slideRow(row) {
  const compact = row.filter(Boolean);
  for (let i = 0; i < compact.length - 1; i++) {
    if (compact[i] === compact[i + 1]) {
      compact[i] *= 2;
      compact[i + 1] = 0;
    }
  }
  const merged = compact.filter(Boolean);
  while (merged.length < 4) merged.push(0);
  return merged;
}
\`\`\`

### Scoring & Mobile Feel

- **Support keyboard and swipe:** Desktop players expect arrow keys; phone players expect clean touch gestures without accidental page scrolling.
- **Keep rules pure:** In Yahtzee, isolating category score calculators (Full House, Straights, Chance) keeps solo and local multiplayer scoring deterministic and easy to test.
- **Zero-wait deploys:** Shipping pure static builds via GitHub Pages makes testing on any phone instant.

You can explore both live demos or browse the code in [2048](https://github.com/mahmudnibir/2048) and [Yahtzee](https://github.com/mahmudnibir/Yahtzee).`,
    tags: ['JavaScript', 'HTML', 'Game Dev'],
    imageUrl: blogGamesImg,
    publishedDate: 'November 24, 2026',
  },
  {
    title: 'Cognify: Precision Video Controls Inside a Chrome Extension',
    summary:
      'Building a lightweight browser extension with a custom speed dial and real-time audio/video controls across modern streaming sites.',
    content: `Watching technical tutorials often calls for finer playback speed control than the built-in 1.25x or 1.5x presets. That annoyance led to **[Cognify](https://mahmudnibir.github.io/Cognify/)** ([GitHub](https://github.com/mahmudnibir/Cognify)), a Chrome extension built with JavaScript that puts precision playback controls right in the toolbar.

### Why Extensions Are Tricky

Unlike a regular web app where you own the page, an extension operates across dynamic third-party DOMs:

- **Single-page apps swap videos dynamically:** Content scripts need to locate the active \`<video>\` element reliably rather than caching one stale reference on page load.
- **Popup-to-tab messaging:** Keeping UI changes synced between the popup control panel and the active tab requires clean message passing and fallback defaults.
- **Small memory footprint:** Every extra listener affects every tab the user opens, so keeping the script lean matters.

### Practical Takeaways

1. Clamp playback rates safely and persist user preferences in extension storage.
2. Provide keyboard-friendly adjustments so learners never have to leave full screen.
3. Build a clear landing page so people can inspect permissions and features before installing.`,
    tags: ['JavaScript', 'Chrome Extension', 'Productivity'],
    imageUrl: blogCognifyImg,
    publishedDate: 'November 05, 2026',
  },
  {
    title: 'Probable Mark Predictor: Turning Exam Math Into a Fast TypeScript App',
    summary:
      'Designing a clean, zero-guesswork TypeScript calculator that models expected exam scores, skipped questions, and negative marking.',
    content: `Competitive exams with negative marking make it hard to know whether guessing is worth the risk. I created **[Probable Mark Predictor](https://probable-mark-predictor.vercel.app/)** ([GitHub](https://github.com/mahmudnibir/Probable-mark-predictor)) and its lightweight sibling **[Exam Mark Predictor](https://mahmudnibir.github.io/Exam-Mark-Predictor/)** so students can plug in their numbers and see realistic score ranges immediately.

### Modeling Inputs Clearly With TypeScript

Using strict TypeScript interfaces avoids subtle NaN or string-concatenation bugs when inputs change rapidly:

\`\`\`typescript
interface ExamInputs {
  totalQuestions: number;
  answeredCorrectly: number;
  answeredWrong: number;
  marksPerCorrect: number;
  penaltyPerWrong: number;
}

function calculateScore(input: ExamInputs): number {
  const positive = input.answeredCorrectly * input.marksPerCorrect;
  const penalty = input.answeredWrong * input.penaltyPerWrong;
  return Number((positive - penalty).toFixed(2));
}
\`\`\`

### Designing Student Utilities That Actually Get Used

- **Instant results:** No submit buttons or loading spinners — recalculate on every keystroke.
- **Guard invalid states:** Prevent attempted counts from exceeding total questions.
- **Readable mobile layout:** Most students check calculations on their phones right after leaving an exam hall.

Check out the deployed tool at [probable-mark-predictor.vercel.app](https://probable-mark-predictor.vercel.app/).`,
    tags: ['TypeScript', 'React', 'Tools'],
    imageUrl: blogPredictorImg,
    publishedDate: 'October 14, 2026',
  },
  {
    title: 'Lessons From 21 Python Repos: Games, Steganography & Automation',
    summary:
      'A look back at what I learned shipping Pygame shooters, a voice-controlled game, AES image steganography, and practical CLI automation tools.',
    content: `Python is my largest language footprint on GitHub with **21 original repositories** and over **118 stars**. Shipping small, focused experiments taught me far more than reading documentation alone.

### Highlights From the Python Shelf

- **[Scream-game](https://github.com/mahmudnibir/Scream-game) (9★):** A voice-based game where microphone volume directly drives how high the player jumps.
- **[shooting-game](https://github.com/mahmudnibir/shooting-game) (10★) & [Forscape-Game](https://github.com/mahmudnibir/Forscape-Game) (8★):** 2D Pygame projects covering collision math, level loops, collectibles, and state resets.
- **[HiddenMessage](https://github.com/mahmudnibir/HiddenMessage) (8★):** Combines LSB image steganography with AES encryption to hide encrypted messages inside pixels.
- **[CleanUpFollowing](https://github.com/mahmudnibir/CleanUpFollowing) (10★):** A practical automation script for auditing and managing GitHub following lists.

### What Shipping Often Teaches

1. **Start small, finish completely:** A playable 2D level with a score counter beats an unfinished engine.
2. **Automate boring chores:** Scripts like \`CleanUpFollowing\` and \`YT-Playlist-Downloader\` double as daily tools and learning sandboxes.
3. **Move smoothly to the web:** Concepts from Python game loops translate straight into TypeScript state machines and interactive browser tools.

Browse the full collection anytime on [github.com/mahmudnibir](https://github.com/mahmudnibir).`,
    tags: ['Python', 'Pygame', 'Automation'],
    imageUrl: blogPythonImg,
    publishedDate: 'September 28, 2026',
  },
];

export const seedData: PortfolioData = {
  // Featured real repositories with full case studies (used by Skill Tree, Command Palette, Character Sheet, and /projects/:slug)
  projects: [
    {
      id: 'proj-2048',
      slug: '2048',
      title: '2048 Web Game',
      description:
        'A modern, responsive web-based version of the classic 2048 sliding puzzle game — my most-starred public repo on GitHub (22★).',
      tags: ['HTML', 'CSS', 'JavaScript', 'Game Dev'],
      imageUrl: projDatavizImg,
      liveUrl: 'https://mahmudnibir.github.io/2048/',
      repoUrl: 'https://github.com/mahmudnibir/2048',
      stars: 22,
      language: 'HTML',
      isGitHub: true,
      caseStudy: {
        problem:
          'Many browser versions of 2048 feel cluttered with ads, lag on mobile touch gestures, or break layout on smaller viewports.',
        process:
          'Modeled the 4x4 grid as a pure state matrix, separated row-merge math from DOM updates, and tuned keyboard arrow and mobile swipe input listeners.',
        challenges:
          'Preventing double-merges in a single swipe, detecting valid moves accurately to trigger game-over only when stuck, and keeping animations crisp without frame drops.',
        solution:
          'Shipped a lightweight, zero-dependency static build deployed on GitHub Pages that loads instantly on both desktop and mobile browsers and has earned 22 GitHub stars.',
      },
    },
    {
      id: 'proj-imagediet',
      slug: 'imagediet',
      title: 'ImageDiet',
      description:
        'A local-first browser tool for bulk image optimization — resize, compress, and convert batches right on your device.',
      tags: ['JavaScript', 'Canvas API', 'Web Performance'],
      imageUrl: projEcommerceImg,
      liveUrl: 'https://imgdiet.vercel.app/',
      repoUrl: 'https://github.com/mahmudnibir/ImageDiet',
      stars: 0,
      language: 'JavaScript',
      isGitHub: true,
      caseStudy: {
        problem:
          'Compressing multiple images before publishing usually means slow server uploads, strict file caps, and privacy concerns.',
        process:
          'Built a client-side pipeline using browser decoding APIs, HTML5 Canvas resizing, and configurable WebP/JPEG blob encoding deployed cleanly on Vercel.',
        challenges:
          'Keeping the UI responsive during large image queues and avoiding memory leaks when generating preview URLs for dozens of files.',
        solution:
          'Delivered a fast local-first workflow where images never leave the browser, giving instant visual previews and clean batch exports.',
      },
    },
    {
      id: 'proj-cognify',
      slug: 'cognify',
      title: 'Cognify',
      description:
        'Chrome extension for total video control — precision speed dial and streamlined playback controls for learners and power users.',
      tags: ['JavaScript', 'Chrome Extension', 'Productivity'],
      imageUrl: projChatImg,
      liveUrl: 'https://mahmudnibir.github.io/Cognify/',
      repoUrl: 'https://github.com/mahmudnibir/Cognify',
      stars: 4,
      language: 'JavaScript',
      isGitHub: true,
      caseStudy: {
        problem:
          'Default video players only offer coarse speed steps, making it frustrating to dial in comfortable playback speeds for long tutorials and lectures.',
        process:
          'Structured a lean popup interface paired with content scripts that detect active video elements and apply real-time playback settings cleanly.',
        challenges:
          'Handling single-page video navigation where `<video>` elements are replaced dynamically without full page reloads.',
        solution:
          'Published a responsive extension with a clean companion landing page on GitHub Pages for quick onboarding and documentation.',
      },
    },
    {
      id: 'proj-mark-predictor',
      slug: 'probable-mark-predictor',
      title: 'Probable Mark Predictor',
      description:
        'Estimate your expected exam score, skipped questions, and success rate with negative marking factored in automatically.',
      tags: ['TypeScript', 'React', 'Education'],
      imageUrl: projCloudImg,
      liveUrl: 'https://probable-mark-predictor.vercel.app/',
      repoUrl: 'https://github.com/mahmudnibir/Probable-mark-predictor',
      stars: 0,
      language: 'TypeScript',
      isGitHub: true,
      caseStudy: {
        problem:
          'Students preparing for MCQ exams with negative marking struggle to model how skipped questions and accuracy impact final scores.',
        process:
          'Designed strict TypeScript input validation and live reactive calculations so every change updates projected score and success rate instantaneously.',
        challenges:
          'Preventing impossible input combinations (like answered + skipped exceeding total questions) while keeping the form effortless on mobile.',
        solution:
          'Deployed a crisp, fast web utility on Vercel tailored for quick post-exam score checks and test-strategy planning.',
      },
    },
    {
      id: 'proj-yahtzee',
      slug: 'yahtzee',
      title: 'Yahtzee',
      description:
        'A polished browser-based Yahtzee dice game featuring solo play and clean score tracking.',
      tags: ['JavaScript', 'Game Dev', 'GitHub Pages'],
      imageUrl: projDatavizImg,
      liveUrl: 'https://mahmudnibir.github.io/Yahtzee/',
      repoUrl: 'https://github.com/mahmudnibir/Yahtzee',
      stars: 4,
      language: 'JavaScript',
      isGitHub: true,
    },
    {
      id: 'proj-notepro',
      slug: 'notepro',
      title: 'NotePro',
      description:
        'A minimalist note-taking web application designed for clean knowledge management and distraction-free writing.',
      tags: ['TypeScript', 'React', 'Productivity'],
      imageUrl: projChatImg,
      liveUrl: 'https://notedelta.vercel.app/',
      repoUrl: 'https://github.com/mahmudnibir/NotePro',
      stars: 1,
      language: 'TypeScript',
      isGitHub: true,
    },
  ],
  experiences: [
    {
      id: 'exp-niviron',
      role: 'Developer & Builder',
      company: 'Niviron Labs',
      period: '2024 - Present',
      description:
        'Building software products, full-stack web apps, browser extensions, and developer utilities focused on fast UX and practical everyday workflows.',
      tasks: [
        'Shipped web apps with TypeScript, React, Next.js, and static deployments on Vercel and GitHub Pages.',
        'Built browser-first utilities like ImageDiet (bulk optimization), NotePro, TimeDiff, and Probable Mark Predictor.',
        'Developed Chrome extensions including Cognify for precision video playback control.',
      ],
    },
    {
      id: 'exp-github',
      role: 'Open-Source & Game Developer',
      company: 'GitHub (@mahmudnibir)',
      period: '2024 - Present',
      description:
        'Maintaining 57 original public repositories (23 live deployed web apps) across Python, JavaScript, TypeScript, HTML, and C — earning 220+ stars and 1,100+ followers.',
      tasks: [
        'Created playable web and desktop games including 2048 (22★), Yahtzee (4★), shooting-game (10★), Scream-game (9★), Square-race-Game (8★), and Forscape-Game (8★).',
        'Built Python security and automation tools such as HiddenMessage (AES + LSB steganography, 8★) and CleanUpFollowing (10★).',
        'Documented projects openly so learners and fellow builders can inspect code and run live demos.',
      ],
    },
    {
      id: 'exp-fiverr',
      role: 'Freelance Developer',
      company: 'Fiverr (@codepythonics)',
      period: 'Ongoing',
      description:
        'Available for custom Python automation scripts, responsive web tools, and focused software builds tailored to client needs.',
      tasks: [
        'Turn concise project specs into working scripts, browser utilities, and clean web interfaces.',
        'Communicate clearly on scope, delivery milestones, and runnable setup instructions.',
      ],
    },
  ],
  // Skills & mastery collected from github.com/mahmudnibir repos + README
  skills: [
    // Web & Frontend Branch
    {
      id: 'skill-js',
      name: 'JavaScript',
      iconSource: 'JavaScript',
      description:
        '10 original public repositories (30★) spanning browser games, local-first tools, automation scripts, and Chrome extensions.',
      details: [
        'Powers ImageDiet, Yahtzee, Cognify, TimeDiff, and AutoCommitter.',
        'DOM manipulation, Canvas API, ES6+ modules, and extension messaging.',
        'Focus on fast, zero-bloat vanilla builds where frameworks are unnecessary.',
      ],
    },
    {
      id: 'skill-ts',
      name: 'TypeScript',
      iconSource: 'TypeScript',
      description:
        '9 original public repositories (11★) built with strict static types across modern web applications and calculators.',
      details: [
        'Used in Probable Mark Predictor, NotePro, Devfolio, SpoonAIRecipeMaker, and alchemiroll.',
        'Typed state models, API payloads, and reusable component props.',
        'Reduces runtime bugs when scaling interactive UI tools.',
      ],
    },
    {
      id: 'skill-react',
      name: 'React & Next.js',
      iconSource: 'React',
      description:
        'Primary frontend stack for interactive web applications, dashboards, and live portfolio builds.',
      details: [
        'Component composition with Hooks (useState, useEffect, useMemo, useContext).',
        'Used across Vercel-deployed apps like NotePro, Devfolio, and prompt-hub.',
        'Clean URL routing, responsive grids, and accessible interactive states.',
      ],
    },
    {
      id: 'skill-html',
      name: 'HTML5 & CSS3',
      iconSource: 'HTML',
      description:
        '8 original public repositories (32★) including my top-starred web project, 2048 (22★), and My-Porfolio (6★).',
      details: [
        'Semantic markup, responsive Grid/Flexbox layouts, and custom design themes.',
        'Powers static web deployments on GitHub Pages with instant load times.',
        'Accessibility-minded typography, contrast, and keyboard navigation.',
      ],
    },
    {
      id: 'skill-tailwind',
      name: 'Tailwind CSS',
      iconSource: 'Tailwind CSS',
      description:
        'Utility-first styling system used to ship cohesive, responsive layouts across my TypeScript and React projects.',
      details: [
        'Consistent spacing, typography scales, and mobile-first breakpoints.',
        'Pairs neatly with multi-theme CSS variables and custom visual modes.',
      ],
    },
    // Backend, Python & Systems Branch
    {
      id: 'skill-python',
      name: 'Python',
      iconSource: 'Python',
      description:
        'Largest language footprint on GitHub: 21 original public repositories and 118+ stars across games, automation, and security.',
      details: [
        'Built shooting-game (10★), CleanUpFollowing (10★), Scream-game (9★), Square-race-Game (8★), HiddenMessage (8★), and Forscape-Game (8★).',
        'Automation, PyAutoGUI workflows, CLI utilities, and desktop GUIs (PyQt).',
        'Hands-on exploration with Django, TensorFlow, and Scikit-Learn per GitHub stack.',
      ],
    },
    {
      id: 'skill-pygame',
      name: 'Pygame & Game Dev',
      iconSource: 'Python',
      description:
        'Interactive 2D games across both desktop (Python/Pygame) and browser (HTML5/JS).',
      details: [
        'Physics loops, collision handling, scoring, audio triggers, and level progression.',
        'Voice-reactive mechanics in Scream-game and browser puzzle/dice games like 2048 & Yahtzee.',
      ],
    },
    {
      id: 'skill-c',
      name: 'C & C++',
      iconSource: 'Node.js',
      description:
        '4 original C repositories (9★) plus C++ foundations listed in my GitHub profile for systems and logic practice.',
      details: [
        'Core programming notes, memory fundamentals, and algorithmic problem solving.',
        'Also familiar with Java (1 public repo, 4★), Go, PHP, and SQL.',
      ],
    },
    {
      id: 'skill-node',
      name: 'Node.js & APIs',
      iconSource: 'Node.js',
      description:
        'Server-side runtime for Express API proxies, cached data endpoints, and build tooling.',
      details: [
        'Powers live GitHub API proxying and server-side route handling in this portfolio.',
        'REST endpoints, safe URL validation, and environment-based configuration.',
      ],
    },
    // Tooling & Platforms Branch
    {
      id: 'skill-git',
      name: 'Git & GitHub',
      iconSource: 'Git',
      description:
        'Active open-source workflow across 61 public repositories (57 original), 1,134 followers, and 220+ stars since 2024.',
      details: [
        'Repository hygiene, README showcases, GitHub Pages deploys, and automation scripts.',
        'Built CleanUpFollowing and AutoCommitter around Git/GitHub workflows.',
      ],
    },
    {
      id: 'skill-docker',
      name: 'Docker & Linux/Bash',
      iconSource: 'Docker',
      description:
        'Containerization, scripting, and automation tooling listed in my GitHub DevOps stack.',
      details: [
        'Bash/Batchfile/AutoHotkey automation (e.g., DeleteTemp 5★ and AutoHotkey scripts).',
        'Reproducible local dev environments and PostgreSQL/SQL foundations.',
      ],
    },
    {
      id: 'skill-deploy',
      name: 'Vercel & GitHub Pages',
      iconSource: 'AWS',
      description:
        '23 live deployed web apps hosted cleanly on Vercel, Netlify, and GitHub Pages.',
      details: [
        'Zero-config static and SPA deployments for tools, portfolios, and browser games.',
        'Custom domains (nibirmahmud.me) and social preview metadata setup.',
      ],
    },
  ],
  // Intentionally empty — no fabricated quotes or fake reviewer names
  testimonials: [],
  blogPosts: blogPostsRaw.map((post, index) => ({
    ...post,
    id: `blog-${index + 1}`,
    slug: slugify(post.title),
  })),
  content: {
    hero: {
      greeting: "Hi, my name is",
      name: "Nibir Mahmud.",
      title: "I build apps, tools & games.",
      subtitle:
        "Software enthusiast, game developer, and student from Rangpur, Bangladesh — building web apps, browser extensions, Python automation tools, and interactive games at Niviron Labs.",
    },
    about: {
      p1: "I'm Nibir Mahmud, a programming enthusiast and student from Rangpur, Bangladesh. I build software products, practical developer utilities, browser extensions, and games — both on the web and with Python.",
      p2: "Across GitHub (@mahmudnibir), I've published 57 original open-source repositories — including 23 live deployed web apps — spanning Python/Pygame games, TypeScript & React tools, Chrome extensions, and automation scripts, earning 220+ stars and 1,100+ followers.",
      story:
        "Some of my favorite learning moments came from small, slightly unconventional experiments: building a voice-controlled jump game (Scream-game), hiding AES-encrypted notes inside pixels (HiddenMessage), tuning playback speeds in Cognify, and refining a crisp browser 2048 that became my most-starred project.",
      profileImageUrl: INITIAL_GITHUB_PROFILE.avatarUrl,
    },
    contact: {
      email: INITIAL_GITHUB_PROFILE.email,
      github: INITIAL_GITHUB_PROFILE.githubUrl,
      linkedin: '',
      facebook: INITIAL_GITHUB_PROFILE.facebookUrl,
      website: INITIAL_GITHUB_PROFILE.websiteUrl,
      fiverr: INITIAL_GITHUB_PROFILE.fiverrUrl,
    },
  },
  visitorData: {
    count: 0,
    locations: [],
  },
  usesItems: [
    {
      id: 'use-dt-1',
      name: 'Visual Studio Code',
      description: 'Primary editor for TypeScript, React, Python, and HTML/CSS projects.',
      category: 'Developer Tools',
    },
    {
      id: 'use-dt-2',
      name: 'Git & GitHub',
      description: 'Version control, open-source hosting (61 public repos), and GitHub Pages deployments.',
      category: 'Developer Tools',
    },
    {
      id: 'use-dt-3',
      name: 'Python & Pygame',
      description: 'Go-to stack for 2D game prototypes, automation scripts, and CLI utilities.',
      category: 'Developer Tools',
    },
    {
      id: 'use-sw-1',
      name: 'Vercel & Netlify',
      description: 'Hosting platforms powering live web apps like ImageDiet, NotePro, TimeDiff, and SpoonAI.',
      category: 'Software',
    },
    {
      id: 'use-sw-2',
      name: 'Docker & Bash',
      description: 'Containers and shell scripting for reproducible dev workflows and automation.',
      category: 'Software',
    },
  ],
};