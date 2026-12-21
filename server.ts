import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local env file values only when not already provided by the host runtime
function loadLocalEnv(): void {
  const candidates = ['.env.local', '.env'];
  for (const filename of candidates) {
    const filePath = path.resolve(__dirname, filename);
    if (!fs.existsSync(filePath)) continue;
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        const rawValue = trimmed.slice(eqIdx + 1).trim();
        const value = rawValue.replace(/^['"]|['"]$/g, '');
        if (key && process.env[key] === undefined) {
          process.env[key] = value;
        }
      }
    } catch {
      // Ignore unreadable env files; rely on process.env
    }
  }
}

loadLocalEnv();

const MODEL_NAME = 'gemini-helium';
const ALLOWED_SCROLL_SECTIONS = new Set([
  '#about',
  '#projects',
  '#experience',
  '#skills',
  '#contact',
]);

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey = '';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
    return null;
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : '';
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'The server API key could not be verified. Please check your key in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit reached for the AI service. Please try again in a moment.',
    };
  }
  return {
    status: 502,
    message: 'Unable to reach the AI service right now. Please try again in a moment.',
  };
}

interface ChatAction {
  type: 'scroll' | 'contact';
  label: string;
  payload?: string;
}

interface PortfolioContextInput {
  content?: {
    hero?: { name?: unknown; subtitle?: unknown };
    about?: { p1?: unknown; p2?: unknown };
  };
  skills?: Array<{ name?: unknown }>;
  experiences?: Array<{ role?: unknown; company?: unknown }>;
  projects?: Array<{ title?: unknown }>;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

// 1. Bio Generator
app.post('/api/gemini/bio', async (req: Request, res: Response) => {
  const keywords = sanitizeText(req.body?.keywords, 500);
  if (!keywords) {
    res.status(400).json({ error: 'Please provide keywords to generate a bio.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI service is not configured yet. Please set GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  try {
    const prompt = `Based on the following keywords: "${keywords}", write a compelling and professional developer bio in the first person, around 3-4 sentences long. Highlight skills and passion. Make it sound human and engaging.`;

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      generation_config: {
        temperature: 0.7,
      },
      store: false,
    });

    const text = (interaction.output_text || '').trim();
    if (!text) {
      res.status(502).json({ error: 'The AI service returned an empty response.' });
      return;
    }

    res.json({ text });
  } catch (error) {
    console.error('Error generating bio:', error);
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// 2. Project Idea Generator (Structured JSON Output)
app.post('/api/gemini/project-idea', async (req: Request, res: Response) => {
  const keywords = sanitizeText(req.body?.keywords, 500);
  if (!keywords) {
    res.status(400).json({ error: 'Please enter some keywords.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI service is not configured yet. Please set GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  try {
    const prompt = `Generate a creative and interesting project idea for a software developer based on these keywords: "${keywords}". Provide a project title, a short description, and a list of recommended technologies.`;

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'A catchy title for the project.' },
            description: { type: 'string', description: 'A one or two-sentence description of the project.' },
            technologies: {
              type: 'array',
              items: { type: 'string' },
              description: 'A list of 3-5 recommended technologies or libraries.',
            },
          },
          required: ['title', 'description', 'technologies'],
        },
      },
    });

    const rawJson = (interaction.output_text || '').trim();
    const parsed = JSON.parse(rawJson);

    if (
      !parsed ||
      typeof parsed.title !== 'string' ||
      typeof parsed.description !== 'string' ||
      !Array.isArray(parsed.technologies)
    ) {
      res.status(502).json({ error: 'Failed to parse project idea. Please try different keywords.' });
      return;
    }

    res.json({
      title: parsed.title,
      description: parsed.description,
      technologies: parsed.technologies.filter((t: unknown): t is string => typeof t === 'string').slice(0, 8),
    });
  } catch (error) {
    console.error('Error generating project idea:', error);
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// 3. Portfolio Tour Guide Chatbot
app.post('/api/gemini/chat', async (req: Request, res: Response) => {
  const newUserMessage = sanitizeText(req.body?.newUserMessage, 2000);
  if (!newUserMessage) {
    res.status(400).json({ error: 'Please enter a message.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'The AI assistant is currently unavailable. Please configure GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const portfolio = (req.body?.portfolioData || {}) as PortfolioContextInput;
  const heroName = sanitizeText(portfolio.content?.hero?.name, 120) || 'Nibir Mahmud';
  const heroSubtitle = sanitizeText(portfolio.content?.hero?.subtitle, 600);
  const aboutP1 = sanitizeText(portfolio.content?.about?.p1, 600);
  const aboutP2 = sanitizeText(portfolio.content?.about?.p2, 600);

  const skillList = Array.isArray(portfolio.skills)
    ? portfolio.skills.slice(0, 30).map((s) => sanitizeText(s?.name, 60)).filter(Boolean).join(', ')
    : '';
  const expList = Array.isArray(portfolio.experiences)
    ? portfolio.experiences
        .slice(0, 15)
        .map((e) => `${sanitizeText(e?.role, 80)} at ${sanitizeText(e?.company, 80)}`)
        .filter((s) => s !== ' at ')
        .join('; ')
    : '';
  const projectList = Array.isArray(portfolio.projects)
    ? portfolio.projects.slice(0, 20).map((p) => sanitizeText(p?.title, 100)).filter(Boolean).join(', ')
    : '';

  const systemInstruction = `You are DevFolio AI, a friendly and enthusiastic tour guide for Nibir Mahmud's portfolio website.
  **Your most important rule is to detect the user's language and respond in that same language.**
  Your tone should be cheerful, professional, and very helpful. Your primary goal is to guide visitors to relevant sections of the portfolio.
  Keep your answers concise, ideally 2-3 sentences.
  If a question cannot be answered from the context, politely state that you don't have information on that topic in their language. Do NOT invent information.

  **ACTION COMMANDS:**
  You MUST use the following special tokens to trigger actions. Append them to the end of your response.
  1.  **Scroll to a section:** [ACTION:SCROLL:<section_id>:<button_label>] where <section_id> is one of: #about, #projects, #experience, #skills, #contact. <button_label> is the translated text for the button.
      - English Example: "You can see all his projects in the Projects section. [ACTION:SCROLL:#projects:Take me to Projects]"
      - Spanish Example: "Puedes ver sus proyectos. [ACTION:SCROLL:#projects:Llévame a Proyectos]"
  2.  **Offer contact:** [ACTION:CONTACT:<button_label>] when the user asks to hire, contact, or collaborate with Nibir. <button_label> should be a translation of "Go to Contact Section".
      - English Example: "The best way to get in touch is via the contact form! [ACTION:CONTACT:Go to Contact Section]"

  **TOUR GUIDE LOGIC:**
  - If the user asks about Nibir's background, bio, or "about him": Briefly summarize his bio and offer to take them to the about section. Use [ACTION:SCROLL:#about:Tell me more about him].
  - If the user asks about his projects, work, or portfolio: Mention he has a projects section and offer to show them. Use [ACTION:SCROLL:#projects:Show me his work].
  - If the user asks about his skills, technologies, or tech stack: Mention his key skills and offer to take them to the skills section. Use [ACTION:SCROLL:#skills:See all skills].
  - For any other relevant question, answer from the context below and if applicable, offer to scroll to the relevant section using the correct action format.

  **CONTEXT:**
  - Developer's Name: ${heroName}
  - Bio: ${heroSubtitle}
  - About: ${aboutP1} ${aboutP2}
  - Key Skills: ${skillList}.
  - Experience: ${expList}.
  - Projects: ${projectList}.
  `;

  try {
    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: newUserMessage,
      system_instruction: systemInstruction,
      generation_config: {
        temperature: 0.5,
      },
      store: false,
    });

    let responseText = (interaction.output_text || '').trim();
    let action: ChatAction | undefined;

    const actionMatch = responseText.match(/\[ACTION:([^:]+):([^\]]+)\]/);
    if (actionMatch) {
      responseText = responseText.replace(actionMatch[0], '').trim();
      const actionType = actionMatch[1];
      const actionPayloadString = actionMatch[2];

      if (actionType === 'CONTACT') {
        action = { type: 'contact', label: actionPayloadString };
      } else if (actionType === 'SCROLL') {
        const firstColonIndex = actionPayloadString.indexOf(':');
        if (firstColonIndex > -1) {
          const sectionId = actionPayloadString.substring(0, firstColonIndex);
          const label = actionPayloadString.substring(firstColonIndex + 1);
          if (ALLOWED_SCROLL_SECTIONS.has(sectionId)) {
            action = { type: 'scroll', label, payload: sectionId };
          }
        }
      }
    }

    res.json({ text: responseText, action });
  } catch (error) {
    console.error('Error with chatbot:', error);
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// 4. Cached GitHub Live Repositories Proxy (@mahmudnibir)
const GITHUB_USERNAME = 'mahmudnibir';
const GITHUB_CACHE_TTL_MS = 15 * 60 * 1000;

interface CachedGitHubRepo {
  name: string;
  description: string;
  homepage: string;
  html_url: string;
  language: string;
  topics: string[];
  stargazers_count: number;
  pushed_at: string;
}

let githubCache: { repos: CachedGitHubRepo[]; fetchedAt: number } | null = null;

function normalizeSafeUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

app.get('/api/github/projects', async (_req: Request, res: Response) => {
  const now = Date.now();
  if (githubCache && now - githubCache.fetchedAt < GITHUB_CACHE_TTL_MS) {
    res.json({ username: GITHUB_USERNAME, repos: githubCache.repos, cached: true });
    return;
  }

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?per_page=100&type=public&sort=updated`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'nibir-portfolio',
        },
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!response.ok) {
      if (githubCache) {
        res.json({ username: GITHUB_USERNAME, repos: githubCache.repos, cached: true });
        return;
      }
      res.status(502).json({ error: 'Unable to fetch GitHub repositories right now.' });
      return;
    }

    const raw = await response.json();
    if (!Array.isArray(raw)) {
      res.status(502).json({ error: 'Unexpected GitHub response format.' });
      return;
    }

    const repos: CachedGitHubRepo[] = raw
      .filter((r: Record<string, unknown>) => !r?.fork && normalizeSafeUrl(r?.homepage).length > 0)
      .map((r: Record<string, unknown>) => ({
        name: sanitizeText(r?.name, 100),
        description: sanitizeText(r?.description, 400),
        homepage: normalizeSafeUrl(r?.homepage),
        html_url: normalizeSafeUrl(r?.html_url),
        language: sanitizeText(r?.language, 40) || 'Web',
        topics: Array.isArray(r?.topics)
          ? r.topics
              .filter((t): t is string => typeof t === 'string')
              .map((t) => sanitizeText(t, 40))
              .filter(Boolean)
              .slice(0, 6)
          : [],
        stargazers_count: typeof r?.stargazers_count === 'number' ? r.stargazers_count : 0,
        pushed_at: sanitizeText(r?.pushed_at, 40),
      }))
      .filter((r) => Boolean(r.name && r.homepage && r.html_url));

    githubCache = { repos, fetchedAt: now };
    res.json({ username: GITHUB_USERNAME, repos, cached: false });
  } catch (error) {
    console.error('Error fetching GitHub repos:', error);
    if (githubCache) {
      res.json({ username: GITHUB_USERNAME, repos: githubCache.repos, cached: true });
      return;
    }
    res.status(502).json({ error: 'Unable to reach GitHub right now.' });
  }
});

// 5. Cached GitHub Profile & Mastery Proxy (@mahmudnibir)
interface CachedGitHubProfile {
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

let githubProfileCache: { profile: CachedGitHubProfile; fetchedAt: number } | null = null;

app.get('/api/github/profile', async (_req: Request, res: Response) => {
  const now = Date.now();
  if (githubProfileCache && now - githubProfileCache.fetchedAt < GITHUB_CACHE_TTL_MS) {
    res.json({ profile: githubProfileCache.profile, cached: true });
    return;
  }

  try {
    const ghHeaders = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'nibir-portfolio',
    };
    const [userRes, reposRes, socialRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}`, {
        headers: ghHeaders,
        signal: AbortSignal.timeout(8000),
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?per_page=100&type=public&sort=updated`,
        { headers: ghHeaders, signal: AbortSignal.timeout(8000) }
      ),
      fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/social_accounts`, {
        headers: ghHeaders,
        signal: AbortSignal.timeout(8000),
      }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      if (githubProfileCache) {
        res.json({ profile: githubProfileCache.profile, cached: true });
        return;
      }
      res.status(502).json({ error: 'Unable to fetch GitHub profile right now.' });
      return;
    }

    const user = (await userRes.json()) as Record<string, unknown>;
    const repos = (await reposRes.json()) as Array<Record<string, unknown>>;
    const socials = socialRes.ok ? ((await socialRes.json()) as Array<Record<string, unknown>>) : [];

    const own = Array.isArray(repos) ? repos.filter((r) => !r?.fork) : [];
    const langMap = new Map<string, { repos: number; stars: number }>();
    let totalStars = 0;
    let liveApps = 0;

    for (const r of own) {
      const stars = typeof r?.stargazers_count === 'number' ? r.stargazers_count : 0;
      totalStars += stars;
      if (normalizeSafeUrl(r?.homepage)) liveApps += 1;
      const lang = sanitizeText(r?.language, 40);
      if (lang) {
        const cur = langMap.get(lang) || { repos: 0, stars: 0 };
        langMap.set(lang, { repos: cur.repos + 1, stars: cur.stars + stars });
      }
    }

    const languages = Array.from(langMap.entries())
      .map(([name, info]) => ({ name, repos: info.repos, stars: info.stars }))
      .sort((a, b) => b.repos - a.repos || b.stars - a.stars);

    const topStarred = [...own]
      .filter((r) => sanitizeText(r?.name, 100) !== GITHUB_USERNAME)
      .sort((a, b) => {
        const sa = typeof a?.stargazers_count === 'number' ? a.stargazers_count : 0;
        const sb = typeof b?.stargazers_count === 'number' ? b.stargazers_count : 0;
        return sb - sa;
      })
      .slice(0, 7)
      .map((r) => ({
        name: sanitizeText(r?.name, 100),
        stars: typeof r?.stargazers_count === 'number' ? r.stargazers_count : 0,
        language: sanitizeText(r?.language, 40) || 'Web',
        url: normalizeSafeUrl(r?.html_url),
        liveUrl: normalizeSafeUrl(r?.homepage) || undefined,
      }));

    const facebookSocial = socials.find((s) => String(s?.url || '').includes('facebook.com'));
    const fiverrSocial = socials.find((s) => String(s?.url || '').includes('fiverr.com'));
    const createdAt = sanitizeText(user?.created_at, 20);

    const profile: CachedGitHubProfile = {
      login: sanitizeText(user?.login, 60) || GITHUB_USERNAME,
      name: sanitizeText(user?.name, 100) || 'Nibir Mahmud',
      company: sanitizeText(user?.company, 100) || 'Niviron Labs',
      location: sanitizeText(user?.location, 100) || 'Rangpur, Bangladesh',
      bio: sanitizeText(user?.bio, 200) || 'Techy | Game Dev | Student',
      email: 'nibirbbkr@gmail.com',
      avatarUrl: normalizeSafeUrl(user?.avatar_url),
      githubUrl: normalizeSafeUrl(user?.html_url) || `https://github.com/${GITHUB_USERNAME}`,
      websiteUrl: normalizeSafeUrl(user?.blog) || 'https://nibirmahmud.me/',
      facebookUrl: normalizeSafeUrl(facebookSocial?.url) || 'https://www.facebook.com/devnibir',
      fiverrUrl: normalizeSafeUrl(fiverrSocial?.url) || 'https://www.fiverr.com/codepythonics',
      memberSince: createdAt ? createdAt.slice(0, 4) : '2024',
      publicRepos: typeof user?.public_repos === 'number' ? user.public_repos : own.length,
      originalRepos: own.length,
      liveApps,
      followers: typeof user?.followers === 'number' ? user.followers : 0,
      totalStars,
      languages,
      topStarred,
    };

    githubProfileCache = { profile, fetchedAt: now };
    res.json({ profile, cached: false });
  } catch (error) {
    console.error('Error fetching GitHub profile:', error);
    if (githubProfileCache) {
      res.json({ profile: githubProfileCache.profile, cached: true });
      return;
    }
    res.status(502).json({ error: 'Unable to reach GitHub right now.' });
  }
});

// Return 404 JSON for unknown API routes
app.all(/^\/api\/.*/, (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

const DEFAULT_OG_ORIGIN = 'https://ais-pre-ms2a6xhsjf7nijpfslbvrq-10952165035.asia-southeast1.run.app';
const SAFE_HOST_RE = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/;

function isKnownSpaPath(rawPath: string): boolean {
  const clean = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;
  if (clean === '/' || clean === '/index.html') return true;
  if (clean === '/blog' || clean === '/projects' || clean === '/admin') return true;
  if (/^\/blog\/[^/]+$/.test(clean)) return true;
  if (/^\/projects\/[^/]+$/.test(clean)) return true;
  if (clean.startsWith('/admin/')) return true;
  return false;
}

function isDevInternalOrAsset(rawPath: string): boolean {
  return (
    rawPath.startsWith('/@') ||
    rawPath.startsWith('/src/') ||
    rawPath.startsWith('/node_modules/') ||
    rawPath.startsWith('/components/') ||
    rawPath.startsWith('/contexts/') ||
    rawPath.startsWith('/data/') ||
    rawPath.startsWith('/services/') ||
    rawPath.startsWith('/styles/') ||
    rawPath.startsWith('/utils/') ||
    rawPath.includes('.')
  );
}

function resolvePublicOrigin(req: Request): string {
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  const proto = forwardedProto === 'https' || forwardedProto === 'http' ? forwardedProto : req.protocol;
  const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();

  if (rawHost && SAFE_HOST_RE.test(rawHost) && (proto === 'https' || proto === 'http')) {
    return `${proto}://${rawHost}`;
  }

  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // Fall through to default origin
    }
  }

  return DEFAULT_OG_ORIGIN;
}

function injectSocialOrigin(html: string, req: Request): string {
  const origin = resolvePublicOrigin(req);
  if (origin === DEFAULT_OG_ORIGIN) return html;
  return html.replaceAll(DEFAULT_OG_ORIGIN, origin);
}

async function startServer(): Promise<void> {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.get(/.*/, async (req: Request, res: Response, next) => {
      if (isDevInternalOrAsset(req.path)) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const status = isKnownSpaPath(req.path) ? 200 : 404;
        res
          .status(status)
          .setHeader('Content-Type', 'text/html; charset=utf-8')
          .send(injectSocialOrigin(transformed, req));
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const indexHtml = fs.readFileSync(path.join(distPath, 'index.html'), 'utf-8');
    app.use(express.static(distPath, { index: false }));
    app.get(/.*/, (req: Request, res: Response) => {
      const status = isKnownSpaPath(req.path) ? 200 : 404;
      res
        .status(status)
        .setHeader('Content-Type', 'text/html; charset=utf-8')
        .send(injectSocialOrigin(indexHtml, req));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
