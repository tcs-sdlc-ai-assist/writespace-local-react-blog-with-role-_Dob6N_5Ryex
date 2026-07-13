import PropTypes from 'prop-types';
import { getCurrentSession } from '../utils/auth.js';
import Avatar from './Avatar.jsx';

/**
 * Formats an ISO date string into a human-readable format.
 * @param {string} dateString - The ISO date string to format.
 * @returns {string} The formatted date string.
 */
function formatDate(dateString) {
  if (!dateString) {
    return '';
  }
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

/**
 * User table row/card component for admin user management.
 * Displays user avatar, display name, username, role badge, creation date, and delete button.
 * Prevents deletion of default admin and self-deletion.
 * @param {object} props
 * @param {object} props.user - The user object to display.
 * @param {string} props.user.id - The unique user identifier.
 * @param {string} props.user.displayName - The user's display name.
 * @param {string} props.user.username - The user's username.
 * @param {string} props.user.role - The user's role ('admin' or 'user').
 * @param {string} props.user.createdAt - The ISO date string of user creation.
 * @param {function} props.onDelete - Callback function invoked with the user id when delete is clicked.
 * @returns {JSX.Element} The rendered user row.
 */
function UserRow({ user, onDelete }) {
  const session = getCurrentSession();

  const isDefaultAdmin = user.id === 'admin';
  const isSelf = session && session.userId === user.id;
  const canDelete = !isDefaultAdmin && !isSelf;

  const roleBadgeClasses =
    user.role === 'admin'
      ? 'bg-violet-100 text-violet-700'
      : 'bg-indigo-100 text-indigo-700';

  /**
   * Handles the delete button click.
   * @returns {void}
   */
  function handleDelete() {
    if (canDelete && onDelete) {
      onDelete(user.id);
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-surface-200 p-4 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <Avatar role={user.role} size="md" />
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-semibold text-surface-900">{user.displayName}</span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${roleBadgeClasses}`}>
              {user.role}
            </span>
          </div>
          <p className="text-sm text-surface-500">@{user.username}</p>
          {user.createdAt && (
            <p className="text-xs text-surface-400 mt-0.5">Joined {formatDate(user.createdAt)}</p>
          )}
        </div>
      </div>

      <div className="shrink-0">
        {canDelete ? (
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-surface-400 hover:text-red-600 hover:bg-red-50 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            aria-label={`Delete user: ${user.displayName}`}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        ) : (
          <span
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-surface-300 cursor-not-allowed"
            aria-label={isDefaultAdmin ? 'Cannot delete default admin' : 'Cannot delete yourself'}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </span>
        )}
      </div>
    </div>
  );
}

UserRow.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    createdAt: PropTypes.string,
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default UserRow;