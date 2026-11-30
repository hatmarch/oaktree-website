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

### Preview Environments (Workers Builds)
Non-production branches deploy as isolated Previews: separate URL, and a separate KV namespace via the `previews` block in `wrangler.toml`. Previews do not inherit production settings — they use the `previews` block from your branch as source of truth.

**Plain vars** (e.g. `IS_PREVIEW=true`, which enables the preview-only endpoint) live in `[previews.vars]` in `wrangler.toml` — committed to the repo, never secrets. Production must not have this set; without it, `/revalidate_preview` returns 404 everywhere.

**Secrets** (e.g. `GOOGLE_SHEET_ID` pointing at a preview Google Sheet copy, plus `REVALIDATE_SECRET` / `GOOGLE_CLIENT_EMAIL` / `GOOGLE_PRIVATE_KEY` as needed) cannot go in the TOML — they are set with wrangler and never committed:
```bash
# Base config — applies to all previews created from branches off main
npx wrangler preview base-config secret put GOOGLE_SHEET_ID
npx wrangler preview base-config secret list   # names only, never values

# Per-preview (one branch only) — defaults to current git branch
npx wrangler preview secret put GOOGLE_SHEET_ID --name mhilde/whats-on
npx wrangler preview secret list --name mhilde/whats-on
```
Each `put` prompts for the value interactively. Use base config for isolation across all PRs; use per-preview only to override one branch. You can also manage these in Workers & Pages → your worker → Builds (previews base config) or via the API. The preview sheet must be shared with the service account email — that step is manual and outside Cloudflare.

Then repopulate the preview KV cache from whatever sheet is configured:
```bash
PREVIEW_URL=https://<preview>.workers.dev npm run revalidate
# or pass it directly:  npm run revalidate -- https://<preview>.workers.dev
# or put PREVIEW_URL in a gitignored .preview.env and just run: npm run revalidate
```
This calls `GET|POST /revalidate_preview`, which exists only in preview deployments (404 otherwise) and needs no bearer token. The preview URL is printed by the Workers Builds action on each PR — paste it into `.preview.env` once per deploy if you want to skip typing it.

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
