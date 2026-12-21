

import React from 'react';
import Link from '../Link';
import { 
    DashboardIcon, 
    WrenchScrewdriverIcon, 
    CodeBracketIcon, 
    BriefcaseIcon, 
    SparklesIcon, 
    ChatBubbleLeftRightIcon,
    DocumentTextIcon,
    EyeIcon,
    LogoutIcon,
} from '../IconComponents';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const NavItem: React.FC<{ tabName: string; label: string; icon: React.ReactNode; } & SidebarProps> = ({ tabName, label, icon, activeTab, setActiveTab }) => (
    <button
        onClick={() => setActiveTab(tabName)}
        className={`w-full text-left px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 flex items-center ${
            activeTab === tabName
            ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
            : 'text-stone-600 hover:bg-cream-200 hover:text-stone-800'
        }`}
    >
        {icon}
        {label}
    </button>
);

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { logout } = useAuth();
  const navItems = [
      { name: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
      { name: 'content', label: 'Content', icon: <WrenchScrewdriverIcon /> },
      { name: 'projects', label: 'Projects', icon: <CodeBracketIcon /> },
      { name: 'experience', label: 'Experience', icon: <BriefcaseIcon /> },
      { name: 'skills', label: 'Skills', icon: <SparklesIcon /> },
      { name: 'testimonials', label: 'Testimonials', icon: <ChatBubbleLeftRightIcon /> },
      { name: 'blog', label: 'Blog', icon: <DocumentTextIcon /> },
  ];

  return (
    <aside className="w-64 bg-cream-100 p-4 flex flex-col justify-between shadow-lg border-r border-cream-200">
      <div>
        <div className="flex items-center mb-6 p-2">
            <Link to="#" className="text-xl font-bold text-stone-800">
                <span className="text-amber-600">{'<'}</span>
                AdminPanel
                <span className="text-amber-600">{' />'}</span>
            </Link>
        </div>
        <div className="mb-4 pb-4 border-b border-cream-200">
            <Link 
                to="#" 
                className="w-full text-left px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 flex items-center text-stone-600 hover:bg-cream-200 hover:text-stone-800"
            >
                <EyeIcon />
                View Site
            </Link>
        </div>
        <nav className="space-y-2">
            {navItems.map(item => (
                <NavItem key={item.name} tabName={item.name} label={item.label} icon={item.icon} activeTab={activeTab} setActiveTab={setActiveTab} />
            ))}
        </nav>
      </div>
      <div className="pt-4 border-t border-cream-200">
        <button
          onClick={logout}
          className="w-full text-left px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 flex items-center text-stone-600 hover:bg-cream-200 hover:text-stone-800"
        >
          <LogoutIcon />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;