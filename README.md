# Oaktree Anglican Website Prototype

This repository contains the prototype for the new Oaktree Anglican website, configured to run on **Cloudflare Workers with Static Assets**.

## 🚀 Quick Start (First Time Setup)

If you have just cloned this repository, follow these steps to get your local environment ready:

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Authenticate with Cloudflare:**
    Run this once to link your computer to your Cloudflare account:
    ```bash
    npx wrangler login
    ```

---

## 🛠 Development & Deployment Workflow

### 1. Local Development (Testing)
Before pushing changes live, spin up a local server that mimics the Cloudflare edge environment:
```bash
npm run dev
```
*Open the provided URL (usually `http://localhost:8787`) in your browser to preview your site.*

### 2. Deploying to Production
Once you are happy with your changes, push them live to the internet with a single command:
```bash
npm run deploy
```

---

## 📂 Project Structure

*   `public/`: The production-ready static assets (HTML, CSS, JS). This is what Cloudflare serves to users.
*   `prototype/`: Original source files used during the design phase.
*   `docs/`: Documentation regarding hosting options and project history.
*   `wrangler.toml`: Configuration file for Cloudflare Workers & Assets.
*   `package.json`: Node.js dependency management and automation scripts.

## 💡 Why this architecture?
This project uses the modern **Cloudflare Workers with Static Assets** approach. Unlike traditional static hosting, this setup allows you to easily add server-side logic (JavaScript/TypeScript) alongside your HTML files in a single, unified deployment.
