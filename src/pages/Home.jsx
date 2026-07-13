import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import BlogCard from '../components/BlogCard.jsx';
import { getPosts } from '../utils/storage.js';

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
 * Authenticated blog listing page at '/blogs'.
 * Shows all posts in a responsive grid (1 col mobile, 2 col tablet, 3 col desktop).
 * Each card shows title, excerpt, date, author name, and avatar.
 * Edit icon shown for Admin on all posts, for user only on own posts.
 * Empty state message with Write CTA if no posts.
 * Posts sorted newest first.
 * @returns {JSX.Element} The rendered home page.
 */
function Home() {
  const allPosts = getPosts();
  const sortedPosts = [...allPosts].sort(
    (a, b) => toTimestamp(b.createdAt) - toTimestamp(a.createdAt)
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface-50">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-surface-900">All Blogs</h1>
            <Link
              to="/write"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              Write Post
            </Link>
          </div>

          {sortedPosts.length === 0 ? (
            <div className="text-center py-20">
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
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-surface-900 mb-2">No posts yet</h2>
              <p className="text-sm text-surface-500 mb-6">
                Be the first to share your thoughts with the community.
              </p>
              <Link
                to="/write"
                className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                Write Your First Post
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedPosts.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Home;