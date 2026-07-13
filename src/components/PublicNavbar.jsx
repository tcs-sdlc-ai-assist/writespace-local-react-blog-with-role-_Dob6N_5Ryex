import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { getCurrentSession } from '../utils/auth.js';
import Avatar from './Avatar.jsx';

/**
 * Public navigation bar for unauthenticated/public pages.
 * Displays WriteSpace logo, Login and Get Started buttons.
 * If user is already authenticated, shows avatar and dashboard CTA instead.
 * @returns {JSX.Element} The rendered public navbar.
 */
function PublicNavbar() {
  const session = getCurrentSession();
  const isAuthenticated = session !== null;

  return (
    <nav className="bg-white shadow-sm border-b border-surface-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-primary-600">✍️ WriteSpace</span>
          </Link>

          <div className="flex items-center space-x-3">
            {isAuthenticated ? (
              <>
                <Link
                  to={session.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                >
                  Dashboard
                </Link>
                <Link
                  to={session.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                  className="flex items-center"
                >
                  <Avatar role={session.role} size="sm" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-surface-700 bg-white border border-surface-300 rounded-lg hover:bg-surface-50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default PublicNavbar;