# Oaktree Website Prototype

This repository contains the prototype for the new Oaktree Anglican website, configured to run on **Cloudflare Workers with Static Assets**.

## Deployment Workflow (Workers)

Unlike a standard Pages deployment, this project uses `wrangler` to manage its lifecycle. 

### Prerequisites
- [Node.js](https://nodejs.org/) installed locally.
- A Cloudflare account.

### Local Development & Deployment

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run a local preview server:**
   This will spin up a local version of the Worker so you can test your site before pushing it live.
   ```bash
   npm run dev
   ```

3. **Deploy to Cloudflare:**
   This command pushes your code and assets directly to the Cloudflare edge network.
   ```bash
   npm run deploy
   ```

## Project Structure
- `public/`: The production-ready static assets (the folder used by the Worker).
- `prototype/`: Original source files for the prototype.
- `docs/`: Documentation regarding hosting options and project history.
- `wrangler.toml`: Configuration file for Cloudflare Workers & Assets.
- `package.json`: Node.js dependency management.

## Why Workers?
This setup uses the modern "Workers with Static Assets" architecture, allowing you to easily add server-side logic (JavaScript/TypeScript) alongside your static HTML files in a single unified deployment.
