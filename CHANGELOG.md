# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.0.0] - 2024-01-15

### Added

- **Public Landing Page** — Hero section with app branding, feature cards (Write Freely, Private & Local, Instant & Fast), latest posts preview, and footer with navigation links.
- **User Authentication** — Login page with username/password fields, inline error display, and redirect logic for already-authenticated users. Registration page with Display Name, Username, Password, and Confirm Password fields with validation.
- **Hard-Coded Admin Account** — Default admin credentials (`admin` / `admin123`) checked before localStorage users during login.
- **Role-Based Navigation** — Authenticated navbar with role-specific links (admin sees Dashboard, Write, Users; regular users see All Blogs, Write). Public navbar with Login and Get Started buttons for unauthenticated visitors.
- **Route Guards** — `ProtectedRoute` component redirects unauthenticated users to `/login` and non-admin users away from admin routes to `/blogs`.
- **Blog CRUD Operations** — Create new blog posts at `/write` with title and content fields, character counters, and inline validation. Edit existing posts at `/write?edit=:id` with ownership checks (users edit own posts, admins edit any). Read single blog posts at `/blog/:id` with full content display, author info, and avatar. Delete posts with `window.confirm` confirmation dialog.
- **Blog Listing** — Responsive grid layout (1 column mobile, 2 columns tablet, 3 columns desktop) showing all posts sorted newest first. Blog cards display title, truncated excerpt, author name, avatar, date, and edit icon for authorized users. Empty state with call-to-action when no posts exist.
- **Admin Dashboard** — Gradient banner header with admin avatar and welcome message. Four stat cards showing Total Posts, Total Users, Admins, and Users counts. Quick-action buttons for Write Post and Manage Users. Recent posts section displaying the 5 most recent posts with edit and delete controls.
- **User Management** — Admin-only page at `/admin/users` with create user form (Display Name, Username, Password, Role fields). User list displayed as responsive cards with avatar, display name, username, role badge, join date, and delete button. Username uniqueness validation. Prevention of default admin deletion and self-deletion.
- **Avatar Component** — Role-based avatar with crown emoji and violet background for admins, book emoji and indigo background for regular users. Configurable sizes (sm, md, lg).
- **localStorage Persistence** — All data stored in browser localStorage under `writespace_users`, `writespace_posts`, and `writespace_session` keys. Safe JSON parsing with fallbacks for corrupted data. CRUD utilities for users, posts, and session management.
- **Tailwind CSS Theming** — Custom color palette with primary (blue), secondary (purple), accent (pink), and surface (slate) color scales. Utility-first styling throughout all components.
- **Vercel Deployment Support** — `vercel.json` configuration with SPA rewrite rules for client-side routing.
- **Testing Setup** — Vitest configuration with jsdom environment and localStorage mock. Unit tests for authentication logic (`auth.test.js`) and storage utilities (`storage.test.js`). Integration tests for app routing (`App.test.jsx`) covering public routes, protected route redirects, authenticated user access, admin access, navigation flows, and login redirect behavior.