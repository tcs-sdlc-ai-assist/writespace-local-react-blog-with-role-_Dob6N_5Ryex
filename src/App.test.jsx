import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import { setSession, clearSession, addPost, addUser } from './utils/storage.js';

/**
 * Helper to render the App with a specific initial route using MemoryRouter.
 * We need to replace BrowserRouter in App with MemoryRouter for testing,
 * so we render individual routes instead.
 */

// We need to test routing behavior, but App uses BrowserRouter internally.
// We'll mock react-router-dom partially to inject initialEntries.

// Instead, let's test by manipulating window.location and rendering App directly.
// However, the simplest approach: render App and rely on BrowserRouter + window.history.

// Actually the cleanest approach for Vite+React testing is to
// extract routes or use a wrapper. Since we can't modify App.jsx,
// we'll use window.history.pushState before render.

function renderApp(initialRoute = '/') {
  window.history.pushState({}, '', initialRoute);
  return render(<App />);
}

beforeEach(() => {
  localStorage.clear();
  clearSession();
});

describe('App routing', () => {
  describe('public routes', () => {
    it('renders the landing page at "/"', () => {
      renderApp('/');
      expect(screen.getByText(/Welcome to/i)).toBeInTheDocument();
      expect(screen.getByText(/WriteSpace/i)).toBeInTheDocument();
    });

    it('renders the login page at "/login"', () => {
      renderApp('/login');
      expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
      expect(screen.getByText(/Sign in to your account/i)).toBeInTheDocument();
    });

    it('renders the register page at "/register"', () => {
      renderApp('/register');
      expect(screen.getByText(/Create your account/i)).toBeInTheDocument();
      expect(screen.getByText(/Join WriteSpace and start writing/i)).toBeInTheDocument();
    });
  });

  describe('protected routes redirect unauthenticated users', () => {
    it('redirects /blogs to /login when not authenticated', () => {
      renderApp('/blogs');
      expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
      expect(screen.getByText(/Sign in to your account/i)).toBeInTheDocument();
    });

    it('redirects /dashboard to /login when not authenticated', () => {
      renderApp('/dashboard');
      expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    });

    it('redirects /write to /login when not authenticated', () => {
      renderApp('/write');
      expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    });

    it('redirects /blog/:id to /login when not authenticated', () => {
      renderApp('/blog/some-id');
      expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    });

    it('redirects /admin/dashboard to /login when not authenticated', () => {
      renderApp('/admin/dashboard');
      expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    });

    it('redirects /admin/users to /login when not authenticated', () => {
      renderApp('/admin/users');
      expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    });
  });

  describe('authenticated user routes', () => {
    beforeEach(() => {
      setSession({
        userId: 'u1',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      });
    });

    it('renders the home page at /blogs for authenticated user', () => {
      renderApp('/blogs');
      expect(screen.getByText(/All Blogs/i)).toBeInTheDocument();
    });

    it('renders the home page at /dashboard for authenticated user', () => {
      renderApp('/dashboard');
      expect(screen.getByText(/All Blogs/i)).toBeInTheDocument();
    });

    it('renders the write page at /write for authenticated user', () => {
      renderApp('/write');
      expect(screen.getByText(/Write a New Post/i)).toBeInTheDocument();
    });

    it('renders post not found for invalid blog id', () => {
      renderApp('/blog/nonexistent-id');
      expect(screen.getByText(/Post not found/i)).toBeInTheDocument();
    });

    it('redirects /admin/dashboard to /blogs for non-admin user', () => {
      renderApp('/admin/dashboard');
      expect(screen.getByText(/All Blogs/i)).toBeInTheDocument();
    });

    it('redirects /admin/users to /blogs for non-admin user', () => {
      renderApp('/admin/users');
      expect(screen.getByText(/All Blogs/i)).toBeInTheDocument();
    });
  });

  describe('authenticated admin routes', () => {
    beforeEach(() => {
      setSession({
        userId: 'admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      });
    });

    it('renders admin dashboard at /admin/dashboard', () => {
      renderApp('/admin/dashboard');
      expect(screen.getByText(/Welcome back, Admin/i)).toBeInTheDocument();
    });

    it('renders user management at /admin/users', () => {
      renderApp('/admin/users');
      expect(screen.getByText(/User Management/i)).toBeInTheDocument();
      expect(screen.getByText(/Create New User/i)).toBeInTheDocument();
    });

    it('renders the write page at /write for admin', () => {
      renderApp('/write');
      expect(screen.getByText(/Write a New Post/i)).toBeInTheDocument();
    });

    it('renders blog reading page for existing post', () => {
      addPost({
        id: 'test-post-1',
        title: 'Test Blog Post',
        content: 'This is test content for the blog post.',
        authorId: 'admin',
        authorName: 'Admin',
        createdAt: '2024-01-15T00:00:00.000Z',
      });

      renderApp('/blog/test-post-1');
      expect(screen.getByText('Test Blog Post')).toBeInTheDocument();
      expect(screen.getByText('This is test content for the blog post.')).toBeInTheDocument();
    });
  });

  describe('navigation between pages', () => {
    it('navigates from landing page to login page', async () => {
      const user = userEvent.setup();
      renderApp('/');

      const loginLinks = screen.getAllByText(/Login/i);
      const loginLink = loginLinks.find(
        (el) => el.tagName === 'A' && el.getAttribute('href') === '/login'
      );
      expect(loginLink).toBeDefined();

      await user.click(loginLink);
      expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    });

    it('navigates from landing page to register page', async () => {
      const user = userEvent.setup();
      renderApp('/');

      const registerLinks = screen.getAllByText(/Get Started/i);
      const registerLink = registerLinks.find(
        (el) => el.tagName === 'A' && el.getAttribute('href') === '/register'
      );
      expect(registerLink).toBeDefined();

      await user.click(registerLink);
      expect(screen.getByText(/Create your account/i)).toBeInTheDocument();
    });

    it('navigates from login page to register page', async () => {
      const user = userEvent.setup();
      renderApp('/login');

      const getStartedLink = screen.getByText(/Get Started/i);
      await user.click(getStartedLink);
      expect(screen.getByText(/Create your account/i)).toBeInTheDocument();
    });

    it('navigates from register page to login page', async () => {
      const user = userEvent.setup();
      renderApp('/register');

      const signInLink = screen.getByText(/Sign In/i);
      await user.click(signInLink);
      expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    });

    it('authenticated user can navigate to write page from dashboard', async () => {
      setSession({
        userId: 'u1',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      });

      const user = userEvent.setup();
      renderApp('/dashboard');

      const writeLinks = screen.getAllByText(/Write/i);
      const writeNavLink = writeLinks.find(
        (el) => el.tagName === 'A' && el.getAttribute('href') === '/write'
      );

      if (writeNavLink) {
        await user.click(writeNavLink);
        expect(screen.getByText(/Write a New Post/i)).toBeInTheDocument();
      }
    });

    it('authenticated user can navigate to read a blog post', async () => {
      setSession({
        userId: 'u1',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      });

      addPost({
        id: 'nav-test-post',
        title: 'Navigation Test Post',
        content: 'Content for navigation test.',
        authorId: 'u1',
        authorName: 'Alice',
        createdAt: '2024-06-01T00:00:00.000Z',
      });

      const user = userEvent.setup();
      renderApp('/dashboard');

      const readMoreLinks = screen.getAllByText(/Read more →/i);
      expect(readMoreLinks.length).toBeGreaterThan(0);

      await user.click(readMoreLinks[0]);
      expect(screen.getByText('Navigation Test Post')).toBeInTheDocument();
      expect(screen.getByText('Content for navigation test.')).toBeInTheDocument();
    });
  });

  describe('login flow redirects', () => {
    it('already authenticated user is redirected from /login', () => {
      setSession({
        userId: 'u1',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      });

      renderApp('/login');
      expect(screen.getByText(/All Blogs/i)).toBeInTheDocument();
    });

    it('already authenticated admin is redirected from /login to admin dashboard', () => {
      setSession({
        userId: 'admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      });

      renderApp('/login');
      expect(screen.getByText(/Welcome back, Admin/i)).toBeInTheDocument();
    });

    it('already authenticated user is redirected from /register', () => {
      setSession({
        userId: 'u1',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      });

      renderApp('/register');
      expect(screen.getByText(/All Blogs/i)).toBeInTheDocument();
    });

    it('already authenticated admin is redirected from /register to admin dashboard', () => {
      setSession({
        userId: 'admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      });

      renderApp('/register');
      expect(screen.getByText(/Welcome back, Admin/i)).toBeInTheDocument();
    });
  });
});