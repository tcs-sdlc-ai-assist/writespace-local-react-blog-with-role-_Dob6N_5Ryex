import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import Navbar from '../components/Navbar.jsx';
import UserRow from '../components/UserRow.jsx';
import { getCurrentSession } from '../utils/auth.js';
import { getUsers, addUser, deleteUser } from '../utils/storage.js';

/**
 * Admin-only user management page at '/admin/users'.
 * Displays a create user form and a list of all users.
 * Create User form includes Display Name, Username, Password, and Role fields.
 * All fields are required; username must be unique across localStorage users and hard-coded admin.
 * On save, adds user to localStorage with UUID and timestamp.
 * User list displayed as responsive cards using UserRow component.
 * Delete confirms before removal; default admin cannot be deleted; self-deletion prevented.
 * Non-admins are redirected to '/blogs'.
 * @returns {JSX.Element} The rendered user management page.
 */
function UserManagement() {
  const navigate = useNavigate();
  const session = getCurrentSession();

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  if (!session) {
    navigate('/login', { replace: true });
    return null;
  }

  if (session.role !== 'admin') {
    navigate('/blogs', { replace: true });
    return null;
  }

  const users = getUsers();

  const allUsers = [
    {
      id: 'admin',
      displayName: 'Admin',
      username: 'admin',
      role: 'admin',
      createdAt: '',
    },
    ...users,
  ];

  /**
   * Handles form submission for creating a new user.
   * @param {React.FormEvent} e - The form submit event.
   * @returns {void}
   */
  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedDisplayName = displayName.trim();
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedDisplayName || !trimmedUsername || !trimmedPassword) {
      setError('All fields are required.');
      return;
    }

    if (trimmedUsername === 'admin') {
      setError('Username already exists.');
      return;
    }

    const existingUsers = getUsers();
    if (existingUsers.some((u) => u.username === trimmedUsername)) {
      setError('Username already exists.');
      return;
    }

    const newUser = {
      id: uuidv4(),
      displayName: trimmedDisplayName,
      username: trimmedUsername,
      password: trimmedPassword,
      role: role,
      createdAt: new Date().toISOString(),
    };

    addUser(newUser);

    setDisplayName('');
    setUsername('');
    setPassword('');
    setRole('user');
    setSuccess(`User "${trimmedDisplayName}" created successfully.`);
    setRefreshKey((prev) => prev + 1);
  }

  /**
   * Handles user deletion with confirmation.
   * @param {string} userId - The id of the user to delete.
   * @returns {void}
   */
  function handleDeleteUser(userId) {
    const userToDelete = allUsers.find((u) => u.id === userId);
    const userName = userToDelete ? userToDelete.displayName : 'this user';

    const confirmed = window.confirm(
      `Are you sure you want to delete "${userName}"? This action cannot be undone.`
    );

    if (confirmed) {
      deleteUser(userId);
      setSuccess(`User "${userName}" has been deleted.`);
      setError('');
      setRefreshKey((prev) => prev + 1);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-50">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-surface-900">User Management</h1>
            <p className="mt-1 text-sm text-surface-500">
              Create new users and manage existing accounts.
            </p>
          </div>

          {/* Create User Form */}
          <div className="bg-white rounded-lg shadow-sm border border-surface-200 p-6 sm:p-8 mb-8">
            <h2 className="text-lg font-semibold text-surface-900 mb-6">Create New User</h2>

            {error && (
              <div className="mb-6 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-6 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700" role="status">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="displayName" className="block text-sm font-medium text-surface-700 mb-1.5">
                    Display Name
                  </label>
                  <input
                    id="displayName"
                    type="text"
                    value={displayName}
                    onChange={(e) => {
                      setDisplayName(e.target.value);
                      if (error) {
                        setError('');
                      }
                    }}
                    placeholder="Enter display name"
                    className="w-full px-4 py-2.5 rounded-lg border border-surface-300 text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors text-sm"
                    autoComplete="name"
                  />
                </div>

                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-surface-700 mb-1.5">
                    Username
                  </label>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) {
                        setError('');
                      }
                    }}
                    placeholder="Choose a username"
                    className="w-full px-4 py-2.5 rounded-lg border border-surface-300 text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors text-sm"
                    autoComplete="username"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-surface-700 mb-1.5">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) {
                        setError('');
                      }
                    }}
                    placeholder="Create a password"
                    className="w-full px-4 py-2.5 rounded-lg border border-surface-300 text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors text-sm"
                    autoComplete="new-password"
                  />
                </div>

                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-surface-700 mb-1.5">
                    Role
                  </label>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-surface-300 text-surface-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors text-sm bg-white"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center px-6 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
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
                  Create User
                </button>
              </div>
            </form>
          </div>

          {/* User List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-surface-900">All Users</h2>
              <span className="text-sm text-surface-500">{allUsers.length} user{allUsers.length !== 1 ? 's' : ''}</span>
            </div>

            {allUsers.length === 0 ? (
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
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-surface-900 mb-1">No users found</h3>
                <p className="text-sm text-surface-500">
                  Create your first user using the form above.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {allUsers.map((user) => (
                  <UserRow key={user.id} user={user} onDelete={handleDeleteUser} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default UserManagement;