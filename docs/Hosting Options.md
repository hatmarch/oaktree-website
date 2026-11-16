# Hosting Options for Oaktree Website

This document outlines the primary hosting strategies considered for the Oaktree website, comparing a modern "edge" approach with traditional shared hosting.

## Cloudflare (Recommended Modern Approach)
This approach focuses on high performance, minimal cost, and automated workflows. It is ideal if the site is redesigned as a lightweight, static-first website.

### Cloudflare Pages (Static Site Hosting)
Cloudflare Pages is a high-performance hosting platform designed for modern web frameworks and static sites.
- **Cost:** Offers an incredibly generous **Free Tier** that covers most small-to-medium organizational needs without monthly fees.
- **Performance:** Uses Cloudflare's global edge network, which includes local nodes in Australia (Sydney/Melbourne). This solves the latency issues currently experienced with US-based hosting.
- **Deployment via GitHub:** One of its strongest features is **automatic deployment from GitHub**. By connecting a GitHub repository to Cloudflare Pages, the website will automatically rebuild and deploy every time a change is pushed to the code. This makes updates seamless and provides a built-in "undo" via Git history.
#### Cloudflare Pages Free Tier Limitations

Cloudflare Pages allows commercial and organizational use on its Free plan with the following boundaries:
* **Builds:** 1 concurrent build at a time, up to 500 builds per month (20-minute timeout per build).
* **Project Size:** Maximum of 20,000 files per site; maximum single file size of 25 MiB.
* **Custom Domains:** Up to 100 custom domains per project (plus a free `*.pages.dev` subdomain).
* **Bandwidth & Requests:** Free and unlimited for static assets.
* **Serverless (Pages Functions):** Shares the Cloudflare Workers Free tier limit of 100,000 requests per day.
* **Configuration Files:** Up to 2,000 static and 100 dynamic rules in `_redirects`; up to 100 rules in `_headers`.
#### Non-Profit Options & Team Logins

* **Non-Profit Support:** There is no specific non-profit tier for Pages since the Free tier already includes unlimited static bandwidth. Qualifying charities and public-interest organizations can apply for **Project Galileo**, which provides free Business-plan security/DDoS protection (`$200/mo` value). Cloudflare Zero Trust (for adding login walls to internal pages) is also free for up to 50 users.
* **Multiple Logins (Free Tier):** Supported with **unlimited team members** at no extra cost. Go to **Manage Account > Members** to invite users via their own email addresses with individual 2FA and granular role-based permissions (e.g., restricting access solely to Cloudflare Pages).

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
