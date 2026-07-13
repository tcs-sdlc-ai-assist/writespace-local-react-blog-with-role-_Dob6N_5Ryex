import { v4 as uuidv4 } from 'uuid';
import { getUsers, addUser, getSession, setSession, clearSession } from './storage.js';

const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';
const ADMIN_DISPLAY_NAME = 'Admin';
const ADMIN_ROLE = 'admin';

/**
 * Attempt to log in with the given credentials.
 * Checks hard-coded admin credentials first, then localStorage users.
 * @param {string} username - The username to log in with.
 * @param {string} password - The password to log in with.
 * @returns {{ success: boolean, session?: object, error?: string }} The login result.
 */
export function login(username, password) {
  if (!username || !password) {
    return { success: false, error: 'Username and password are required.' };
  }

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const session = {
      userId: 'admin',
      username: ADMIN_USERNAME,
      displayName: ADMIN_DISPLAY_NAME,
      role: ADMIN_ROLE,
    };
    setSession(session);
    return { success: true, session };
  }

  const users = getUsers();
  const user = users.find((u) => u.username === username && u.password === password);

  if (user) {
    const session = {
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
    };
    setSession(session);
    return { success: true, session };
  }

  return { success: false, error: 'Invalid username or password.' };
}

/**
 * Register a new user with the given details.
 * Validates uniqueness of username and creates a new user in localStorage.
 * @param {string} displayName - The display name for the new user.
 * @param {string} username - The desired username.
 * @param {string} password - The desired password.
 * @returns {{ success: boolean, session?: object, error?: string }} The registration result.
 */
export function register(displayName, username, password) {
  if (!displayName || !username || !password) {
    return { success: false, error: 'All fields are required.' };
  }

  if (username === ADMIN_USERNAME) {
    return { success: false, error: 'Username already exists.' };
  }

  const users = getUsers();
  if (users.some((u) => u.username === username)) {
    return { success: false, error: 'Username already exists.' };
  }

  const user = {
    id: uuidv4(),
    displayName,
    username,
    password,
    role: 'user',
    createdAt: new Date().toISOString(),
  };

  addUser(user);

  const session = {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
  };
  setSession(session);

  return { success: true, session };
}

/**
 * Log out the current user by clearing the session.
 * @returns {void}
 */
export function logout() {
  clearSession();
}

/**
 * Get the current session from localStorage.
 * @returns {object|null} The current session object, or null if not logged in.
 */
export function getCurrentSession() {
  return getSession();
}