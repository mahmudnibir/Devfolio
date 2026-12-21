

export type ProjectDisplayType = 'image' | 'live-demo' | 'live-preview';

export interface CaseStudy {
  problem: string;
  process: string;
  challenges: string;
  solution: string;
}

export interface Project {
  id: string;
  slug: string; // For URL routing to case studies
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  liveUrl?: string;
  repoUrl: string;
  caseStudy?: CaseStudy;
  iframeUrl?: string;
  displayType?: ProjectDisplayType;
  stars?: number;
  language?: string;
  updatedAt?: string;
  isGitHub?: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
  tasks: string[];
}

export interface Skill {
  id: string;
  name: string;
  iconSource: string; // Can be a predefined name or a URL
  description: string;
  details: string[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  title: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string; // Markdown content
  tags: string[];
  imageUrl: string;
  publishedDate: string;
}

export interface EditableContent {
  hero: {
    greeting: string;
    name: string;
    title: string;
    subtitle: string;
  },
  about: {
    p1: string;
    p2: string;
    story: string;
    profileImageUrl: string;
  },
  contact: {
    email: string;
    github: string;
    linkedin?: string;
    facebook?: string;
    website?: string;
    fiverr: string;
  }
}

export interface ProjectIdea {
  title: string;
  description: string;
  technologies: string[];
}

export interface ChatMessage {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  isTyping?: boolean;
  action?: {
    type: 'contact' | 'scroll';
    label: string;
    payload?: string; // e.g., '#projects' for scroll
  };
  suggestions?: string[];
  suggestionsUsed?: boolean;
}

export interface VisitorData {
  count: number;
  locations: { id: number; top: string; left: string; }[];
}

// FIX: Add UseItem interface to define the shape of data for the /uses page.
export interface UseItem {
  id: string;
  name: string;
  description: string;
  category: 'Hardware' | 'Software' | 'Developer Tools' | 'Productivity';
}

export interface PortfolioData {
  projects: Project[];
  experiences: ExperienceItem[];
  skills: Skill[];
  testimonials: Testimonial[];
  blogPosts: BlogPost[];
  content: EditableContent;
  visitorData: VisitorData;
  // FIX: Add usesItems to the PortfolioData interface.
  usesItems: UseItem[];
}