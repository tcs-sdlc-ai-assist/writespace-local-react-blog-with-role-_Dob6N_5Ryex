import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Avatar from './Avatar.jsx';
import { getPosts, deletePost } from '../utils/storage.js';
import { getCurrentSession } from '../utils/auth.js';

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
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

/**
 * Single blog post reading page at '/blog/:id'.
 * Displays title, author avatar, display name, date, and full content.
 * Admin sees Edit/Delete on all posts; user sees Edit/Delete only on own posts.
 * Delete confirms with window.confirm, removes from localStorage, redirects to dashboard.
 * 'Post not found' message for invalid/missing IDs.
 * @returns {JSX.Element} The rendered read blog page.
 */
function ReadBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const session = getCurrentSession();

  const allPosts = getPosts();
  const post = allPosts.find((p) => p.id === id);

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-50">
        <Navbar />
        <main className="flex-1">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-surface-100 mb-6">
              <svg
                className="w-8 h-8 text-surface-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-surface-900 mb-2">Post not found</h1>
            <p className="text-sm text-surface-500 mb-6">
              The post you&apos;re looking for doesn&apos;t exist or has been removed.
            </p>
            <Link
              to={session && session.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
              className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              Back to All Blogs
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const isAdmin = session && session.role === 'admin';
  const isOwner = session && session.userId === post.authorId;
  const canEdit = isAdmin || isOwner;
  const canDelete = isAdmin || isOwner;
  const authorRole = post.authorId === 'admin' ? 'admin' : 'user';

  /**
   * Handles post deletion with confirmation.
   * @returns {void}
   */
  function handleDelete() {
    const confirmed = window.confirm('Are you sure you want to delete this post? This action cannot be undone.');
    if (confirmed) {
      deletePost(post.id);
      if (isAdmin) {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-50">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Link
              to={session && session.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
              className="inline-flex items-center text-sm font-medium text-surface-500 hover:text-surface-700 transition-colors"
            >
              <svg
                className="w-4 h-4 mr-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to All Blogs
            </Link>
          </div>

          <article className="bg-white rounded-lg shadow-sm border border-surface-200 p-6 sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-surface-900 mb-4">
              {post.title}
            </h1>

            <div className="flex items-center justify-between mb-6 pb-6 border-b border-surface-100">
              <div className="flex items-center space-x-3">
                <Avatar role={authorRole} size="md" />
                <div>
                  <p className="text-sm font-semibold text-surface-900">{post.authorName}</p>
                  <p className="text-xs text-surface-400">{formatDate(post.createdAt)}</p>
                </div>
              </div>

              {(canEdit || canDelete) && (
                <div className="flex items-center space-x-2">
                  {canEdit && (
                    <Link
                      to={`/write?edit=${post.id}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-surface-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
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
                  {canDelete && (
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-surface-400 hover:text-red-600 hover:bg-red-50 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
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
                  )}
                </div>
              )}
            </div>

            <div className="prose prose-surface max-w-none">
              <p className="text-surface-700 leading-relaxed whitespace-pre-wrap">
                {post.content}
              </p>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}

export default ReadBlog;