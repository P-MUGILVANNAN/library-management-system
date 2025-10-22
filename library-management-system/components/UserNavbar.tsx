import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

interface UserNavbarProps {
  toggleSidebar: () => void;
}

const UserNavbar: React.FC<UserNavbarProps> = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname.split('/').pop() || 'dashboard';
    if (path === 'my-books') return 'My Books';
    return path.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  return (
    <header className="bg-white dark:bg-gray-800 shadow-md p-4 flex justify-between items-center z-10">
      <div className="flex items-center">
         <button onClick={toggleSidebar} className="text-gray-500 dark:text-gray-300 focus:outline-none md:hidden mr-4">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path>
            </svg>
         </button>
        <h1 className="text-xl font-semibold text-gray-700 dark:text-gray-200">{getPageTitle()}</h1>
      </div>
      <div className="flex items-center space-x-4">
        <span className="hidden sm:inline text-gray-600 dark:text-gray-300">Welcome, {user?.name || 'Guest'}</span>
        <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white font-bold">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
};

export default UserNavbar;
