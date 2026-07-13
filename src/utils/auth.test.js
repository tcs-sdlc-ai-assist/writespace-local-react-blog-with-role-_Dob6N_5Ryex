import { describe, it, expect, beforeEach } from 'vitest';
import { login, register, logout, getCurrentSession } from './auth.js';
import { getUsers, getSession, setSession, clearSession } from './storage.js';

beforeEach(() => {
  localStorage.clear();
});

describe('login', () => {
  describe('hard-coded admin credentials', () => {
    it('succeeds with correct admin username and password', () => {
      const result = login('admin', 'admin123');
      expect(result.success).toBe(true);
      expect(result.session).toEqual({
        userId: 'admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      });
    });

    it('stores session in localStorage on successful admin login', () => {
      login('admin', 'admin123');
      const session = getSession();
      expect(session).not.toBeNull();
      expect(session.userId).toBe('admin');
      expect(session.role).toBe('admin');
    });

    it('fails with correct admin username but wrong password', () => {
      const result = login('admin', 'wrongpassword');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid username or password.');
    });

    it('fails with wrong username but admin password', () => {
      const result = login('notadmin', 'admin123');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid username or password.');
    });
  });

  describe('localStorage users', () => {
    it('succeeds with correct localStorage user credentials', () => {
      const mockUsers = [
        { id: 'u1', displayName: 'Alice', username: 'alice', password: 'pass123', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' },
      ];
      localStorage.setItem('writespace_users', JSON.stringify(mockUsers));

      const result = login('alice', 'pass123');
      expect(result.success).toBe(true);
      expect(result.session).toEqual({
        userId: 'u1',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      });
    });

    it('stores session in localStorage on successful user login', () => {
      const mockUsers = [
        { id: 'u1', displayName: 'Alice', username: 'alice', password: 'pass123', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' },
      ];
      localStorage.setItem('writespace_users', JSON.stringify(mockUsers));

      login('alice', 'pass123');
      const session = getSession();
      expect(session).not.toBeNull();
      expect(session.userId).toBe('u1');
      expect(session.username).toBe('alice');
      expect(session.displayName).toBe('Alice');
      expect(session.role).toBe('user');
    });

    it('fails with correct username but wrong password for localStorage user', () => {
      const mockUsers = [
        { id: 'u1', displayName: 'Alice', username: 'alice', password: 'pass123', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' },
      ];
      localStorage.setItem('writespace_users', JSON.stringify(mockUsers));

      const result = login('alice', 'wrongpass');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid username or password.');
    });

    it('fails with non-existent username', () => {
      const result = login('nonexistent', 'password');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid username or password.');
    });

    it('succeeds with localStorage admin-role user credentials', () => {
      const mockUsers = [
        { id: 'u2', displayName: 'Bob Admin', username: 'bobadmin', password: 'adminpass', role: 'admin', createdAt: '2024-01-01T00:00:00.000Z' },
      ];
      localStorage.setItem('writespace_users', JSON.stringify(mockUsers));

      const result = login('bobadmin', 'adminpass');
      expect(result.success).toBe(true);
      expect(result.session.role).toBe('admin');
      expect(result.session.userId).toBe('u2');
    });

    it('selects the correct user when multiple users exist', () => {
      const mockUsers = [
        { id: 'u1', displayName: 'Alice', username: 'alice', password: 'pass1', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' },
        { id: 'u2', displayName: 'Bob', username: 'bob', password: 'pass2', role: 'user', createdAt: '2024-01-02T00:00:00.000Z' },
        { id: 'u3', displayName: 'Charlie', username: 'charlie', password: 'pass3', role: 'admin', createdAt: '2024-01-03T00:00:00.000Z' },
      ];
      localStorage.setItem('writespace_users', JSON.stringify(mockUsers));

      const result = login('bob', 'pass2');
      expect(result.success).toBe(true);
      expect(result.session.userId).toBe('u2');
      expect(result.session.displayName).toBe('Bob');
    });
  });

  describe('validation', () => {
    it('fails when username is empty', () => {
      const result = login('', 'password');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Username and password are required.');
    });

    it('fails when password is empty', () => {
      const result = login('admin', '');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Username and password are required.');
    });

    it('fails when both username and password are empty', () => {
      const result = login('', '');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Username and password are required.');
    });

    it('fails when username is null', () => {
      const result = login(null, 'password');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Username and password are required.');
    });

    it('fails when password is null', () => {
      const result = login('admin', null);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Username and password are required.');
    });

    it('fails when username is undefined', () => {
      const result = login(undefined, 'password');
      expect(result.success).toBe(false);
      expect(result.error).toBe('Username and password are required.');
    });
  });

  describe('priority', () => {
    it('checks hard-coded admin before localStorage users', () => {
      const mockUsers = [
        { id: 'u1', displayName: 'Fake Admin', username: 'admin', password: 'admin123', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' },
      ];
      localStorage.setItem('writespace_users', JSON.stringify(mockUsers));

      const result = login('admin', 'admin123');
      expect(result.success).toBe(true);
      expect(result.session.userId).toBe('admin');
      expect(result.session.role).toBe('admin');
      expect(result.session.displayName).toBe('Admin');
    });
  });
});

describe('register', () => {
  it('registers a new user successfully', () => {
    const result = register('Alice', 'alice', 'password123');
    expect(result.success).toBe(true);
    expect(result.session).toBeDefined();
    expect(result.session.username).toBe('alice');
    expect(result.session.displayName).toBe('Alice');
    expect(result.session.role).toBe('user');
    expect(result.session.userId).toBeDefined();
  });

  it('stores the new user in localStorage', () => {
    register('Alice', 'alice', 'password123');
    const users = getUsers();
    expect(users).toHaveLength(1);
    expect(users[0].username).toBe('alice');
    expect(users[0].displayName).toBe('Alice');
    expect(users[0].password).toBe('password123');
    expect(users[0].role).toBe('user');
    expect(users[0].id).toBeDefined();
    expect(users[0].createdAt).toBeDefined();
  });

  it('sets session in localStorage after registration', () => {
    register('Alice', 'alice', 'password123');
    const session = getSession();
    expect(session).not.toBeNull();
    expect(session.username).toBe('alice');
    expect(session.displayName).toBe('Alice');
    expect(session.role).toBe('user');
  });

  it('fails when username is "admin"', () => {
    const result = register('Admin User', 'admin', 'password123');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Username already exists.');
  });

  it('fails when username already exists in localStorage', () => {
    register('Alice', 'alice', 'password123');
    const result = register('Alice Two', 'alice', 'differentpass');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Username already exists.');
  });

  it('fails when displayName is empty', () => {
    const result = register('', 'alice', 'password123');
    expect(result.success).toBe(false);
    expect(result.error).toBe('All fields are required.');
  });

  it('fails when username is empty', () => {
    const result = register('Alice', '', 'password123');
    expect(result.success).toBe(false);
    expect(result.error).toBe('All fields are required.');
  });

  it('fails when password is empty', () => {
    const result = register('Alice', 'alice', '');
    expect(result.success).toBe(false);
    expect(result.error).toBe('All fields are required.');
  });

  it('fails when all fields are empty', () => {
    const result = register('', '', '');
    expect(result.success).toBe(false);
    expect(result.error).toBe('All fields are required.');
  });

  it('fails when displayName is null', () => {
    const result = register(null, 'alice', 'password123');
    expect(result.success).toBe(false);
    expect(result.error).toBe('All fields are required.');
  });

  it('fails when username is undefined', () => {
    const result = register('Alice', undefined, 'password123');
    expect(result.success).toBe(false);
    expect(result.error).toBe('All fields are required.');
  });

  it('assigns role as "user" for registered users', () => {
    const result = register('Alice', 'alice', 'password123');
    expect(result.session.role).toBe('user');
    const users = getUsers();
    expect(users[0].role).toBe('user');
  });

  it('generates a unique id for each registered user', () => {
    register('Alice', 'alice', 'pass1');
    register('Bob', 'bob', 'pass2');
    const users = getUsers();
    expect(users).toHaveLength(2);
    expect(users[0].id).not.toBe(users[1].id);
  });

  it('allows registration after a different user was registered', () => {
    const result1 = register('Alice', 'alice', 'pass1');
    expect(result1.success).toBe(true);
    const result2 = register('Bob', 'bob', 'pass2');
    expect(result2.success).toBe(true);
    const users = getUsers();
    expect(users).toHaveLength(2);
  });

  it('overwrites session when registering a second user', () => {
    register('Alice', 'alice', 'pass1');
    register('Bob', 'bob', 'pass2');
    const session = getSession();
    expect(session.username).toBe('bob');
    expect(session.displayName).toBe('Bob');
  });
});

describe('logout', () => {
  it('clears the session from localStorage', () => {
    login('admin', 'admin123');
    expect(getSession()).not.toBeNull();
    logout();
    expect(getSession()).toBeNull();
  });

  it('does not throw when no session exists', () => {
    expect(() => logout()).not.toThrow();
  });

  it('does not affect users in localStorage', () => {
    register('Alice', 'alice', 'pass123');
    expect(getUsers()).toHaveLength(1);
    logout();
    expect(getUsers()).toHaveLength(1);
  });
});

describe('getCurrentSession', () => {
  it('returns null when no session exists', () => {
    const session = getCurrentSession();
    expect(session).toBeNull();
  });

  it('returns the session after admin login', () => {
    login('admin', 'admin123');
    const session = getCurrentSession();
    expect(session).not.toBeNull();
    expect(session.userId).toBe('admin');
    expect(session.username).toBe('admin');
    expect(session.displayName).toBe('Admin');
    expect(session.role).toBe('admin');
  });

  it('returns the session after user login', () => {
    const mockUsers = [
      { id: 'u1', displayName: 'Alice', username: 'alice', password: 'pass123', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' },
    ];
    localStorage.setItem('writespace_users', JSON.stringify(mockUsers));

    login('alice', 'pass123');
    const session = getCurrentSession();
    expect(session).not.toBeNull();
    expect(session.userId).toBe('u1');
    expect(session.username).toBe('alice');
    expect(session.role).toBe('user');
  });

  it('returns the session after registration', () => {
    register('Alice', 'alice', 'pass123');
    const session = getCurrentSession();
    expect(session).not.toBeNull();
    expect(session.username).toBe('alice');
    expect(session.displayName).toBe('Alice');
    expect(session.role).toBe('user');
  });

  it('returns null after logout', () => {
    login('admin', 'admin123');
    expect(getCurrentSession()).not.toBeNull();
    logout();
    expect(getCurrentSession()).toBeNull();
  });

  it('returns null when localStorage contains corrupted session data', () => {
    localStorage.setItem('writespace_session', 'not valid json{{{');
    const session = getCurrentSession();
    expect(session).toBeNull();
  });

  it('returns null when localStorage session is an array', () => {
    localStorage.setItem('writespace_session', JSON.stringify([1, 2, 3]));
    const session = getCurrentSession();
    expect(session).toBeNull();
  });

  it('returns null when localStorage session is a string', () => {
    localStorage.setItem('writespace_session', JSON.stringify('hello'));
    const session = getCurrentSession();
    expect(session).toBeNull();
  });
});

describe('session management flow', () => {
  it('login overwrites a previous session', () => {
    login('admin', 'admin123');
    expect(getCurrentSession().userId).toBe('admin');

    const mockUsers = [
      { id: 'u1', displayName: 'Alice', username: 'alice', password: 'pass123', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' },
    ];
    localStorage.setItem('writespace_users', JSON.stringify(mockUsers));

    login('alice', 'pass123');
    expect(getCurrentSession().userId).toBe('u1');
    expect(getCurrentSession().username).toBe('alice');
  });

  it('failed login does not clear existing session', () => {
    login('admin', 'admin123');
    expect(getCurrentSession()).not.toBeNull();

    const result = login('nonexistent', 'wrongpass');
    expect(result.success).toBe(false);
    expect(getCurrentSession()).not.toBeNull();
    expect(getCurrentSession().userId).toBe('admin');
  });

  it('register after login overwrites the session', () => {
    login('admin', 'admin123');
    expect(getCurrentSession().userId).toBe('admin');

    register('Bob', 'bob', 'pass123');
    expect(getCurrentSession().username).toBe('bob');
    expect(getCurrentSession().role).toBe('user');
  });

  it('can login with a user that was previously registered', () => {
    register('Alice', 'alice', 'mypassword');
    logout();
    expect(getCurrentSession()).toBeNull();

    const result = login('alice', 'mypassword');
    expect(result.success).toBe(true);
    expect(result.session.username).toBe('alice');
    expect(result.session.displayName).toBe('Alice');
    expect(getCurrentSession()).not.toBeNull();
  });
});