import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { getCurrentSession, logout } from '../utils/auth.js';
import Avatar from './Avatar.jsx';

/**
 * Authenticated navigation bar with role-based links.
 * Displays WriteSpace logo, navigation links based on user role,
 * active link highlighting, avatar chip with display name, and logout dropdown.
 * Mobile hamburger toggle implemented with React useState.
 * @returns {JSX.Element} The rendered authenticated navbar.
 */
function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const session = getCurrentSession();

  if (!session) {
    return null;
  }

  const isAdmin = session.role === 'admin';

  const navLinks = isAdmin
    ? [
        { to: '/admin/dashboard', label: 'All Blogs' },
        { to: '/write', label: 'Write' },
        { to: '/admin/users', label: 'Users' },
      ]
    : [
        { to: '/dashboard', label: 'All Blogs' },
        { to: '/write', label: 'Write' },
      ];

  /**
   * Determines if a given path is the active route.
   * @param {string} path - The path to check.
   * @returns {boolean} Whether the path matches the current location.
   */
  function isActive(path) {
    return location.pathname === path;
  }

  /**
   * Handles user logout and redirects to login page.
   * @returns {void}
   */
  function handleLogout() {
    logout();
    setDropdownOpen(false);
    navigate('/login');
  }

  function toggleMobileMenu() {
    setMobileMenuOpen((prev) => !prev);
  }

  function toggleDropdown() {
    setDropdownOpen((prev) => !prev);
  }

  return (
    <nav className="bg-white shadow-sm border-b border-surface-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to={isAdmin ? '/admin/dashboard' : '/dashboard'} className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-primary-600">✍️ WriteSpace</span>
            </Link>

            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(link.to)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-3">
            <div className="relative">
              <button
                type="button"
                onClick={toggleDropdown}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-lg hover:bg-surface-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                <Avatar role={session.role} size="sm" />
                <span className="text-sm font-medium text-surface-700">{session.displayName}</span>
                <svg
                  className={`w-4 h-4 text-surface-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-surface-200 py-1 z-50">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-surface-700 hover:bg-surface-100 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="md:hidden">
            <button
              type="button"
              onClick={toggleMobileMenu}
              className="inline-flex items-center justify-center p-2 rounded-lg text-surface-500 hover:text-surface-700 hover:bg-surface-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-surface-200">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.to)
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="border-t border-surface-200 px-4 py-3">
            <div className="flex items-center space-x-3 mb-3">
              <Avatar role={session.role} size="sm" />
              <span className="text-sm font-medium text-surface-700">{session.displayName}</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-surface-600 hover:bg-surface-100 hover:text-surface-900 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;