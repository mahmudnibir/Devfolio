import React, { useContext, useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, Star } from 'lucide-react';
import { DataContext } from '../contexts/DataContext';
import { Project } from '../types';
import Header from './Header';
import Footer from './Footer';
import Link from './Link';
import NotFoundPage from './NotFoundPage';
import { GitHubIcon } from './IconComponents';

interface ProjectCaseStudyPageProps {
  slug: string;
}

const ProjectCaseStudyPage: React.FC<ProjectCaseStudyPageProps> = ({ slug }) => {
  const { data } = useContext(DataContext);
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    const foundProject = data.projects.find((p) => p.slug === slug) || null;
    setProject(foundProject);
    if (foundProject) {
      document.title = `${foundProject.title} | Nibir Mahmud`;
    }
    window.scrollTo(0, 0);
  }, [slug, data.projects]);

  if (!project || !project.caseStudy) {
    return (
      <NotFoundPage
        path={`/projects/${slug}`}
        heading="Project Not Found"
        message="We couldn't find that case study. Browse the Live Projects grid to explore all 23 deployed repositories."
      />
    );
  }

  const { title, imageUrl, liveUrl, repoUrl, tags, caseStudy, stars, language } = project;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 sm:px-6 md:px-12 py-10 sm:py-16 md:py-20">
        <article
          data-xray-component="ProjectCaseStudyPage"
          data-xray-file="components/ProjectCaseStudyPage.tsx"
          data-xray-note="Clean-URL case study layout (2/3 prose narrative + 1/3 sticky project link rail)."
          className="max-w-4xl mx-auto min-w-0"
        >
          <header className="mb-8 sm:mb-10">
            <Link
              to="/#projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:underline mb-4 whitespace-nowrap min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Projects</span>
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-stone-800 break-words">{title}</h1>
              {typeof stars === 'number' && stars > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-cream-100 border border-stone-900 font-xray-mono text-xs font-bold text-stone-800 tabular-nums">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  {stars}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {language && (
                <span className="bg-amber-500/20 text-amber-800 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap">
                  {language}
                </span>
              )}
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-cream-200 text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap"
                >
                  {tag}
                </span>
              ))}
            </div>
          </header>

          {imageUrl && (
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-auto max-h-[480px] object-cover rounded-lg border-2 border-stone-900 mb-8 sm:mb-10"
            />
          )}

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="md:col-span-2 space-y-8 min-w-0">
              <div>
                <h2 className="text-2xl font-bold text-stone-800 border-b-2 border-amber-500 pb-2 mb-3">
                  The Problem
                </h2>
                <p className="text-stone-700 leading-relaxed">{caseStudy.problem}</p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-stone-800 border-b-2 border-amber-500 pb-2 mb-3">
                  My Process
                </h2>
                <p className="text-stone-700 leading-relaxed">{caseStudy.process}</p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-stone-800 border-b-2 border-amber-500 pb-2 mb-3">
                  Challenges &amp; Solutions
                </h2>
                <p className="text-stone-700 leading-relaxed">{caseStudy.challenges}</p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-stone-800 border-b-2 border-amber-500 pb-2 mb-3">
                  The Outcome
                </h2>
                <p className="text-stone-700 leading-relaxed">{caseStudy.solution}</p>
              </div>
            </div>
            <aside className="md:col-span-1">
              <div className="sticky top-28 bg-cream-100 p-6 rounded-lg border-2 border-stone-900 space-y-3">
                <h3 className="text-base font-bold mb-2 text-stone-800">Project Links</h3>
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-amber-500 text-white font-semibold py-2.5 px-4 rounded-md hover:bg-amber-600 transition-colors whitespace-nowrap"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-stone-800 text-white font-semibold py-2.5 px-4 rounded-md hover:bg-stone-900 transition-colors whitespace-nowrap"
                >
                  <GitHubIcon className="w-4 h-4" />
                  <span>GitHub Repo</span>
                </a>
              </div>
            </aside>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default ProjectCaseStudyPage;