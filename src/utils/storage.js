const USERS_KEY = 'writespace_users';
const POSTS_KEY = 'writespace_posts';
const SESSION_KEY = 'writespace_session';

/**
 * Safely parse JSON from localStorage.
 * @param {string} key - The localStorage key to read.
 * @param {*} fallback - The fallback value if parsing fails or key is missing.
 * @returns {*} The parsed value or the fallback.
 */
function safeGetItem(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Safely stringify and set a value in localStorage.
 * @param {string} key - The localStorage key to write.
 * @param {*} value - The value to store.
 * @returns {boolean} Whether the operation succeeded.
 */
function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Get all users from localStorage.
 * @returns {Array<object>} Array of user objects.
 */
export function getUsers() {
  const users = safeGetItem(USERS_KEY, []);
  if (!Array.isArray(users)) {
    return [];
  }
  return users;
}

/**
 * Add a user to localStorage.
 * @param {object} user - The user object to add.
 * @returns {boolean} Whether the operation succeeded.
 */
export function addUser(user) {
  const users = getUsers();
  users.push(user);
  return safeSetItem(USERS_KEY, users);
}

/**
 * Delete a user from localStorage by userId.
 * @param {string} userId - The id of the user to delete.
 * @returns {boolean} Whether the operation succeeded.
 */
export function deleteUser(userId) {
  const users = getUsers();
  const filtered = users.filter((u) => u.id !== userId);
  return safeSetItem(USERS_KEY, filtered);
}

/**
 * Get all posts from localStorage.
 * @returns {Array<object>} Array of post objects.
 */
export function getPosts() {
  const posts = safeGetItem(POSTS_KEY, []);
  if (!Array.isArray(posts)) {
    return [];
  }
  return posts;
}

/**
 * Add a post to localStorage.
 * @param {object} post - The post object to add.
 * @returns {boolean} Whether the operation succeeded.
 */
export function addPost(post) {
  const posts = getPosts();
  posts.push(post);
  return safeSetItem(POSTS_KEY, posts);
}

/**
 * Update an existing post in localStorage.
 * @param {object} updatedPost - The post object with updated fields. Must include an id.
 * @returns {boolean} Whether the operation succeeded.
 */
export function updatePost(updatedPost) {
  const posts = getPosts();
  const index = posts.findIndex((p) => p.id === updatedPost.id);
  if (index === -1) {
    return false;
  }
  posts[index] = { ...posts[index], ...updatedPost };
  return safeSetItem(POSTS_KEY, posts);
}

/**
 * Delete a post from localStorage by postId.
 * @param {string} postId - The id of the post to delete.
 * @returns {boolean} Whether the operation succeeded.
 */
export function deletePost(postId) {
  const posts = getPosts();
  const filtered = posts.filter((p) => p.id !== postId);
  return safeSetItem(POSTS_KEY, filtered);
}

/**
 * Get the current session from localStorage.
 * @returns {object|null} The session object, or null if not logged in.
 */
export function getSession() {
  const session = safeGetItem(SESSION_KEY, null);
  if (session && typeof session === 'object' && !Array.isArray(session)) {
    return session;
  }
  return null;
}

/**
 * Set the current session in localStorage.
 * @param {object} session - The session object to store.
 * @returns {void}
 */
export function setSession(session) {
  safeSetItem(SESSION_KEY, session);
}

/**
 * Clear the current session from localStorage.
 * @returns {void}
 */
export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Silently handle removal failure
  }
}