# Hosting Options for Oaktree Website

This document outlines the primary hosting strategies considered for the Oaktree website, comparing a modern "edge" approach with traditional shared hosting.

## Cloudflare (Recommended Modern Approach)
This approach focuses on high performance, minimal cost, and automated workflows. It is ideal if the site is redesigned as a lightweight, static-first website.

### Cloudflare Pages (Static Site Hosting)
Cloudflare Pages is a high-performance hosting platform designed for modern web frameworks and static sites.
- **Cost:** Offers an incredibly generous **Free Tier** that covers most small-to-medium organizational needs without monthly fees.
- **Performance:** Uses Cloudflare's global edge network, which includes local nodes in Australia (Sydney/Melbourne). This solves the latency issues currently experienced with US-based hosting.
- **Deployment via GitHub:** One of its strongest features is **automatic deployment from GitHub**. By connecting a GitHub repository to Cloudflare Pages, the website will automatically rebuild and deploy every time a change is pushed to the code. This makes updates seamless and provides a built-in "undo" via Git history.

### Cloudflare Registrar & DNS
- **Cost:** Acts as a wholesale registrar, meaning you pay the direct cost of the domain without the typical retail markups found elsewhere.
- **Management:** Consolidates domain registration, DNS management, and SSL security into a single, easy-to-use dashboard.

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
