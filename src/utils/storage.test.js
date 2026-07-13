import { describe, it, expect, beforeEach } from 'vitest';
import {
  getUsers,
  addUser,
  deleteUser,
  getPosts,
  addPost,
  updatePost,
  deletePost,
  getSession,
  setSession,
  clearSession,
} from './storage.js';

beforeEach(() => {
  localStorage.clear();
});

describe('getUsers', () => {
  it('returns an empty array when no users exist', () => {
    const users = getUsers();
    expect(users).toEqual([]);
  });

  it('returns stored users', () => {
    const mockUsers = [
      { id: '1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' },
      { id: '2', displayName: 'Bob', username: 'bob', password: 'pass', role: 'admin', createdAt: '2024-01-02T00:00:00.000Z' },
    ];
    localStorage.setItem('writespace_users', JSON.stringify(mockUsers));
    const users = getUsers();
    expect(users).toEqual(mockUsers);
    expect(users).toHaveLength(2);
  });

  it('returns an empty array when localStorage contains corrupted JSON', () => {
    localStorage.setItem('writespace_users', 'not valid json{{{');
    const users = getUsers();
    expect(users).toEqual([]);
  });

  it('returns an empty array when localStorage contains a non-array value', () => {
    localStorage.setItem('writespace_users', JSON.stringify({ foo: 'bar' }));
    const users = getUsers();
    expect(users).toEqual([]);
  });

  it('returns an empty array when localStorage contains a string value', () => {
    localStorage.setItem('writespace_users', JSON.stringify('hello'));
    const users = getUsers();
    expect(users).toEqual([]);
  });
});

describe('addUser', () => {
  it('adds a user to an empty list', () => {
    const user = { id: '1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' };
    const result = addUser(user);
    expect(result).toBe(true);
    const users = getUsers();
    expect(users).toHaveLength(1);
    expect(users[0]).toEqual(user);
  });

  it('appends a user to an existing list', () => {
    const user1 = { id: '1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' };
    const user2 = { id: '2', displayName: 'Bob', username: 'bob', password: 'pass', role: 'admin', createdAt: '2024-01-02T00:00:00.000Z' };
    addUser(user1);
    addUser(user2);
    const users = getUsers();
    expect(users).toHaveLength(2);
    expect(users[0]).toEqual(user1);
    expect(users[1]).toEqual(user2);
  });
});

describe('deleteUser', () => {
  it('deletes a user by id', () => {
    const user1 = { id: '1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' };
    const user2 = { id: '2', displayName: 'Bob', username: 'bob', password: 'pass', role: 'user', createdAt: '2024-01-02T00:00:00.000Z' };
    addUser(user1);
    addUser(user2);
    const result = deleteUser('1');
    expect(result).toBe(true);
    const users = getUsers();
    expect(users).toHaveLength(1);
    expect(users[0].id).toBe('2');
  });

  it('does nothing when deleting a non-existent user id', () => {
    const user1 = { id: '1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' };
    addUser(user1);
    deleteUser('non-existent');
    const users = getUsers();
    expect(users).toHaveLength(1);
  });

  it('handles deleting from an empty list', () => {
    const result = deleteUser('1');
    expect(result).toBe(true);
    const users = getUsers();
    expect(users).toEqual([]);
  });
});

describe('getPosts', () => {
  it('returns an empty array when no posts exist', () => {
    const posts = getPosts();
    expect(posts).toEqual([]);
  });

  it('returns stored posts', () => {
    const mockPosts = [
      { id: 'p1', title: 'Post 1', content: 'Content 1', authorId: '1', authorName: 'Alice', createdAt: '2024-01-01T00:00:00.000Z' },
    ];
    localStorage.setItem('writespace_posts', JSON.stringify(mockPosts));
    const posts = getPosts();
    expect(posts).toEqual(mockPosts);
  });

  it('returns an empty array when localStorage contains corrupted JSON', () => {
    localStorage.setItem('writespace_posts', '{{invalid');
    const posts = getPosts();
    expect(posts).toEqual([]);
  });

  it('returns an empty array when localStorage contains a non-array value', () => {
    localStorage.setItem('writespace_posts', JSON.stringify(42));
    const posts = getPosts();
    expect(posts).toEqual([]);
  });
});

describe('addPost', () => {
  it('adds a post to an empty list', () => {
    const post = { id: 'p1', title: 'Post 1', content: 'Content 1', authorId: '1', authorName: 'Alice', createdAt: '2024-01-01T00:00:00.000Z' };
    const result = addPost(post);
    expect(result).toBe(true);
    const posts = getPosts();
    expect(posts).toHaveLength(1);
    expect(posts[0]).toEqual(post);
  });

  it('appends a post to an existing list', () => {
    const post1 = { id: 'p1', title: 'Post 1', content: 'Content 1', authorId: '1', authorName: 'Alice', createdAt: '2024-01-01T00:00:00.000Z' };
    const post2 = { id: 'p2', title: 'Post 2', content: 'Content 2', authorId: '2', authorName: 'Bob', createdAt: '2024-01-02T00:00:00.000Z' };
    addPost(post1);
    addPost(post2);
    const posts = getPosts();
    expect(posts).toHaveLength(2);
    expect(posts[1]).toEqual(post2);
  });
});

describe('updatePost', () => {
  it('updates an existing post', () => {
    const post = { id: 'p1', title: 'Original', content: 'Original content', authorId: '1', authorName: 'Alice', createdAt: '2024-01-01T00:00:00.000Z' };
    addPost(post);
    const result = updatePost({ id: 'p1', title: 'Updated Title', content: 'Updated content', updatedAt: '2024-01-05T00:00:00.000Z' });
    expect(result).toBe(true);
    const posts = getPosts();
    expect(posts).toHaveLength(1);
    expect(posts[0].title).toBe('Updated Title');
    expect(posts[0].content).toBe('Updated content');
    expect(posts[0].updatedAt).toBe('2024-01-05T00:00:00.000Z');
    expect(posts[0].authorId).toBe('1');
    expect(posts[0].authorName).toBe('Alice');
    expect(posts[0].createdAt).toBe('2024-01-01T00:00:00.000Z');
  });

  it('returns false when updating a non-existent post', () => {
    const result = updatePost({ id: 'non-existent', title: 'Nope' });
    expect(result).toBe(false);
  });

  it('only updates the specified fields', () => {
    const post = { id: 'p1', title: 'Original', content: 'Original content', authorId: '1', authorName: 'Alice', createdAt: '2024-01-01T00:00:00.000Z' };
    addPost(post);
    updatePost({ id: 'p1', title: 'New Title' });
    const posts = getPosts();
    expect(posts[0].title).toBe('New Title');
    expect(posts[0].content).toBe('Original content');
  });

  it('updates the correct post when multiple posts exist', () => {
    const post1 = { id: 'p1', title: 'Post 1', content: 'Content 1', authorId: '1', authorName: 'Alice', createdAt: '2024-01-01T00:00:00.000Z' };
    const post2 = { id: 'p2', title: 'Post 2', content: 'Content 2', authorId: '2', authorName: 'Bob', createdAt: '2024-01-02T00:00:00.000Z' };
    addPost(post1);
    addPost(post2);
    updatePost({ id: 'p2', title: 'Updated Post 2' });
    const posts = getPosts();
    expect(posts[0].title).toBe('Post 1');
    expect(posts[1].title).toBe('Updated Post 2');
  });
});

describe('deletePost', () => {
  it('deletes a post by id', () => {
    const post1 = { id: 'p1', title: 'Post 1', content: 'Content 1', authorId: '1', authorName: 'Alice', createdAt: '2024-01-01T00:00:00.000Z' };
    const post2 = { id: 'p2', title: 'Post 2', content: 'Content 2', authorId: '2', authorName: 'Bob', createdAt: '2024-01-02T00:00:00.000Z' };
    addPost(post1);
    addPost(post2);
    const result = deletePost('p1');
    expect(result).toBe(true);
    const posts = getPosts();
    expect(posts).toHaveLength(1);
    expect(posts[0].id).toBe('p2');
  });

  it('does nothing when deleting a non-existent post id', () => {
    const post = { id: 'p1', title: 'Post 1', content: 'Content 1', authorId: '1', authorName: 'Alice', createdAt: '2024-01-01T00:00:00.000Z' };
    addPost(post);
    deletePost('non-existent');
    const posts = getPosts();
    expect(posts).toHaveLength(1);
  });

  it('handles deleting from an empty list', () => {
    const result = deletePost('p1');
    expect(result).toBe(true);
    const posts = getPosts();
    expect(posts).toEqual([]);
  });
});

describe('getSession', () => {
  it('returns null when no session exists', () => {
    const session = getSession();
    expect(session).toBeNull();
  });

  it('returns the stored session object', () => {
    const mockSession = { userId: '1', username: 'alice', displayName: 'Alice', role: 'user' };
    localStorage.setItem('writespace_session', JSON.stringify(mockSession));
    const session = getSession();
    expect(session).toEqual(mockSession);
  });

  it('returns null when localStorage contains corrupted JSON', () => {
    localStorage.setItem('writespace_session', 'not json!!!');
    const session = getSession();
    expect(session).toBeNull();
  });

  it('returns null when localStorage contains an array', () => {
    localStorage.setItem('writespace_session', JSON.stringify([1, 2, 3]));
    const session = getSession();
    expect(session).toBeNull();
  });

  it('returns null when localStorage contains a string value', () => {
    localStorage.setItem('writespace_session', JSON.stringify('hello'));
    const session = getSession();
    expect(session).toBeNull();
  });

  it('returns null when localStorage contains a number', () => {
    localStorage.setItem('writespace_session', JSON.stringify(42));
    const session = getSession();
    expect(session).toBeNull();
  });

  it('returns null when localStorage contains null', () => {
    localStorage.setItem('writespace_session', JSON.stringify(null));
    const session = getSession();
    expect(session).toBeNull();
  });
});

describe('setSession', () => {
  it('stores a session object in localStorage', () => {
    const mockSession = { userId: '1', username: 'alice', displayName: 'Alice', role: 'user' };
    setSession(mockSession);
    const session = getSession();
    expect(session).toEqual(mockSession);
  });

  it('overwrites an existing session', () => {
    const session1 = { userId: '1', username: 'alice', displayName: 'Alice', role: 'user' };
    const session2 = { userId: '2', username: 'bob', displayName: 'Bob', role: 'admin' };
    setSession(session1);
    setSession(session2);
    const session = getSession();
    expect(session).toEqual(session2);
  });
});

describe('clearSession', () => {
  it('removes the session from localStorage', () => {
    const mockSession = { userId: '1', username: 'alice', displayName: 'Alice', role: 'user' };
    setSession(mockSession);
    expect(getSession()).not.toBeNull();
    clearSession();
    expect(getSession()).toBeNull();
  });

  it('does not throw when no session exists', () => {
    expect(() => clearSession()).not.toThrow();
  });
});

describe('cross-function interactions', () => {
  it('user operations do not affect post operations', () => {
    const user = { id: '1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' };
    const post = { id: 'p1', title: 'Post 1', content: 'Content 1', authorId: '1', authorName: 'Alice', createdAt: '2024-01-01T00:00:00.000Z' };
    addUser(user);
    addPost(post);
    expect(getUsers()).toHaveLength(1);
    expect(getPosts()).toHaveLength(1);
    deleteUser('1');
    expect(getUsers()).toHaveLength(0);
    expect(getPosts()).toHaveLength(1);
  });

  it('session operations do not affect user or post operations', () => {
    const user = { id: '1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' };
    const post = { id: 'p1', title: 'Post 1', content: 'Content 1', authorId: '1', authorName: 'Alice', createdAt: '2024-01-01T00:00:00.000Z' };
    const session = { userId: '1', username: 'alice', displayName: 'Alice', role: 'user' };
    addUser(user);
    addPost(post);
    setSession(session);
    clearSession();
    expect(getSession()).toBeNull();
    expect(getUsers()).toHaveLength(1);
    expect(getPosts()).toHaveLength(1);
  });
});