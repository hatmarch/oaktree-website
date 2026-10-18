## Earmarking / Running Part of the Site Outside of WordPress

It is entirely possible to set up directories or sections on the same server/domain that run **outside of WordPress** (e.g., custom static HTML pages, custom PHP web applications, client portals, or independent scripts).

Here is how that works and how you can manage or create non-WordPress sections:

### 1. File & Directory Structure (Server Level)

WordPress generally executes from the root directory (`public_html` or `www`). Any subfolder created directly on the server's file system that does **not** belong to WordPress core folders (like `wp-admin`, `wp-content`, or `wp-includes`) can operate as an isolated directory.

- **Example Structure:**
    
    - `/` (Root directory where WordPress lives)
        
    - `/custom-app/` _(Outside WordPress — can contain independent `index.php`, `index.html`, static assets, or a separate custom script)_
        
    - `/portal/` _(Outside WordPress — completely self-contained sub-application)_
        

When a user visits `[https://oaktreeanglican.org.au/custom-app/](https://oaktreeanglican.org.au/custom-app/)`, the web server serves files directly from that folder rather than routing the request through WordPress.

### 2. How Web Servers Handle the Bypass (`.htaccess` / Nginx rules)

By default, standard web server rules automatically bypass WordPress for real directories and files:

- **Apache (`.htaccess`):** WordPress’s default rewriting rules explicitly state: _"If a directory or file exists on disk, do not send the request to `index.php` (WordPress)."_
    
- **Nginx:** The standard `try_files $uri $uri/ /index.php?$args;` rule behaves the same way—if a static folder/file exists, Nginx serves it directly without triggering WordPress PHP execution.
    

### 3. Creating & Managing Non-WP Folders via WordPress

You can manage or create these subdirectories directly from the WP Admin dashboard using the tools already installed on this site:

- Using `WP File Manager` (Visible in your menu sidebar):
    
    1. Open **WP File Manager** from the left navigation menu.
        
    2. Navigate to the web root folder (where `wp-config.php` lives).
        
    3. Create a new folder (e.g., `app` or `portal`).
        
    4. Upload static files (`index.html`, `style.css`, PHP files, or PDFs) inside that folder.
        
    5. That folder is now live outside WordPress URL routing.
        
- **Using FTP / Web Hosting Control Panel (cPanel / Plesk):**
    
    - Connect via SFTP/FTP (e.g., FileZilla) or hosting File Manager to create directories directly.
        

### 4. Important Considerations for Non-WP Portions

- **Styling & Design:** Pages outside WordPress will **not** share your site’s theme, header, footer, or CSS styling automatically unless you manually reference those assets or mirror the design.
    
- **Security & Authentication:** WordPress login sessions and user permissions do **not** protect non-WordPress directories by default. Access controls (such as HTTP basic authentication or custom auth scripts) must be set up separately for those directories.

## Changing the Main landing page to be out of WP

Yes, the main landing page (the root URL `[https://oaktreeanglican.org.au/](https://oaktreeanglican.org.au/)`) can technically be placed outside of WordPress, though it requires changing how the web server handles the root domain traffic.

Here is how it works, how you can achieve it, and what you need to consider:

### How to Make the Main Landing Page Outside of WordPress

By default, WordPress controls the root URL because of the rewrite rules set up in your hosting environment (such as an `.htaccess` file on Apache or configuration rules on Nginx). To bypass WordPress for the root landing page, you can use the following methods:

1. **Replace the Root `index.php` or `index.html`:**
    
    - In your server's root directory (accessible via FTP or the **WP File Manager** plugin seen in your sidebar), the file that loads when someone visits your domain is typically WordPress's main `index.php`.
        
    - If you place a static `index.html` file in the root directory **and** configure your web server (Apache/Nginx) or `.htaccess` file to prioritize `index.html` over `index.php`, the server will load that static HTML file instead of running WordPress when visitors hit the home URL.
        
2. **Move WordPress into a Subfolder:**
    
    - A common practice for running a custom landing page or a different CMS alongside WordPress is to move the core WordPress installation into a subdirectory (e.g., `/wp/` or `/blog/`).
        
    - You can then point your WordPress settings so that the **Site Address (URL)** is `[https://oaktreeanglican.org.au/wp](https://oaktreeanglican.org.au/wp)` while keeping the **WordPress Address (URL)** pointing to the core folder.
        
    - This leaves the main root directory (`/public_html/`) completely free to host a custom landing page, static application, or alternative framework outside of WordPress entirely, while the rest of the site (like events, blogs, and interior pages) stays inside WordPress.
        

### Key Considerations

- **Loss of WordPress Management for the Homepage:** If the landing page is outside of WordPress, you will no longer be able to edit it using the **WPBakery Page Builder** (shown in your screenshot) or Elementor. Updates would need to be made via raw HTML/CSS files or whatever alternative system you use.
    
- **Navigation & Branding Consistency:** A landing page outside of WordPress will not automatically inherit your WordPress theme’s header, footer, or navigation menus. You would need to manually code or link those elements.
    
- **Alternative (The "WordPress" Way):** If your goal is simply to have a custom-designed home page without moving away from WordPress, you can build a custom landing page _inside_ WordPress using WPBakery or Elementor, and then set that specific page as your static front page under **Settings > Reading**.