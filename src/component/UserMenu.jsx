

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModel';
const UserMenu = () => {
  const { user, logout } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout(); // Call the logout function from context
    setShowMenu(false);
    
    // Optional: Show a success message
    console.log('Logged out successfully');
    
    // Redirect to home or refresh page
    window.location.href = '/'; // This will refresh and go to home
  };

  if (!user) {
    return (
      <>
        <button
          onClick={() => setShowAuthModal(true)}
          className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 px-4 py-2 rounded-lg text-white font-semibold transition flex items-center gap-2"
        >
          <span>👤</span> Login / Register
        </button>

        <AuthModal 
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
        />
      </>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg transition border border-gray-200"
      >
        <img 
          src={user.avatar || `https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff`}
          alt={user.username}
          className="w-8 h-8 rounded-full"
          onError={(e) => {
            e.target.src = `https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff`;
          }}
        />
        <span className="font-medium text-gray-700">{user.username}</span>
        <span className="text-gray-400 text-xs">▼</span>
      </button>

      {showMenu && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg py-2 border border-gray-200 z-50">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm text-gray-500">Signed in as</p>
            <p className="font-medium text-gray-800 truncate">{user.email}</p>
          </div>
          
          <button
            onClick={() => {
              // Navigate to profile
              setShowMenu(false);
              // You can add navigation logic here
              console.log('Navigate to profile');
            }}
            className="w-full text-left px-4 py-2 hover:bg-gray-50 transition flex items-center gap-2 text-gray-700"
          >
            <span>👤</span> Profile
          </button>
          
          <button
            onClick={() => {
              // Navigate to my memes
              setShowMenu(false);
              // You can add navigation logic here
              console.log('Navigate to my memes');
            }}
            className="w-full text-left px-4 py-2 hover:bg-gray-50 transition flex items-center gap-2 text-gray-700"
          >
            <span>🎨</span> My Memes
          </button>
          
          <button
            onClick={() => {
              // Navigate to settings
              setShowMenu(false);
              // You can add navigation logic here
              console.log('Navigate to settings');
            }}
            className="w-full text-left px-4 py-2 hover:bg-gray-50 transition flex items-center gap-2 text-gray-700"
          >
            <span>⚙️</span> Settings
          </button>
          
          <div className="border-t border-gray-100 my-1"></div>
          
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2 hover:bg-red-50 transition flex items-center gap-2 text-red-600"
          >
            <span>🚪</span> Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;