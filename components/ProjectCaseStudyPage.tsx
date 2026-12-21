import React, { useContext, useEffect, useState } from 'react';
import { DataContext } from '../contexts/DataContext';
import { Project } from '../types';
import Header from './Header';
import Footer from './Footer';
import Link from './Link';

interface ProjectCaseStudyPageProps {
  slug: string;
}

const ProjectCaseStudyPage: React.FC<ProjectCaseStudyPageProps> = ({ slug }) => {
  const { data } = useContext(DataContext);
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    const foundProject = data.projects.find(p => p.slug === slug) || null;
    setProject(foundProject);
    window.scrollTo(0, 0);
  }, [slug, data.projects]);

  if (!project || !project.caseStudy) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-6 md:px-12 py-20 text-center">
          <h1 className="text-4xl font-bold text-stone-800">Project not found</h1>
          <p className="mt-4">Sorry, we couldn't find the case study you're looking for.</p>
          <Link to="#" className="mt-8 inline-block bg-amber-500 text-white font-semibold py-3 px-6 rounded-md hover:bg-amber-600 transition-all duration-300">
            Back to Home
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const { title, imageUrl, liveUrl, repoUrl, tags, caseStudy } = project;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-6 md:px-12 py-20">
        <article
          data-xray-component="ProjectCaseStudyPage"
          data-xray-file="components/ProjectCaseStudyPage.tsx"
          data-xray-note="Dynamic hash-routed case study layout (2/3 prose narrative + 1/3 sticky project link rail)."
          className="max-w-4xl mx-auto"
        >
          <header className="mb-12">
            <Link to="#projects" className="text-amber-600 hover:underline mb-4 inline-block">&larr; Back to Projects</Link>
            <h1 className="text-4xl md:text-5xl font-extrabold text-stone-800">{title}</h1>
            <div className="flex flex-wrap gap-2 mt-4">
              {tags.map(tag => (
                <span key={tag} className="bg-amber-100 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-full">{tag}</span>
              ))}
            </div>
          </header>
          
          <img src={imageUrl} alt={title} className="w-full h-auto max-h-[500px] object-cover rounded-lg shadow-lg mb-12" />

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="md:col-span-2 prose prose-lg lg:prose-xl max-w-none">
              <div className="mb-10">
                <h2 className="text-2xl font-bold text-stone-700 border-b-2 border-amber-500 pb-2 mb-4">The Problem</h2>
                <p>{caseStudy.problem}</p>
              </div>
              <div className="mb-10">
                <h2 className="text-2xl font-bold text-stone-700 border-b-2 border-amber-500 pb-2 mb-4">My Process</h2>
                <p>{caseStudy.process}</p>
              </div>
              <div className="mb-10">
                <h2 className="text-2xl font-bold text-stone-700 border-b-2 border-amber-500 pb-2 mb-4">Challenges & Solutions</h2>
                <p>{caseStudy.challenges}</p>
              </div>
              <div className="mb-10">
                <h2 className="text-2xl font-bold text-stone-700 border-b-2 border-amber-500 pb-2 mb-4">The Outcome</h2>
                <p>{caseStudy.solution}</p>
              </div>
            </div>
            <aside className="md:col-span-1">
              <div className="sticky top-28 bg-cream-100/50 p-6 rounded-lg border border-cream-200">
                <h3 className="text-lg font-bold mb-4">Project Links</h3>
                <div className="space-y-3">
                  {liveUrl && (
                    <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="block w-full text-center bg-amber-500 text-white font-semibold py-2 px-4 rounded-md hover:bg-amber-600 transition-all duration-300">
                      Live Demo
                    </a>
                  )}
                  <a href={repoUrl} target="_blank" rel="noopener noreferrer" className="block w-full text-center bg-stone-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-stone-700 transition-all duration-300">
                    GitHub Repo
                  </a>
                </div>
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