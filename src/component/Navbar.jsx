import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import AuthModal from "./AuthModel";
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  const { user, logout } = useAuth();

  const handleAuthClick = (mode) => {
    setAuthMode(mode);
    setShowAuthModal(true);
    setOpen(false);
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    setOpen(false);
  };

  return (
    <>
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-blue-500/20  transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <div className="flex items-center gap-2">
              <img src="/log2.png" className="h-8 w-auto" alt="MemeForge Logo" />
              <span className="text-gray-800 font-semibold text-lg tracking-wide hidden sm:block">
                MemeForge
              </span>
            </div>

            {/* Desktop Menu - md and up */}
            <div className="hidden md:flex items-center gap-6 lg:gap-8 text-gray-700 text-base lg:text-lg">
              <a href="#home" className="hover:text-blue-500 transition font-medium">
                Home
              </a>
              <a href="#templates" className="hover:text-blue-500 transition font-medium">
                Templates
              </a>
              <a href="#trending" className="hover:text-blue-500 transition font-medium">
                Trending
              </a>
              
              {/* Desktop Auth Section */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full transition border border-gray-200"
                  >
                    <img 
                      src={user.avatar || `https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff&length=1`}
                      alt={user.username}
                      className="w-8 h-8 rounded-full"
                      onError={(e) => {
                        e.target.src = `https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff&length=1`;
                      }}
                    />
                    <span className="font-medium text-gray-700 max-w-[100px] truncate">
                      {user.username}
                    </span>
                    <span className="text-gray-400 text-xs">▼</span>
                  </button>

                  {/* Desktop User Dropdown Menu */}
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg py-2 border border-gray-200 z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm text-gray-500">Signed in as</p>
                        <p className="font-medium text-gray-800 truncate">{user.email}</p>
                      </div>
                      
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          console.log('Navigate to profile');
                          // Add navigation logic here
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-50 transition flex items-center gap-2 text-gray-700"
                      >
                        <span className="text-lg">👤</span> Profile
                      </button>
                      
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          console.log('Navigate to my memes');
                          // Add navigation logic here
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-50 transition flex items-center gap-2 text-gray-700"
                      >
                        <span className="text-lg">🎨</span> My Memes
                      </button>
                      
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          console.log('Navigate to settings');
                          // Add navigation logic here
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-50 transition flex items-center gap-2 text-gray-700"
                      >
                        <span className="text-lg">⚙️</span> Settings
                      </button>
                      
                      <div className="border-t border-gray-100 my-1"></div>
                      
                      {/* DESKTOP LOGOUT BUTTON */}
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 hover:bg-red-50 transition flex items-center gap-2 text-red-600 font-medium"
                      >
                        <span className="text-lg">🚪</span> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleAuthClick('login')}
                    className="hover:text-blue-500 transition font-medium px-3 py-1.5"
                  >
                    Log in
                  </button>
                  <button
                    onClick={() => handleAuthClick('register')}
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 px-5 py-2 rounded-full text-white text-sm font-medium transition shadow-md hover:shadow-lg"
                  >
                    Sign up
                  </button>
                </div>
              )}
            </div>

            {/* Desktop CTA Button (shown only when logged in) */}
            {user && (
              <div className="hidden md:block">
                <button 
                  onClick={() => document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 px-5 py-2 rounded-full text-white text-sm font-medium transition shadow-md hover:shadow-lg"
                >
                  Create Meme 🚀
                </button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden text-gray-700 text-2xl p-2 hover:bg-gray-100 rounded-lg transition"
              aria-label="Toggle menu"
            >
              {open ? '✕' : '☰'}
            </button>
          </div>

          {/* Mobile Menu */}
          <div
            className={`md:hidden transition-all duration-300 overflow-hidden ${
              open ? "max-h-[600px] opacity-100 mt-4" : "max-h-0 opacity-0"
            }`}
          >
            <div className="flex flex-col gap-3 text-gray-700 text-base pb-4 border-t border-gray-200 pt-4">
              <a 
                href="#home" 
                className="hover:text-blue-500 transition font-medium py-2"
                onClick={() => setOpen(false)}
              >
                🏠 Home
              </a>
              <a 
                href="#templates" 
                className="hover:text-blue-500 transition font-medium py-2"
                onClick={() => setOpen(false)}
              >
                🎯 Templates
              </a>
              <a 
                href="#trending" 
                className="hover:text-blue-500 transition font-medium py-2"
                onClick={() => setOpen(false)}
              >
                📈 Trending
              </a>

              {/* Mobile Auth Section */}
              {user ? (
                <>
                  <div className="flex items-center gap-3 py-3 border-t border-gray-200 mt-2">
                    <img 
                      src={user.avatar || `https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff&length=1`}
                      alt={user.username}
                      className="w-10 h-10 rounded-full"
                      onError={(e) => {
                        e.target.src = `https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff&length=1`;
                      }}
                    />
                    <div>
                      <p className="font-medium text-gray-800">{user.username}</p>
                      <p className="text-sm text-gray-500 truncate max-w-[200px]">{user.email}</p>
                    </div>
                  </div>
                  
                  <button 
                    className="text-left hover:text-blue-500 transition py-2 flex items-center gap-2"
                    onClick={() => setOpen(false)}
                  >
                    <span className="text-lg">👤</span> Profile
                  </button>
                  
                  <button 
                    className="text-left hover:text-blue-500 transition py-2 flex items-center gap-2"
                    onClick={() => setOpen(false)}
                  >
                    <span className="text-lg">🎨</span> My Memes
                  </button>
                  
                  <button 
                    className="text-left hover:text-blue-500 transition py-2 flex items-center gap-2"
                    onClick={() => setOpen(false)}
                  >
                    <span className="text-lg">⚙️</span> Settings
                  </button>
                  
                  {/* MOBILE LOGOUT BUTTON */}
                  <button 
                    onClick={handleLogout}
                    className="text-left text-red-600 hover:text-red-700 transition font-medium py-2 flex items-center gap-2 border-t border-gray-200 mt-2 pt-3"
                  >
                    <span className="text-lg">🚪</span> Logout
                  </button>

                  {/* Mobile CTA */}
                  <button 
                    onClick={() => {
                      document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' });
                      setOpen(false);
                    }}
                    className="mt-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 px-4 py-2 rounded-full text-white text-center font-medium transition"
                  >
                    Create Meme 🚀
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-3 mt-2 border-t border-gray-200 pt-4">
                  <button 
                    onClick={() => {
                      handleAuthClick('login');
                      setOpen(false);
                    }}
                    className="text-left hover:text-blue-500 transition font-medium py-2 flex items-center gap-2"
                  >
                    <span className="text-lg">🔑</span> Log in
                  </button>
                  <button 
                    onClick={() => {
                      handleAuthClick('register');
                      setOpen(false);
                    }}
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 px-4 py-2 rounded-full text-white text-center font-medium transition"
                  >
                    ✨ Sign up
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
      />
    </>
  );
}