
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import ContentEditor from './ContentEditor';
import ProjectEditor from './ProjectEditor';
import ExperienceEditor from './ExperienceEditor';
import SkillEditor from './SkillEditor';
import TestimonialEditor from './TestimonialEditor';
import BlogEditor from './BlogEditor';

const AdminLayout: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'content':
        return <ContentEditor />;
      case 'projects':
        return <ProjectEditor />;
      case 'experience':
        return <ExperienceEditor />;
      case 'skills':
        return <SkillEditor />;
      case 'testimonials':
        return <TestimonialEditor />;
      case 'blog':
        return <BlogEditor />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-cream-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-10 overflow-y-auto">
        {renderContent()}
      </main>
    </div>
  );
};

export default AdminLayout;
