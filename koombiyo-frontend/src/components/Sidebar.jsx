import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, PlusCircle, LogOut, Flame } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useTheme } from '../context/ThemeContext';
import { Search } from 'lucide-react';


const nav = [
  { to: '/overview', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/sellers', label: 'All Sellers', icon: Users },
  { to: '/hot-leads', label: 'Hot Leads', icon: Flame },
  { to: '/scraping', label: 'Lead Scraper', icon: Search },  // Add this line
  { to: '/add', label: 'Add Seller', icon: PlusCircle },
];

function Sidebar() {
  const { pathname } = useLocation();
  const { darkMode } = useTheme();
  
  const handleLogout = () => {
    sessionStorage.removeItem('koombiyo_token');
    window.location.href = '/';
  };
  
  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white dark:bg-dark-card shadow-lg flex flex-col z-20">
      <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-dark-border">
        <div className="text-2xl font-bold text-orange-500">Koombiyo</div>
        <ThemeToggle />
      </div>
      
      <nav className="flex-1 py-4 overflow-y-auto">
        {nav.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.to || pathname.startsWith(item.to + '/');
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 mx-3 px-4 py-3 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-orange-900/30 transition ${
                isActive ? 'bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400' : ''
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-gray-200 dark:border-dark-border">
        <button
          className="flex items-center gap-3 w-full px-4 py-3 bg-gray-100 dark:bg-dark-bg hover:bg-gray-200 dark:hover:bg-dark-hover text-gray-700 dark:text-gray-300 rounded-lg transition"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;