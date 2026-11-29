# Oaktree Anglican Website Prototype

This repository contains the prototype for the new Oaktree Anglican website, configured to run on **Cloudflare Workers with Static Assets**. It also hosts a small headless CMS that serves published events from a Google Sheet via Cloudflare KV (see `docs/CMS-Google Workspace.md`).

## 🚀 Quick Start (First Time Setup)

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Authenticate with Cloudflare:**
   ```bash
   npx wrangler login
   ```
3. **Set up local secrets (never committed):**
   Copy the placeholders in `.dev.vars` and fill in real values — or create it from scratch:
   ```bash
   REVALIDATE_SECRET=<openssl rand -hex 32>
   GOOGLE_CLIENT_EMAIL=<service account email>
   GOOGLE_PRIVATE_KEY=<PEM, single line with literal \n separators>
   GOOGLE_SHEET_ID=<Google Sheet ID>
   ```
   `.dev.vars` is gitignored; wrangler reads it automatically for local dev. For production, set the same four values with `npx wrangler secret put <NAME>` (never commit them).
4. **Regenerate types** after changing `wrangler.toml` or `.dev.vars`:
   ```bash
   npx wrangler types
   ```

---

## 🛠 Development & Deployment Workflow

### 1. Local Development (Testing)
```bash
npm run dev
```
*Open the provided URL (usually `http://localhost:8787`) in your browser to preview your site. The CMS worker serves published events at `GET /posts` and revalidates from Google Sheets via `POST /revalidate` (requires the bearer token from `REVALIDATE_SECRET`).*

### 2. Deploying to Production
```bash
npm run deploy
```
Before deploying, confirm production secrets exist with `npx wrangler secret list` and that the Google Sheet is shared (Viewer) with the service account email in your env.

---

## 📂 Project Structure

*   `public/`: The static assets (HTML, CSS, JS) served by Cloudflare.
*   `prototype/`: Original source files used during the design phase.
*   `src/index.ts`: The CMS worker — fetches published events from Google Sheets and serves them from KV.
*   `src/columns.ts`: Column-name constants + per-column comments; the worker maps sheet columns to these by header name (order does not matter).
*   `worker-configuration.d.ts`: Generated env types (run `npx wrangler types` after changing config or secrets).
*   `docs/`: Documentation regarding hosting options, project history, and the CMS design.
*   `wrangler.toml`: Cloudflare Workers & Assets configuration (KV binding included; no secrets here).
*   `package.json`: Node.js dependency management and automation scripts.

## 💡 Why this architecture?
This project uses the modern **Cloudflare Workers with Static Assets** approach. Unlike traditional static hosting, this setup allows you to easily add server-side logic (JavaScript/TypeScript) alongside your HTML files in a single, unified deployment.
