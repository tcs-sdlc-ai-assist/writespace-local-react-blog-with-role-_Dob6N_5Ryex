import { Link } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar.jsx';
import BlogCard from '../components/BlogCard.jsx';
import { getPosts } from '../utils/storage.js';
import { getCurrentSession } from '../utils/auth.js';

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
 * Public landing page component.
 * Features hero section, features cards, latest posts preview, and footer.
 * @returns {JSX.Element} The rendered landing page.
 */
function LandingPage() {
  const session = getCurrentSession();
  const isAuthenticated = session !== null;

  const allPosts = getPosts();
  const sortedPosts = [...allPosts]
    .sort((a, b) => toTimestamp(b.createdAt) - toTimestamp(a.createdAt))
    .slice(0, 3);

  const features = [
    {
      title: 'Write Freely',
      description: 'Express your thoughts without limits. Create, edit, and manage your blog posts with an intuitive writing experience.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
      ),
    },
    {
      title: 'Private & Local',
      description: 'Your data stays on your device. No servers, no tracking, no third-party access. Complete privacy by design.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
    },
    {
      title: 'Instant & Fast',
      description: 'No loading spinners, no waiting. Everything runs locally in your browser for a blazing-fast experience.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface-50">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="bg-white border-b border-surface-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-surface-900 mb-6">
            Welcome to <span className="text-primary-600">WriteSpace</span>
          </h1>
          <p className="text-lg sm:text-xl text-surface-500 max-w-2xl mx-auto mb-10">
            Your creative writing space. Write, share, and manage your blog posts — all stored locally in your browser.
          </p>
          <div className="flex items-center justify-center space-x-4">
            {isAuthenticated ? (
              <Link
                to={session.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                className="inline-flex items-center px-6 py-3 text-base font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center px-6 py-3 text-base font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center px-6 py-3 text-base font-medium text-surface-700 bg-white border border-surface-300 rounded-lg hover:bg-surface-50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-surface-900 mb-4">
              Why WriteSpace?
            </h2>
            <p className="text-lg text-surface-500 max-w-xl mx-auto">
              A simple, private, and fast blogging platform that runs entirely in your browser.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-lg shadow-sm border border-surface-200 p-6 text-center hover:shadow-md transition-shadow"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-lg bg-primary-100 text-primary-600 mb-5">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-surface-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-surface-500 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Posts Section */}
      {sortedPosts.length > 0 && (
        <section className="py-16 sm:py-20 bg-white border-t border-surface-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-surface-900 mb-4">
                Latest Posts
              </h2>
              <p className="text-lg text-surface-500 max-w-xl mx-auto">
                Check out what people have been writing recently.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {sortedPosts.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-surface-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-primary-600">✍️ WriteSpace</span>
            </div>
            <div className="flex items-center space-x-6">
              <Link to="/" className="text-sm text-surface-500 hover:text-surface-700 transition-colors">
                Home
              </Link>
              <Link to="/login" className="text-sm text-surface-500 hover:text-surface-700 transition-colors">
                Login
              </Link>
              <Link to="/register" className="text-sm text-surface-500 hover:text-surface-700 transition-colors">
                Register
              </Link>
            </div>
          </div>
          <div className="mt-6 text-center">
            <p className="text-sm text-surface-400">
              © {new Date().getFullYear()} WriteSpace. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;