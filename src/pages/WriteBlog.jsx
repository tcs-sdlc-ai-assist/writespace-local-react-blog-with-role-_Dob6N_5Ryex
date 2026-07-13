import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import Navbar from '../components/Navbar.jsx';
import { getCurrentSession } from '../utils/auth.js';
import { getPosts, addPost, updatePost } from '../utils/storage.js';

/**
 * Blog post creation and editing page.
 * Create mode at '/write' generates UUID, sets author info from session, saves to localStorage.
 * Edit mode at '/write?edit=:id' pre-fills form, updates localStorage.
 * Title and Content fields required with inline validation and character counter.
 * Ownership check: user can only edit own posts; Admin can edit any.
 * Cancel button routes back. Guests redirected to '/login'.
 * @returns {JSX.Element} The rendered write/edit blog page.
 */
function WriteBlog() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [titleError, setTitleError] = useState('');
  const [contentError, setContentError] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [editPostId, setEditPostId] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const session = getCurrentSession();

  const TITLE_MAX_LENGTH = 150;
  const CONTENT_MAX_LENGTH = 5000;

  useEffect(() => {
    if (!session) {
      navigate('/login', { replace: true });
      return;
    }

    const editId = searchParams.get('edit');
    if (editId) {
      const allPosts = getPosts();
      const post = allPosts.find((p) => p.id === editId);

      if (!post) {
        navigate(session.role === 'admin' ? '/admin/dashboard' : '/dashboard', { replace: true });
        return;
      }

      const isAdmin = session.role === 'admin';
      const isOwner = session.userId === post.authorId;

      if (!isAdmin && !isOwner) {
        navigate(session.role === 'admin' ? '/admin/dashboard' : '/dashboard', { replace: true });
        return;
      }

      setIsEditMode(true);
      setEditPostId(post.id);
      setTitle(post.title);
      setContent(post.content);
    }
  }, [navigate, searchParams, session]);

  if (!session) {
    return null;
  }

  /**
   * Validates the form fields.
   * @returns {boolean} Whether the form is valid.
   */
  function validate() {
    let valid = true;

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setTitleError('Title is required.');
      valid = false;
    } else if (trimmedTitle.length > TITLE_MAX_LENGTH) {
      setTitleError(`Title must be ${TITLE_MAX_LENGTH} characters or less.`);
      valid = false;
    } else {
      setTitleError('');
    }

    if (!trimmedContent) {
      setContentError('Content is required.');
      valid = false;
    } else if (trimmedContent.length > CONTENT_MAX_LENGTH) {
      setContentError(`Content must be ${CONTENT_MAX_LENGTH} characters or less.`);
      valid = false;
    } else {
      setContentError('');
    }

    return valid;
  }

  /**
   * Handles form submission for creating or updating a post.
   * @param {React.FormEvent} e - The form submit event.
   * @returns {void}
   */
  function handleSubmit(e) {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (isEditMode && editPostId) {
      const updatedPost = {
        id: editPostId,
        title: trimmedTitle,
        content: trimmedContent,
        updatedAt: new Date().toISOString(),
      };
      updatePost(updatedPost);
      navigate(`/blog/${editPostId}`);
    } else {
      const newPostId = uuidv4();
      const newPost = {
        id: newPostId,
        title: trimmedTitle,
        content: trimmedContent,
        authorId: session.userId,
        authorName: session.displayName,
        createdAt: new Date().toISOString(),
      };
      addPost(newPost);
      navigate(`/blog/${newPostId}`);
    }
  }

  /**
   * Handles cancel button click, navigating back to the appropriate dashboard.
   * @returns {void}
   */
  function handleCancel() {
    if (isEditMode && editPostId) {
      navigate(`/blog/${editPostId}`);
    } else if (session.role === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/dashboard');
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-50">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-surface-900">
              {isEditMode ? 'Edit Post' : 'Write a New Post'}
            </h1>
            <p className="mt-1 text-sm text-surface-500">
              {isEditMode
                ? 'Update your blog post below.'
                : 'Share your thoughts with the community.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-surface-200 p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="title" className="block text-sm font-medium text-surface-700">
                    Title
                  </label>
                  <span className={`text-xs ${title.length > TITLE_MAX_LENGTH ? 'text-red-500' : 'text-surface-400'}`}>
                    {title.length}/{TITLE_MAX_LENGTH}
                  </span>
                </div>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (titleError) {
                      setTitleError('');
                    }
                  }}
                  placeholder="Enter your post title"
                  className={`w-full px-4 py-2.5 rounded-lg border ${
                    titleError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-surface-300 focus:ring-primary-500 focus:border-primary-500'
                  } text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 transition-colors text-sm`}
                />
                {titleError && (
                  <p className="mt-1.5 text-sm text-red-600">{titleError}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="content" className="block text-sm font-medium text-surface-700">
                    Content
                  </label>
                  <span className={`text-xs ${content.length > CONTENT_MAX_LENGTH ? 'text-red-500' : 'text-surface-400'}`}>
                    {content.length}/{CONTENT_MAX_LENGTH}
                  </span>
                </div>
                <textarea
                  id="content"
                  value={content}
                  onChange={(e) => {
                    setContent(e.target.value);
                    if (contentError) {
                      setContentError('');
                    }
                  }}
                  placeholder="Write your blog post content here..."
                  rows={12}
                  className={`w-full px-4 py-2.5 rounded-lg border ${
                    contentError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-surface-300 focus:ring-primary-500 focus:border-primary-500'
                  } text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 transition-colors text-sm resize-y`}
                />
                {contentError && (
                  <p className="mt-1.5 text-sm text-red-600">{contentError}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-surface-700 bg-white border border-surface-300 rounded-lg hover:bg-surface-50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center px-6 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                {isEditMode ? 'Update Post' : 'Publish Post'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default WriteBlog;