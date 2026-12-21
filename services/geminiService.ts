import type { ProjectIdea, PortfolioData, ChatMessage } from '../types';

export const generateBio = async (keywords: string): Promise<string> => {
  try {
    const response = await fetch('/api/gemini/bio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keywords }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return data.error || 'An error occurred while generating the bio.';
    }

    return data.text;
  } catch (error) {
    console.error('Error generating bio:', error);
    return 'An error occurred while generating the bio.';
  }
};

export const generateProjectIdea = async (keywords: string): Promise<ProjectIdea> => {
  const response = await fetch('/api/gemini/project-idea', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ keywords }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Failed to generate a project idea. Please try different keywords.');
  }

  return data as ProjectIdea;
};

export const getChatbotResponse = async (
  history: ChatMessage[],
  newUserMessage: string,
  portfolioData: PortfolioData
): Promise<{ text: string; action?: ChatMessage['action'] }> => {
  try {
    const response = await fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        history: history.slice(-12).map(({ sender, text }) => ({ sender, text })),
        newUserMessage,
        portfolioData: {
          content: {
            hero: {
              name: portfolioData.content.hero.name,
              subtitle: portfolioData.content.hero.subtitle,
            },
            about: {
              p1: portfolioData.content.about.p1,
              p2: portfolioData.content.about.p2,
            },
          },
          skills: portfolioData.skills.map((s) => ({ name: s.name })),
          experiences: portfolioData.experiences.map((e) => ({ role: e.role, company: e.company })),
          projects: portfolioData.projects.map((p) => ({ title: p.title })),
        },
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { text: data.error || "Sorry, I'm having a little trouble connecting. Please try again in a moment." };
    }

    return { text: data.text, action: data.action };
  } catch (error) {
    console.error('Error with chatbot:', error);
    return { text: "Sorry, I'm having a little trouble connecting. Please try again in a moment." };
  }
};