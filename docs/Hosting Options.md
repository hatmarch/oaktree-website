# Hosting Options for Oaktree Website

This document outlines the primary hosting strategies considered for the Oaktree website, comparing a modern "edge" approach with traditional shared hosting.

## Cloudflare (Recommended Modern Approach)
This approach focuses on high performance, minimal cost, and automated workflows. It is ideal if the site is redesigned as a lightweight, static-first website.

### Cloudflare Pages (Static Site Hosting)
Cloudflare Pages is a high-performance hosting platform designed for modern web frameworks and static sites.
- **Cost:** Offers an incredibly generous **Free Tier** that covers most small-to-medium organizational needs without monthly fees.
- **Performance:** Uses Cloudflare's global edge network, which includes local nodes in Australia (Sydney/Melbourne). This solves the latency issues currently experienced with US-based hosting.
- **Deployment via GitHub:** One of its strongest features is **automatic deployment from GitHub**. By connecting a GitHub repository to Cloudflare Pages, the website will automatically rebuild and deploy every time a change is pushed to the code. This makes updates seamless and provides a built-in "undo" via Git history.
#### Cloudflare Pages Pricing & Limits

Cloudflare Pages is designed for high-volume static hosting with a focus on zero cost for most users.

* **Free Tier:** Includes unlimited bandwidth and up to 500 builds per month.
* **Paid Tiers:** For higher build frequency or advanced enterprise features, paid plans are available (starting at ~$20/mo).
* **Key Limits:** Maximum of 20,000 files per site; maximum single file size of 25 MiB.

#### Non-Profit Options & Team Logins

* **Non-Profit Support:** There is no specific non-profit tier for Pages since the Free tier already includes unlimited static bandwidth. Qualifying charities and public-interest organizations can apply for **Project Galileo**, which provides free Business-plan security/DDoS protection (`$200/mo` value). Cloudflare Zero Trust (for adding login walls to internal pages) is also free for up to 50 users.
* **Multiple Logins (Free Tier):** Supported with **unlimited team members** at no extra cost. Go to **Manage Account > Members** to invite users via their own email addresses with individual 2FA and granular role-based permissions (e.g., restricting access solely to Cloudflare Pages).

### Cloudflare Workers with Static Assets
This is the modern, unified architecture where both code and static files live in one place. It's ideal if you want to add server-side logic or APIs alongside your website.

**Pros:**
* **Unified Deployment:** Code and assets are deployed together as a single unit via `wrangler`.
* **Extensibility:** Makes it incredibly easy to add "smart" features like contact forms, databases (D1), or custom API endpoints using JavaScript/TypeScript.
* **Developer Experience:** Uses the industry-standard Wrangler CLI for local development, testing, and deployment.

**Cons:**
* **Higher Complexity:** Requires a bit more setup (like `package.json` and `wrangler.toml`) compared to simple Pages hosting.
* **Manual Workflow:** Deployment is typically managed via command line/Git rather than the fully automated "zero-config" GitHub connection of standard Pages.

#### Cloudflare Workers Pricing

Workers follow a usage-based pricing model that scales with your application's needs:

* **Free Tier:** Up to 100,000 requests per day at no cost.
* **Paid Plan ($5/month):** Includes the first 10 million requests per month. Additional requests are billed at a very low rate (typically around $0.30 - $0.50 per million extra).

### Data Storage with Cloudflare D1 (SQL Database)

Using Workers allows you to easily integrate **Cloudflare D1**, a serverless SQL database, for dynamic data storage. 

The Free Tier provides roughly **500 MB** of storage. The "lifespan" of this free tier depends entirely on the type of data being stored:

* **Lightweight Data (e.g., Contact Information):** Storing simple records like names and emails (~1 KB per entry) allows for approximately **500,000 entries**. For most organizations, it would take decades to reach this limit.
* **Heavyweight Data (e.g., Long Blog Posts/Articles):** If the database is used to store large amounts of text or long-form content, you will hit the storage ceiling much more rapidly than with simple contact records.

---

## Traditional Shared Hosting (Current Setup)
This represents the existing infrastructure (e.g., HostGator) used for the current WordPress installation.

### cPanel / WordPress Environment
- **Best For:** Maintaining the current WordPress CMS where users manage content through a familiar administrative dashboard and plugins.
- **Pros:** 
    - Familiar "one-click" WordPress installations.
    - Integrated file management via cPanel.
- **Cons:**
    - **Latency:** Servers are often located in the US, leading to slower load times for Australian users.
    - **Cost & Currency:** Often billed in USD, which can lead to fluctuating costs due to exchange rates.
    - **Maintenance:** Requires more manual oversight for security updates and server-side optimizations compared to a managed static approach.
