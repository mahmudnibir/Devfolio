import React, { createContext, useState, useEffect } from 'react';
import { PortfolioData, VisitorData } from '../types';
import { seedData } from '../data/initialData';
import { INITIAL_GITHUB_PROFILE, type GitHubProfileSnapshot } from '../data/githubProfile';
import { getPortfolioData, savePortfolioData, seedInitialData } from '../services/firebase';

interface DataContextType {
  data: PortfolioData;
  githubProfile: GitHubProfileSnapshot;
  loading: boolean;
  saving: boolean;
  error: string | null;
  updateData: (newData: PortfolioData) => Promise<void>;
  updateVisitorData: (newVisitorData: VisitorData) => void;
}

/**
 * Detects legacy template/placeholder records left over in Firestore so real
 * GitHub-grounded data always replaces fake companies, emails, or testimonials.
 */
function hasPlaceholderData(candidate: PortfolioData): boolean {
  const serialized = JSON.stringify(candidate);
  const markers = [
    'Tech Solutions Inc.',
    'Innovate Co.',
    'Digital Creations',
    'Jane Smith',
    'John Davis',
    'Emily White',
    'hello@nibir.dev',
    'nibir-mahmud',
    'Appalachian Trail',
    'MacBook Pro 16"',
    'e-commerce-platform',
    'Demystifying React Hooks: A Deep Dive',
  ];
  return markers.some((m) => serialized.includes(m));
}

function normalizePortfolioData(fetched: PortfolioData): PortfolioData {
  if (hasPlaceholderData(fetched)) {
    return {
      ...seedData,
      visitorData: fetched.visitorData || seedData.visitorData,
    };
  }
  const seedCoverBySlug = new Map(seedData.blogPosts.map((p) => [p.slug, p.imageUrl]));
  const normalizedBlogs = (fetched.blogPosts || seedData.blogPosts).map((post) => {
    const freshCover = seedCoverBySlug.get(post.slug);
    if (
      freshCover &&
      (!post.imageUrl ||
        /blog_react_pixel|blog_typescript_pixel|proj_dataviz_pixel|proj_chat_pixel|proj_cloud_pixel/.test(
          post.imageUrl
        ))
    ) {
      return { ...post, imageUrl: freshCover };
    }
    return post;
  });

  const sanitizedExperiences = (fetched.experiences || seedData.experiences).filter(
    (exp) => exp.id !== 'exp-fiverr' && !/fiverr|codepythonics/i.test(exp.company || '')
  );
  const rawContact = { ...seedData.content.contact, ...fetched.content?.contact } as Record<string, string | undefined>;
  delete rawContact.fiverr;

  return {
    ...seedData,
    ...fetched,
    experiences: sanitizedExperiences,
    blogPosts: normalizedBlogs,
    content: {
      hero: { ...seedData.content.hero, ...fetched.content?.hero },
      about: { ...seedData.content.about, ...fetched.content?.about },
      contact: rawContact as PortfolioData['content']['contact'],
    },
  };
}

export const DataContext = createContext<DataContextType>({
  data: seedData,
  githubProfile: INITIAL_GITHUB_PROFILE,
  loading: true,
  saving: false,
  error: null,
  updateData: async () => {},
  updateVisitorData: () => {},
});

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioData>(seedData);
  const [githubProfile, setGithubProfile] = useState<GitHubProfileSnapshot>(INITIAL_GITHUB_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let fetchedData = await getPortfolioData();
        if (!fetchedData) {
          await seedInitialData(seedData);
          fetchedData = seedData;
        }
        setData(normalizePortfolioData(fetchedData));
      } catch (err) {
        console.error('Failed to fetch or seed portfolio data:', err);
        setData(seedData);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Sync live GitHub profile & language mastery stats from cached server proxy
  useEffect(() => {
    let active = true;
    const syncProfile = async () => {
      try {
        const res = await fetch('/api/github/profile');
        if (!res.ok) return;
        const payload = (await res.json()) as { profile?: GitHubProfileSnapshot };
        if (active && payload.profile && payload.profile.login) {
          setGithubProfile(payload.profile);
        }
      } catch {
        // Keep verified snapshot silently on network failure
      }
    };
    syncProfile();
    return () => {
      active = false;
    };
  }, []);

  const updateData = async (newData: PortfolioData) => {
    setSaving(true);
    setError(null);
    try {
      await savePortfolioData(newData);
      setData(newData);
    } catch (err) {
      console.error('Failed to save data:', err);
      setError('Failed to save changes. Your security rules might be blocking writes. Please check and try again.');
    } finally {
      setSaving(false);
    }
  };

  const updateVisitorData = (newVisitorData: VisitorData) => {
    const newData = { ...data, visitorData: newVisitorData };
    updateData(newData);
  };

  return (
    <DataContext.Provider
      value={{ data, githubProfile, loading, saving, error, updateData, updateVisitorData }}
    >
      {children}
    </DataContext.Provider>
  );
};
