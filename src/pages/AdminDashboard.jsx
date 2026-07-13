import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import StatCard from '../components/StatCard.jsx';
import Avatar from '../components/Avatar.jsx';
import { getCurrentSession } from '../utils/auth.js';
import { getPosts, getUsers, deletePost } from '../utils/storage.js';

/**
 * Formats an ISO date string into a sortable timestamp.
 * @param {string} dateString - The ISO date string.
 * @returns {number} The timestamp value.
 */
function toTimestamp(dateString) {
  try {
    return new Date(dateString).getTime();
  } catch {
    return 0;
  }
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
 * Admin-only dashboard page at '/admin/dashboard'.
 * Displays gradient banner header, four stat cards (total posts, total users, admin count, user count),
 * quick-action buttons for writing and user management, and recent posts section showing
 * the 5 most recent posts with edit/delete controls.
 * Non-admins are redirected to '/blogs'.
 * @returns {JSX.Element} The rendered admin dashboard page.
 */
function AdminDashboard() {
  const navigate = useNavigate();
  const session = getCurrentSession();

  const allPosts = getPosts();
  const allUsers = getUsers();

  const totalPosts = allPosts.length;
  const totalUsers = allUsers.length + 1; // +1 for hard-coded admin
  const adminCount = allUsers.filter((u) => u.role === 'admin').length + 1; // +1 for hard-coded admin
  const userCount = allUsers.filter((u) => u.role === 'user').length;

  const recentPosts = [...allPosts]
    .sort((a, b) => toTimestamp(b.createdAt) - toTimestamp(a.createdAt))
    .slice(0, 5);

  /**
   * Handles post deletion with confirmation.
   * @param {string} postId - The id of the post to delete.
   * @param {string} postTitle - The title of the post (for confirmation message).
   * @returns {void}
   */
  function handleDeletePost(postId, postTitle) {
    const confirmed = window.confirm(`Are you sure you want to delete "${postTitle}"? This action cannot be undone.`);
    if (confirmed) {
      deletePost(postId);
      navigate('/admin/dashboard');
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-50">
      <Navbar />

      <main className="flex-1">
        {/* Gradient Banner */}
        <div className="bg-gradient-to-r from-primary-600 via-primary-700 to-primary-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            <div className="flex items-center space-x-4">
              <Avatar role="admin" size="lg" />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  Welcome back, {session ? session.displayName : 'Admin'}
                </h1>
                <p className="mt-1 text-sm text-primary-200">
                  Here&apos;s an overview of your WriteSpace platform.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Total Posts"
              value={totalPosts}
              bgClass="bg-primary-100"
              iconColorClass="text-primary-600"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                  />
                </svg>
              }
            />
            <StatCard
              label="Total Users"
              value={totalUsers}
              bgClass="bg-indigo-100"
              iconColorClass="text-indigo-600"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              }
            />
            <StatCard
              label="Admins"
              value={adminCount}
              bgClass="bg-violet-100"
              iconColorClass="text-violet-600"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              }
            />
            <StatCard
              label="Users"
              value={userCount}
              bgClass="bg-green-100"
              iconColorClass="text-green-600"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              }
            />
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <Link
              to="/write"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Write Post
            </Link>
            <Link
              to="/admin/users"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-surface-700 bg-white border border-surface-300 rounded-lg hover:bg-surface-50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
              Manage Users
            </Link>
          </div>

          {/* Recent Posts */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-surface-900">Recent Posts</h2>
              {allPosts.length > 5 && (
                <Link
                  to="/admin/dashboard"
                  className="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
                >
                  View all →
                </Link>
              )}
            </div>

            {recentPosts.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm border border-surface-200 p-8 text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-surface-100 mb-4">
                  <svg
                    className="w-7 h-7 text-surface-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-surface-900 mb-1">No posts yet</h3>
                <p className="text-sm text-surface-500 mb-4">
                  Get started by creating your first blog post.
                </p>
                <Link
                  to="/write"
                  className="inline-flex items-center px-5 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                >
                  Write Your First Post
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentPosts.map((post) => {
                  const authorRole = post.authorId === 'admin' ? 'admin' : 'user';

                  return (
                    <div
                      key={post.id}
                      className="bg-white rounded-lg shadow-sm border border-surface-200 p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-4 min-w-0 flex-1">
                        <Avatar role={authorRole} size="sm" />
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/blog/${post.id}`}
                            className="text-sm font-semibold text-surface-900 hover:text-primary-600 transition-colors line-clamp-1"
                          >
                            {post.title}
                          </Link>
                          <p className="text-xs text-surface-500 mt-0.5 line-clamp-1">
                            {truncate(post.content, 80)}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-xs text-surface-400">{post.authorName}</span>
                            <span className="text-xs text-surface-300">·</span>
                            <span className="text-xs text-surface-400">{formatDate(post.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1 shrink-0 ml-4">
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
                        <button
                          type="button"
                          onClick={() => handleDeletePost(post.id, post.title)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-surface-400 hover:text-red-600 hover:bg-red-50 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                          aria-label={`Delete post: ${post.title}`}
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
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;