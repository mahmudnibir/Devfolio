import React, { useContext } from 'react';
import { DataContext } from '../../contexts/DataContext';
import { CodeBracketIcon, BriefcaseIcon, SparklesIcon, DocumentTextIcon, PencilSquareIcon } from '../IconComponents';

interface DashboardProps {
    setActiveTab: (tab: string) => void;
}

// FIX: Update the `icon` prop type to be more specific. `React.ReactElement` is too generic
// and doesn't inform TypeScript that the component accepts a `className` prop,
// which is needed for `React.cloneElement`.
const StatCard: React.FC<{ title: string, value: number, icon: React.ReactElement<{ className?: string }> }> = ({ title, value, icon }) => (
    <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200 flex items-center space-x-4">
        <div className="p-3 bg-amber-100 rounded-full">
            {React.cloneElement(icon, { className: "w-6 h-6 text-amber-600" })}
        </div>
        <div>
            <p className="text-3xl font-bold text-stone-800">{value}</p>
            <p className="text-sm font-medium text-stone-500">{title}</p>
        </div>
    </div>
);

const QuickActionButton: React.FC<{ label: string, onClick: () => void }> = ({ label, onClick }) => (
    <button
        onClick={onClick}
        className="w-full text-left px-4 py-3 bg-cream-100 hover:bg-cream-200 border border-cream-200 rounded-lg transition-colors duration-200"
    >
        <span className="font-semibold text-stone-700">{label}</span>
    </button>
);


const Dashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
    const { data } = useContext(DataContext);

    const stats = [
        { title: 'Projects', value: data.projects.length, icon: <CodeBracketIcon /> },
        { title: 'Blog Posts', value: data.blogPosts.length, icon: <DocumentTextIcon /> },
        { title: 'Experience Roles', value: data.experiences.length, icon: <BriefcaseIcon /> },
        { title: 'Skills', value: data.skills.length, icon: <SparklesIcon /> },
    ];
    
  return (
    <div>
      <h1 className="text-3xl font-bold text-stone-800 mb-6">Dashboard</h1>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {stats.map(stat => (
              <StatCard key={stat.title} {...stat} />
          ))}
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        <div>
            <h2 className="text-xl font-semibold mb-4 text-stone-700">Quick Actions</h2>
            <div className="space-y-4">
                <QuickActionButton label="Add a New Project" onClick={() => setActiveTab('projects')} />
                <QuickActionButton label="Write a New Blog Post" onClick={() => setActiveTab('blog')} />
                <QuickActionButton label="Update My Experience" onClick={() => setActiveTab('experience')} />
            </div>
        </div>

        <div>
            <h2 className="text-xl font-semibold mb-4 text-stone-700">Welcome!</h2>
            <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200">
                <p className="text-stone-600">
                    This is your portfolio's command center. Use the sidebar to navigate and manage all the content on your website.
                </p>
                <p className="mt-4 text-stone-600">
                    All changes are saved automatically to your browser's local storage.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;