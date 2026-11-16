# Oaktree Website Prototype

This repository contains the prototype for the new Oaktree Anglican website.

## Deployment with Cloudflare Pages

The site is prepared for hosting on **Cloudflare Pages**. 

### Steps to Deploy:
1. Connect your GitHub/GitLab repository to [Cloudflare Pages](https://pages.cloudflare.com/).
2. When configuring the project, set the following:
   - **Production branch:** `main` (or whichever branch you are using)
   - **Framework preset:** `None` (it's a static site)
   - **Root directory:** `/public`
3. Click **Save and Deploy**.

Every time you push changes to the repository, Cloudflare will automatically rebuild and deploy the updated website.

## Project Structure
- `prototype/`: Original source files for the prototype.
- `public/`: The production-ready static assets (the folder to be used by Cloudflare Pages).
- `docs/`: Documentation regarding hosting options and project history.
