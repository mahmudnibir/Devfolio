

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
        className={`shrink-0 md:w-full text-left px-3.5 md:px-4 py-2.5 min-h-[40px] text-sm font-medium rounded-lg transition-colors duration-200 flex items-center whitespace-nowrap ${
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
    <aside className="w-full md:w-64 shrink-0 bg-cream-100 p-3 sm:p-4 flex flex-col justify-between shadow-sm md:shadow-lg border-b md:border-b-0 md:border-r border-cream-200">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3 md:mb-6 px-1 md:p-2">
            <Link to="/" className="text-lg md:text-xl font-bold text-stone-800 whitespace-nowrap">
                <span className="text-amber-600">{'<'}</span>
                AdminPanel
                <span className="text-amber-600">{' />'}</span>
            </Link>
            <div className="flex items-center gap-2 md:hidden">
              <Link
                to="/"
                className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg border border-cream-300 text-stone-700 hover:bg-cream-200 whitespace-nowrap"
              >
                Site
              </Link>
              <button
                onClick={logout}
                className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg border border-cream-300 text-stone-700 hover:bg-cream-200 whitespace-nowrap"
              >
                Logout
              </button>
            </div>
        </div>
        <div className="hidden md:block mb-4 pb-4 border-b border-cream-200">
            <Link 
                to="/" 
                className="w-full text-left px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 flex items-center text-stone-600 hover:bg-cream-200 hover:text-stone-800"
            >
                <EyeIcon />
                View Site
            </Link>
        </div>
        <nav className="flex md:flex-col gap-1.5 md:gap-0 md:space-y-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
            {navItems.map(item => (
                <NavItem key={item.name} tabName={item.name} label={item.label} icon={item.icon} activeTab={activeTab} setActiveTab={setActiveTab} />
            ))}
        </nav>
      </div>
      <div className="hidden md:block pt-4 border-t border-cream-200">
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