import React, { useState } from 'react';
import { Menu, X, Phone, MessageCircle, ChevronDown } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import logo from "../../data/francis.png"

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [parishGroupsDropdownOpen, setParishGroupsDropdownOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const closeAllDropdowns = () => {
    setAboutDropdownOpen(false);
    setParishGroupsDropdownOpen(false);
  };

  const handleLinkClick = () => {
    setIsMenuOpen(false);
    closeAllDropdowns();
  };

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-4" onClick={handleLinkClick}>
            <div className="w-24 h-24 md:w-24 md:h-24 rounded-full overflow-hidden flex items-center justify-center">
              <img 
                src={logo}
                alt="St. Francis Catholic Church Logo" 
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-amber-800">St. Francis Catholic Church</h1>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" className={`font-medium ${isActive('/') ? 'text-amber-800' : 'text-gray-700 hover:text-amber-800'}`} onClick={closeAllDropdowns}>Home</Link>

            <div className="relative">
              <button 
                className={`font-medium flex items-center space-x-1 ${isActive('/about') || isActive('/contact') || isActive('/gallery') ? 'text-amber-800' : 'text-gray-700 hover:text-amber-800'}`}
                onClick={() => {
                  setAboutDropdownOpen(!aboutDropdownOpen);
                  setParishGroupsDropdownOpen(false);
                }}
              >
                <span>About</span>
                <ChevronDown size={16} className={`transform transition-transform ${aboutDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {aboutDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-2 z-10">
                  <Link to="/about/parish-history" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-800" onClick={closeAllDropdowns}>Parish History</Link>
                  <Link to="/gallery" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-800" onClick={closeAllDropdowns}>Gallery</Link>
                </div>
              )}
            </div>

            <Link to="/parish-groups/societies" className={`font-medium ${isActive('/departments') ? 'text-amber-800' : 'text-gray-700 hover:text-amber-800'}`} onClick={closeAllDropdowns}>Departments</Link>

            <div className="relative">
              <button 
                className={`font-medium flex items-center space-x-1 ${isActive('/events') || isActive('/blog') || isActive('/donation') ? 'text-amber-800' : 'text-gray-700 hover:text-amber-800'}`}
                onClick={() => {
                  setParishGroupsDropdownOpen(false);
                  setAboutDropdownOpen(false);
                }}
              >
                <span>More</span>
                <ChevronDown size={16} />
              </button>
              
              <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-2 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                <Link to="/events" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-800" onClick={closeAllDropdowns}>Events</Link>
                <Link to="/blog" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-800" onClick={closeAllDropdowns}>Blog</Link>
                <Link to="/donation" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-800" onClick={closeAllDropdowns}>Donation</Link>
              </div>
            </div>
          </nav>

          <button
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden mt-4 py-4 border-t">
            <nav className="flex flex-col space-y-4">
              <Link to="/" onClick={handleLinkClick} className={`text-left font-medium ${isActive('/') ? 'text-amber-800' : 'text-gray-700 hover:text-amber-800'}`}>Home</Link>

              <div>
                <button 
                  className={`text-left font-medium flex items-center justify-between w-full ${isActive('/about') || isActive('/contact') || isActive('/gallery') ? 'text-amber-800' : 'text-gray-700 hover:text-amber-800'}`}
                  onClick={() => setAboutDropdownOpen(!aboutDropdownOpen)}
                >
                  <span>About</span>
                  <ChevronDown size={16} className={`transform transition-transform ${aboutDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {aboutDropdownOpen && (
                  <div className="pl-4 mt-2 space-y-2">
                    <Link to="/about" onClick={handleLinkClick} className="block text-sm text-gray-600 hover:text-amber-800">Parish History</Link>
                    <Link to="/gallery" onClick={handleLinkClick} className="block text-sm text-gray-600 hover:text-amber-800">Gallery</Link>
                  </div>
                )}
              </div>

              <Link to="/parish-groups/societies" onClick={handleLinkClick} className={`text-left font-medium ${isActive('/departments') ? 'text-amber-800' : 'text-gray-700 hover:text-amber-800'}`}>Parish Groups</Link>
              <Link to="/events" onClick={handleLinkClick} className={`text-left font-medium ${isActive('/events') ? 'text-amber-800' : 'text-gray-700 hover:text-amber-800'}`}>Events</Link>
              <Link to="/blog" onClick={handleLinkClick} className={`text-left font-medium ${isActive('/blog') ? 'text-amber-800' : 'text-gray-700 hover:text-amber-800'}`}>Blog</Link>
              <Link to="/donation" onClick={handleLinkClick} className={`text-left font-medium ${isActive('/donation') ? 'text-amber-800' : 'text-gray-700 hover:text-amber-800'}`}>Donation</Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;