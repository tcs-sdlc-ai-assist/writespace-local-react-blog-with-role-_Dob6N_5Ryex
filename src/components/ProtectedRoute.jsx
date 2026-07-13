import { Navigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { getCurrentSession } from '../utils/auth.js';

/**
 * Route guard component that protects routes based on authentication and authorization.
 * Checks for an active session in localStorage.
 * Redirects unauthenticated users to '/login'.
 * If a role prop is specified, redirects users with non-matching roles to '/blogs'.
 * Renders children if the user is authenticated and authorized.
 * @param {object} props
 * @param {React.ReactNode} props.children - The child components to render if authorized.
 * @param {string} [props.role] - The required role to access the route (e.g., 'admin').
 * @returns {JSX.Element} The rendered children or a redirect.
 */
function ProtectedRoute({ children, role }) {
  const session = getCurrentSession();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (role && session.role !== role) {
    return <Navigate to="/blogs" replace />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  role: PropTypes.string,
};

export default ProtectedRoute;