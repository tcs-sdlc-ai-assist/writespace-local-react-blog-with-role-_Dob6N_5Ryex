# WriteSpace

Your creative writing space. A local-first blogging platform built with React and Vite, where all data is stored in your browser's localStorage.

## Tech Stack

- **React 18** — UI library
- **Vite 5** — Build tool and dev server
- **React Router DOM 6** — Client-side routing
- **Tailwind CSS 3** — Utility-first CSS framework
- **uuid** — Unique ID generation
- **Vitest** — Unit and integration testing
- **Testing Library** — React component testing

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens the app at [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
```

Outputs production-ready files to the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Run Tests

```bash
npm test
```

## Folder Structure

```
writespace/
├── index.html                  # HTML entry point
├── package.json                # Dependencies and scripts
├── vite.config.js              # Vite configuration
├── vitest.config.js            # Vitest configuration
├── vitest.setup.js             # Test setup (localStorage mock, jest-dom)
├── tailwind.config.js          # Tailwind CSS configuration
├── postcss.config.js           # PostCSS configuration
├── vercel.json                 # Vercel deployment config (SPA rewrites)
├── public/                     # Static assets
│   └── vite.svg
├── src/
│   ├── main.jsx                # React entry point
│   ├── App.jsx                 # Root component with routing
│   ├── App.test.jsx            # App routing integration tests
│   ├── index.css               # Tailwind CSS imports
│   ├── components/
│   │   ├── Avatar.jsx          # Role-based avatar component
│   │   ├── BlogCard.jsx        # Blog post card for grid display
│   │   ├── Navbar.jsx          # Authenticated navigation bar
│   │   ├── ProtectedRoute.jsx  # Route guard (auth + role check)
│   │   ├── PublicNavbar.jsx    # Public navigation bar
│   │   ├── StatCard.jsx        # Admin dashboard stat tile
│   │   └── UserRow.jsx         # User management row/card
│   ├── pages/
│   │   ├── AdminDashboard.jsx  # Admin overview with stats and recent posts
│   │   ├── Home.jsx            # Blog listing page
│   │   ├── LandingPage.jsx     # Public landing page with hero and features
│   │   ├── LoginPage.jsx       # Login form
│   │   ├── ReadBlog.jsx        # Single blog post view
│   │   ├── RegisterPage.jsx    # Registration form
│   │   ├── UserManagement.jsx  # Admin user CRUD
│   │   └── WriteBlog.jsx       # Create/edit blog post
│   └── utils/
│       ├── auth.js             # Authentication logic (login, register, logout)
│       ├── auth.test.js        # Auth utility tests
│       ├── storage.js          # localStorage CRUD operations
│       └── storage.test.js     # Storage utility tests
```

## Route Map

| Path               | Component         | Access       | Description                        |
| ------------------ | ----------------- | ------------ | ---------------------------------- |
| `/`                | LandingPage       | Public       | Hero, features, latest posts       |
| `/login`           | LoginPage         | Public       | User login form                    |
| `/register`        | RegisterPage      | Public       | User registration form             |
| `/blogs`           | Home              | Authenticated | All blog posts grid                |
| `/dashboard`       | Home              | Authenticated | All blog posts grid (alias)        |
| `/write`           | WriteBlog         | Authenticated | Create a new blog post             |
| `/edit/:id`        | WriteBlog         | Authenticated | Edit an existing blog post         |
| `/blog/:id`        | ReadBlog          | Authenticated | Read a single blog post            |
| `/admin/dashboard` | AdminDashboard    | Admin only   | Admin overview with stats          |
| `/admin/users`     | UserManagement    | Admin only   | Create and manage users            |

### Route Guards

- **Unauthenticated users** are redirected to `/login` when accessing protected routes.
- **Non-admin users** are redirected to `/blogs` when accessing admin routes.
- **Already authenticated users** are redirected from `/login` and `/register` to their dashboard.

## localStorage Schema

All data is persisted in the browser's localStorage under the following keys:

### `writespace_users`

Array of user objects.

```json
[
  {
    "id": "uuid-string",
    "displayName": "Alice",
    "username": "alice",
    "password": "plaintext-password",
    "role": "user",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### `writespace_posts`

Array of post objects.

```json
[
  {
    "id": "uuid-string",
    "title": "My First Post",
    "content": "Post content here...",
    "authorId": "uuid-string",
    "authorName": "Alice",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-02T00:00:00.000Z"
  }
]
```

### `writespace_session`

Current session object (or absent when logged out).

```json
{
  "userId": "uuid-string",
  "username": "alice",
  "displayName": "Alice",
  "role": "user"
}
```

### Hard-Coded Admin

A default admin account is available without registration:

- **Username:** `admin`
- **Password:** `admin123`
- **Role:** `admin`

This account is checked before localStorage users during login.

## Default Credentials

| Role  | Username | Password   |
| ----- | -------- | ---------- |
| Admin | `admin`  | `admin123` |

New user accounts can be created via the registration page (assigned `user` role) or via the admin user management page (any role).

## Usage Guide

1. **Visit the landing page** at `/` to learn about WriteSpace.
2. **Register** a new account at `/register` or **log in** with existing credentials at `/login`.
3. **Browse posts** on the dashboard at `/blogs` or `/dashboard`.
4. **Write a post** by clicking "Write Post" or navigating to `/write`.
5. **Read a post** by clicking on a blog card or "Read more" link.
6. **Edit or delete** your own posts from the post view page.
7. **Admin users** can access `/admin/dashboard` for platform stats and `/admin/users` to manage user accounts.
8. **Admins** can edit and delete any post across the platform.

## Deployment

### Vercel

The project includes a `vercel.json` with SPA rewrite rules for client-side routing.

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the project in [Vercel](https://vercel.com).
3. Vercel auto-detects Vite — no additional configuration needed.
4. Deploy. The `vercel.json` rewrites ensure all routes serve `index.html`.

### Manual Deployment

1. Run `npm run build` to generate the `dist/` directory.
2. Serve the `dist/` folder with any static file server.
3. Configure the server to redirect all routes to `index.html` for SPA support.

## License

Private