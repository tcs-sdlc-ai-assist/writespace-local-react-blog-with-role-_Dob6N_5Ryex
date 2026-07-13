# Deployment

This document covers deploying WriteSpace to production. WriteSpace is a fully static, client-side React application with no backend or database — all data is stored in the user's browser via localStorage.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Build](#build)
- [Vercel Deployment](#vercel-deployment)
  - [Git Integration (Recommended)](#git-integration-recommended)
  - [Vercel CLI](#vercel-cli)
  - [vercel.json Configuration](#vercel-json-configuration)
- [SPA Routing](#spa-routing)
- [Environment Variables](#environment-variables)
- [CI/CD via Vercel Git Integration](#cicd-via-vercel-git-integration)
- [Manual / Other Hosting](#manual--other-hosting)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

- **Node.js 18+** and **npm** installed locally
- A [Vercel](https://vercel.com) account (for Vercel deployment)
- Repository hosted on **GitHub**, **GitLab**, or **Bitbucket** (for Git integration)

## Build

WriteSpace uses [Vite](https://vitejs.dev/) as its build tool. To create a production build:

```bash
npm install
npm run build
```

This outputs optimized static files to the `dist/` directory:

```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   └── index-[hash].css
└── vite.svg
```

To preview the production build locally:

```bash
npm run preview
```

This serves the `dist/` folder at `http://localhost:4173` by default.

To run tests before deploying:

```bash
npm test
```

---

## Vercel Deployment

### Git Integration (Recommended)

The simplest way to deploy WriteSpace is through Vercel's Git integration:

1. **Push your repository** to GitHub, GitLab, or Bitbucket.
2. **Log in** to [Vercel](https://vercel.com) and click **"Add New Project"**.
3. **Import** your repository from the Git provider.
4. Vercel auto-detects the Vite framework. Verify the following settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
5. Click **"Deploy"**.

Vercel will build and deploy the application. The included `vercel.json` handles SPA routing automatically.

### Vercel CLI

You can also deploy using the [Vercel CLI](https://vercel.com/docs/cli):

```bash
# Install the Vercel CLI globally
npm install -g vercel

# Log in to your Vercel account
vercel login

# Deploy from the project root
vercel

# Deploy to production
vercel --prod
```

The CLI will prompt you to link the project to your Vercel account and configure build settings on the first run.

### vercel.json Configuration

The project includes a `vercel.json` file at the repository root:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

**What this does:**

- Catches all incoming requests regardless of the URL path.
- Rewrites them to serve `index.html`, allowing React Router to handle client-side routing.
- Without this configuration, navigating directly to a route like `/blogs` or `/admin/dashboard` would return a 404 from the static file server.

This file is automatically picked up by Vercel during deployment — no additional configuration is needed.

---

## SPA Routing

WriteSpace is a Single Page Application (SPA) using React Router DOM v6 with `BrowserRouter`. All routing is handled client-side in the browser.

**Key requirement:** The hosting server must serve `index.html` for all URL paths that do not match a static file. This ensures that:

- Direct navigation to `/blogs`, `/write`, `/admin/dashboard`, etc. loads the app correctly.
- Page refreshes on any route work as expected.
- Deep links shared between users resolve properly.

The `vercel.json` rewrite rules handle this for Vercel. For other hosting providers, equivalent configuration is required (see [Manual / Other Hosting](#manual--other-hosting)).

### Route Map

| Path               | Access         | Description                  |
| ------------------ | -------------- | ---------------------------- |
| `/`                | Public         | Landing page                 |
| `/login`           | Public         | Login form                   |
| `/register`        | Public         | Registration form            |
| `/blogs`           | Authenticated  | All blog posts               |
| `/dashboard`       | Authenticated  | All blog posts (alias)       |
| `/write`           | Authenticated  | Create a new post            |
| `/edit/:id`        | Authenticated  | Edit an existing post        |
| `/blog/:id`        | Authenticated  | Read a single post           |
| `/admin/dashboard` | Admin only     | Admin overview with stats    |
| `/admin/users`     | Admin only     | User management              |

---

## Environment Variables

**WriteSpace does not require any environment variables.**

The application is entirely client-side with all data stored in the browser's localStorage. There are no API keys, database connection strings, or server-side secrets to configure.

- No `.env` file is needed for development or production.
- No environment variables need to be set in Vercel's project settings.
- The `import.meta.env` Vite mechanism is not used by the application.

---

## CI/CD via Vercel Git Integration

When connected through Vercel's Git integration, the following CI/CD workflow is automatic:

### Production Deployments

- Every push to the **main** (or **master**) branch triggers a production deployment.
- Vercel runs `npm install` followed by `npm run build`.
- The `dist/` output is deployed to your production URL.

### Preview Deployments

- Every **pull request** or push to a **non-production branch** triggers a preview deployment.
- Each preview deployment gets a unique URL for testing and review.
- Preview URLs are automatically posted as comments on pull requests (GitHub).

### Build Process

On each deployment, Vercel executes:

```
npm install        → Installs dependencies from package.json
npm run build      → Runs "vite build", outputs to dist/
```

The build output is then served as static files with the rewrite rules from `vercel.json` applied.

### Custom Build Settings

If you need to override the defaults, you can configure them in the Vercel dashboard under **Project Settings → General**:

| Setting           | Value           |
| ----------------- | --------------- |
| Framework Preset  | Vite            |
| Build Command     | `npm run build` |
| Output Directory  | `dist`          |
| Install Command   | `npm install`   |
| Node.js Version   | 18.x            |

---

## Manual / Other Hosting

To deploy WriteSpace on any static file hosting provider:

1. **Build the project:**

   ```bash
   npm install
   npm run build
   ```

2. **Upload the `dist/` directory** to your hosting provider.

3. **Configure SPA fallback routing.** This is critical — all routes must serve `index.html`.

### Provider-Specific Configuration

**Nginx:**

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**Apache (.htaccess in `dist/`):**

```apache
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

**Netlify (`_redirects` file in `dist/` or `public/`):**

```
/*    /index.html   200
```

**GitHub Pages:** GitHub Pages does not natively support SPA routing. You would need a 404.html workaround or use a hash-based router instead.

---

## Troubleshooting

### 404 errors on page refresh

The hosting server is not configured to serve `index.html` for all routes. Ensure SPA fallback routing is set up correctly. On Vercel, verify that `vercel.json` exists at the repository root with the rewrite rules.

### Blank page after deployment

- Open the browser developer console and check for errors.
- Verify the build completed without errors by running `npm run build` locally.
- Ensure the `dist/` directory contains `index.html` and the `assets/` folder.

### Styles not loading

- Confirm that `tailwindcss` and `autoprefixer` are listed in `devDependencies` in `package.json`.
- Verify `postcss.config.js` and `tailwind.config.js` are present at the repository root.
- Run `npm run build` locally and check that a CSS file is generated in `dist/assets/`.

### Data not persisting

WriteSpace stores all data in the browser's localStorage. Data is:

- **Per-browser:** Data created in Chrome is not available in Firefox on the same machine.
- **Per-domain:** Data is scoped to the deployment URL.
- **Not synced:** There is no server-side storage or synchronization between devices.
- **Clearable:** Clearing browser data or localStorage will remove all posts, users, and sessions.

This is by design. WriteSpace is a local-first application.

### Tests failing before deployment

Run the test suite locally to verify:

```bash
npm test
```

All tests should pass before deploying. The test suite covers authentication logic, storage utilities, and application routing.