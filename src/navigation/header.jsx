import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import logo from "../../data/francis.png";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setAboutDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeAllDropdowns = () => {
    setAboutDropdownOpen(false);
  };

  const handleLinkClick = () => {
    setIsMenuOpen(false);
    closeAllDropdowns();
  };

  const navLinkClass = (active) =>
    `text-sm font-medium transition-colors ${
      active ? 'text-amber-800 font-semibold' : 'text-gray-700 hover:text-amber-800'
    }`;

  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-amber-100 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex justify-between items-center gap-4">
          <Link to="/" className="flex items-center space-x-3 shrink-0" onClick={handleLinkClick}>
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border border-amber-200 shadow-sm flex items-center justify-center bg-amber-50">
              <img
                src={logo}
                alt="St. Francis Catholic Church Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-amber-900 leading-tight font-serif">
                St. Francis Catholic Church
              </h1>
              <p className="text-xs text-amber-700/80 hidden sm:block">Oregun, Ikeja, Lagos</p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center space-x-7">
            <Link to="/" className={navLinkClass(isActive('/'))} onClick={closeAllDropdowns}>
              Home
            </Link>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                className={`text-sm font-medium flex items-center space-x-1 transition-colors ${
                  isActive('/about') || isActive('/gallery')
                    ? 'text-amber-800 font-semibold'
                    : 'text-gray-700 hover:text-amber-800'
                }`}
                onClick={() => setAboutDropdownOpen((prev) => !prev)}
              >
                <span>About</span>
                <ChevronDown
                  size={15}
                  className={`transform transition-transform duration-200 ${
                    aboutDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {aboutDropdownOpen && (
                <div className="absolute top-full left-0 mt-3 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1.5 z-20">
                  <Link
                    to="/about"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-900"
                    onClick={closeAllDropdowns}
                  >
                    Parish History
                  </Link>
                  <Link
                    to="/gallery"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-900"
                    onClick={closeAllDropdowns}
                  >
                    Photo Gallery
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/parish-groups/societies"
              className={navLinkClass(isActive('/parish-groups/societies'))}
              onClick={closeAllDropdowns}
            >
              Societies
            </Link>
            <Link to="/events" className={navLinkClass(isActive('/events'))} onClick={closeAllDropdowns}>
              Events
            </Link>
            <Link to="/blog" className={navLinkClass(isActive('/blog'))} onClick={closeAllDropdowns}>
              Blog
            </Link>
            <Link to="/donation" className={navLinkClass(isActive('/donation'))} onClick={closeAllDropdowns}>
              Donate
            </Link>
            <Link
              to="/contact"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-800 text-white hover:bg-amber-900 transition-colors shadow-sm"
              onClick={closeAllDropdowns}
            >
              Contact & Prayer
            </Link>
          </nav>

          <button
            type="button"
            className="lg:hidden p-2 rounded-md text-gray-700 hover:bg-amber-50 hover:text-amber-900 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 pb-2 border-t border-amber-100">
            <nav className="flex flex-col space-y-3">
              <Link to="/" onClick={handleLinkClick} className={navLinkClass(isActive('/'))}>
                Home
              </Link>

              <div>
                <button
                  type="button"
                  className={`text-sm font-medium flex items-center justify-between w-full ${
                    isActive('/about') || isActive('/gallery')
                      ? 'text-amber-800 font-semibold'
                      : 'text-gray-700 hover:text-amber-800'
                  }`}
                  onClick={() => setAboutDropdownOpen(!aboutDropdownOpen)}
                >
                  <span>About</span>
                  <ChevronDown
                    size={16}
                    className={`transform transition-transform ${aboutDropdownOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {aboutDropdownOpen && (
                  <div className="pl-4 mt-2 space-y-2 border-l-2 border-amber-200">
                    <Link
                      to="/about"
                      onClick={handleLinkClick}
                      className="block text-sm text-gray-600 hover:text-amber-800"
                    >
                      Parish History
                    </Link>
                    <Link
                      to="/gallery"
                      onClick={handleLinkClick}
                      className="block text-sm text-gray-600 hover:text-amber-800"
                    >
                      Photo Gallery
                    </Link>
                  </div>
                )}
              </div>

              <Link
                to="/parish-groups/societies"
                onClick={handleLinkClick}
                className={navLinkClass(isActive('/parish-groups/societies'))}
              >
                Societies
              </Link>
              <Link to="/events" onClick={handleLinkClick} className={navLinkClass(isActive('/events'))}>
                Events
              </Link>
              <Link to="/blog" onClick={handleLinkClick} className={navLinkClass(isActive('/blog'))}>
                Blog
              </Link>
              <Link to="/donation" onClick={handleLinkClick} className={navLinkClass(isActive('/donation'))}>
                Donate
              </Link>
              <Link
                to="/contact"
                onClick={handleLinkClick}
                className="inline-block text-center px-4 py-2 rounded-lg text-sm font-semibold bg-amber-800 text-white hover:bg-amber-900 transition-colors"
              >
                Contact & Prayer
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;