import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { getCurrentSession } from '../utils/auth.js';
import Avatar from './Avatar.jsx';

/**
 * Truncates a string to a specified maximum length, appending ellipsis if truncated.
 * @param {string} text - The text to truncate.
 * @param {number} maxLength - The maximum length before truncation.
 * @returns {string} The truncated text.
 */
function truncate(text, maxLength) {
  if (!text) {
    return '';
  }
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength).trimEnd() + '…';
}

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
 * Reusable blog post card component for grid display.
 * Displays title, excerpt (truncated content), date, author name, and avatar.
 * Shows edit icon for Admin on all posts, for user only on their own posts.
 * Links to full post view.
 * @param {object} props
 * @param {object} props.post - The post object to display.
 * @param {string} props.post.id - The unique post identifier.
 * @param {string} props.post.title - The post title.
 * @param {string} props.post.content - The post content.
 * @param {string} props.post.createdAt - The ISO date string of post creation.
 * @param {string} props.post.authorId - The author's user ID.
 * @param {string} props.post.authorName - The author's display name.
 * @returns {JSX.Element} The rendered blog card.
 */
function BlogCard({ post }) {
  const session = getCurrentSession();

  const isAdmin = session && session.role === 'admin';
  const isOwner = session && session.userId === post.authorId;
  const canEdit = isAdmin || isOwner;

  const authorRole = post.authorId === 'admin' ? 'admin' : 'user';

  return (
    <div className="bg-white rounded-lg shadow-sm border border-surface-200 hover:shadow-md transition-shadow flex flex-col h-full">
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Avatar role={authorRole} size="sm" />
            <span className="text-sm font-medium text-surface-700">{post.authorName}</span>
          </div>
          <span className="text-xs text-surface-400">{formatDate(post.createdAt)}</span>
        </div>

        <Link to={`/blog/${post.id}`} className="group flex-1">
          <h3 className="text-lg font-semibold text-surface-900 group-hover:text-primary-600 transition-colors mb-2 line-clamp-2">
            {post.title}
          </h3>
          <p className="text-sm text-surface-500 leading-relaxed">
            {truncate(post.content, 150)}
          </p>
        </Link>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-surface-100">
          <Link
            to={`/blog/${post.id}`}
            className="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
          >
            Read more →
          </Link>

          {canEdit && (
            <Link
              to={`/write?edit=${post.id}`}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-surface-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
              aria-label={`Edit post: ${post.title}`}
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
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

BlogCard.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
    authorId: PropTypes.string.isRequired,
    authorName: PropTypes.string.isRequired,
  }).isRequired,
};

export default BlogCard;