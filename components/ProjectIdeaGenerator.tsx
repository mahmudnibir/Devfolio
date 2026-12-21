import React, { useState, useCallback } from 'react';
import Section from './Section';
import { generateProjectIdea } from '../services/geminiService';
import { LightBulbIcon } from './IconComponents';
import { ProjectIdea } from '../types';

const ProjectIdeaGenerator: React.FC = () => {
  const [keywords, setKeywords] = useState('React, real-time, maps');
  const [idea, setIdea] = useState<ProjectIdea | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = useCallback(async () => {
    if (!keywords.trim()) {
      setError('Please enter some keywords.');
      return;
    }
    setIsLoading(true);
    setError('');
    setIdea(null);
    try {
      const generatedIdea = await generateProjectIdea(keywords);
      setIdea(generatedIdea);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [keywords]);

  return (
    <Section id="generator" title="AI Project Idea Generator" icon={<LightBulbIcon />}>
      <div className="max-w-3xl mx-auto text-center">
        <p className="mb-8 text-lg">
          Stuck on what to build next? Enter a few keywords and let Gemini spark your creativity!
        </p>
        <div className="bg-white dark:bg-slate-800/50 p-8 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 w-full">
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="e.g., Python, data visualization, social media"
              className="flex-grow form-input py-3"
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="bg-sky-500 text-white font-semibold py-3 px-6 rounded-md hover:bg-sky-600 transition-all duration-300 disabled:bg-slate-500 dark:disabled:bg-slate-600 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-sky-500/30 transform hover:-translate-y-0.5"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
              ) : (
                'Generate Idea'
              )}
            </button>
          </div>
          {error && <p className="text-red-500 dark:text-red-400 mt-4 text-sm">{error}</p>}
          
          {idea && (
            <div className="mt-8 p-6 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-left animate-fade-in-up">
              <h4 className="text-xl font-bold text-sky-500 dark:text-sky-400 mb-3">{idea.title}</h4>
              <p className="text-slate-600 dark:text-slate-300 mb-4">{idea.description}</p>
              <div className="flex flex-wrap gap-2">
                {idea.technologies.map((tech) => (
                  <span key={tech} className="bg-sky-500/10 text-sky-500 dark:text-sky-400 text-xs font-semibold px-2.5 py-1 rounded-full">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
};

export default ProjectIdeaGenerator;