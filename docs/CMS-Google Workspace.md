# Questions

- [ ] How is the newsletter currently sent out and mail merged?
# Google Workspace as Headless CMS

It is possible to use the Google Workspace's Sheets and Docs as a Headless CMS that integrates with Cloudflare Workers.

| Pros                                                                       | Cons                                                        |
| -------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Does not cost extra; uses existing workspace subscription                  | Little bit home grown and fragile                           |
| Might be able to write up newsletter onceand have it published to the site | No WYSIWYG support; docs need to be converted to HTML later |
|                                                                            |                                                             |
At a high level, here is how they would integrate:

- **Google Sheets (Content Index & Structured Data).** Use a single spreadsheet to track blog post metadata (Title, Slug, Status, Publish Date, Google Doc ID) or structured site data (pricing tables, directories, FAQs).
- **Google Docs (Long-Form Content).** Store each blog post or article as a separate Google Doc inside a shared Drive folder, referencing its Document ID in your Google Sheet.
- **Cloudflare Worker (API & Transformer).** Acts as your backend. It authenticates with Google, fetches the Sheet and Docs, converts the Doc JSON tree into HTML or Markdown, and serves it to your frontend.
- **Cloudflare KV or Cache API (Edge Storage).** Stores the compiled HTML/JSON at the edge so your site loads in milliseconds and never hits Google's API rate limits.
- **Google Apps Script (Instant Cache Purge).** A small script attached to your Sheet or Docs that sends a webhook to your Worker whenever an editor clicks "Publish" or edits a post, immediately refreshing the Cloudflare cache.

This option is a little bit on the "home grown" side but it uses existing (free) functionality and workflows the church is already using.
# Google Workspace + Cloudflare Workers Headless CMS Architecture

This guide outlines how to use **Google Sheets** and **Google Docs** as a headless CMS powered by **Cloudflare Workers** and **Cloudflare KV**, complete with a one-click **Google Apps Script** publish workflow.

---

## 1. System Architecture Overview

```
+-------------------------------------------------------------------+
|                        GOOGLE WORKSPACE                           |
|                                                                   |
|  [Google Sheets] (Metadata, Slugs, Status, Doc IDs)               |
|         |                                                         |
|         +--> [Google Docs] (Long-form Rich Text Content)          |
|         |                                                         |
|  [Apps Script "Publish" Button]                                   |
+---------|---------------------------------------------------------+
          |
          |  POST /revalidate (Authorization: Bearer <SECRET>)
          v
+-------------------------------------------------------------------+
|                     CLOUDFLARE EDGE NETWORK                       |
|                                                                   |
|  [Cloudflare Worker]                                              |
|    1. Verifies shared webhook secret                              |
|    2. Authenticates with Google API via Service Account JWT       |
|    3. Fetches Sheet rows & Doc JSON, parses into clean JSON/HTML  |
|    4. Writes compiled payload to Cloudflare KV                    |
|         |                                                         |
|         v                                                         |
|  [Cloudflare KV] (Global Edge Cache)                              |
|         |                                                         |
|         v                                                         |
|  Public Visitors (GET /posts -> Served in milliseconds from KV)   |
+-------------------------------------------------------------------+
```

### Component Roles
- **Google Sheets (Content Index & Structured Data):** Stores post metadata (`Title`, `Slug`, `Status`, `Publish Date`, `Doc ID`) or structured tables (directories, FAQs, pricing).
- **Google Docs (Rich-Text Editor):** Stores individual articles or pages. Each document is referenced by its Document ID in the master Google Sheet.
- **Google Apps Script (Webhook Trigger):** Adds a custom menu button in Google Sheets so editors can push updates to Cloudflare on demand.
- **Cloudflare Worker (API & Transformer):** Handles Google Service Account authentication, fetches raw Workspace data, parses Google Docs JSON into HTML/Markdown, and updates edge storage.
- **Cloudflare KV (Edge Cache):** Serves compiled content to public visitors with ultra-low latency while protecting your site from Google API rate limits.

---

## 2. Step-by-Step Setup Guide

### Step 1: Configure Google Cloud & Service Account
1. Open the Google Cloud Console and create a new project.
2. Enable the **Google Sheets API** and **Google Docs API**.
3. Navigate to **IAM & Admin > Service Accounts** and create a new service account (e.g., `cms-reader`).
4. Generate a **JSON key** for the service account and download it. Note the `client_email` and `private_key` fields.
5. Share your master **Google Sheet** and the **Google Drive folder** containing your Docs with the service account's `client_email` (grant **Viewer** access).

### Step 2: Set Up Cloudflare KV & Secrets
1. Create a KV namespace for your CMS cache:
   ```bash
   npx wrangler kv namespace create CMS_KV
   ```
2. Add the generated `id` binding to your `wrangler.toml`:
   ```toml
   [[kv_namespaces]]
   binding = "CMS_KV"
   id = "<YOUR_KV_NAMESPACE_ID>"
   ```
3. Generate a random webhook secret (e.g., using `openssl rand -hex 32`) and save your secrets to Cloudflare Workers:
   ```bash
   npx wrangler secret put REVALIDATE_SECRET
   npx wrangler secret put GOOGLE_CLIENT_EMAIL
   npx wrangler secret put GOOGLE_PRIVATE_KEY
   npx wrangler secret put GOOGLE_SHEET_ID
   ```

---

## 3. Google Apps Script Publish Workflow

Instead of polling Google APIs on every visitor request, editors trigger a webhook whenever content is ready to go live.

### Store the Secret in Apps Script
1. Open your master Google Sheet and navigate to **Extensions > Apps Script**.
2. Click **Project Settings** (gear icon) in the left sidebar.
3. Under **Script Properties**, click **Add script property**:
   - **Property:** `REVALIDATE_SECRET`
   - **Value:** *(Paste the exact same random string stored in Cloudflare)*
4. Click **Save script properties**.

### Apps Script Code (`Code.gs`)
Paste the following into the Apps Script editor:

```javascript
// Adds a custom menu to Google Sheets when opened
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Website')
    .addItem('Publish Changes', 'publishToCloudflare')
    .addToUi();
}

// Sends an authenticated POST request to the Worker /revalidate endpoint
function publishToCloudflare() {
  const ui = SpreadsheetApp.getUi();
  const scriptProperties = PropertiesService.getScriptProperties();
  const secret = scriptProperties.getProperty('REVALIDATE_SECRET');
  const workerUrl = 'https://your-worker.your-subdomain.workers.dev/revalidate';

  if (!secret) {
    ui.alert('Error: REVALIDATE_SECRET is missing in Script Properties.');
    return;
  }

  try {
    const response = UrlFetchApp.fetch(workerUrl, {
      method: 'post',
      headers: {
        'Authorization': 'Bearer ' + secret,
        'Content-Type': 'application/json'
      },
      payload: JSON.stringify({
        triggeredBy: Session.getActiveUser().getEmail(),
        timestamp: new Date().toISOString()
      }),
      muteHttpExceptions: true
    });

    if (response.getResponseCode() === 200) {
      ui.alert('Success! Website cache has been updated.');
    } else {
      ui.alert('Failed (' + response.getResponseCode() + '): ' + response.getContentText());
    }
  } catch (error) {
    ui.alert('Network Error: ' + error.toString());
  }
}
```

---

## 4. Cloudflare Worker Implementation (`src/index.ts`)

Because Cloudflare Workers run in V8 isolates, use the standard Web Crypto API (`crypto.subtle`) to sign a JWT and exchange it for a Google OAuth 2.0 access token.

```typescript
export interface Env {
  CMS_KV: KVNamespace;
  REVALIDATE_SECRET: string;
  GOOGLE_CLIENT_EMAIL: string;
  GOOGLE_PRIVATE_KEY: string;
  GOOGLE_SHEET_ID: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 1. Protected Webhook Endpoint (Triggered by Google Apps Script)
    if (url.pathname === '/revalidate' && request.method === 'POST') {
      const authHeader = request.headers.get('Authorization');
      if (authHeader !== `Bearer ${env.REVALIDATE_SECRET}`) {
        return new Response('Unauthorized', { status: 401 });
      }

      try {
        const accessToken = await getGoogleAccessToken(
          env.GOOGLE_CLIENT_EMAIL,
          env.GOOGLE_PRIVATE_KEY
        );

        const posts = await fetchAndCompileContent(accessToken, env.GOOGLE_SHEET_ID);
        await env.CMS_KV.put('published_posts', JSON.stringify(posts));

        return new Response(JSON.stringify({ revalidated: true, count: posts.length }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
      }
    }

    // 2. Public Read Endpoint (Served directly from Cloudflare KV)
    if (url.pathname === '/posts' && request.method === 'GET') {
      const cached = await env.CMS_KV.get('published_posts');
      return new Response(cached || '[]', {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    return new Response('Not Found', { status: 404 });
  },
};

// --- Google OAuth2 Service Account JWT Helper ---

async function getGoogleAccessToken(clientEmail: string, privateKeyPem: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const claimSet = {
    iss: clientEmail,
    scope: 'https://www.googleapis.com/auth/spreadsheets.readonly https://www.googleapis.com/auth/documents.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedClaimSet = base64UrlEncode(JSON.stringify(claimSet));
  const unsignedToken = `${encodedHeader}.${encodedClaimSet}`;

  const cryptoKey = await importPrivateKey(privateKeyPem);
  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    new TextEncoder().encode(unsignedToken)
  );

  const signedJwt = `${unsignedToken}.${base64UrlEncode(signature)}`;

  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: signedJwt,
    }),
  });

  const tokenData: any = await tokenResponse.json();
  if (!tokenData.access_token) {
    throw new Error('Failed to obtain Google access token');
  }
  return tokenData.access_token;
}

async function importPrivateKey(pem: string): Promise<CryptoKey> {
  const cleanPem = pem
    .replace(/\\n/g, '\n')
    .replace('-----BEGIN PRIVATE KEY-----', '')
    .replace('-----END PRIVATE KEY-----', '')
    .replace(/\s+/g, '');

  const binaryDer = Uint8Array.from(atob(cleanPem), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey(
    'pkcs8',
    binaryDer.buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
}

function base64UrlEncode(input: string | ArrayBuffer): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// --- Content Fetching & Parsing ---

async function fetchAndCompileContent(accessToken: string, sheetId: string) {
  const sheetUrl = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/Sheet1!A1:E100`;
  const sheetRes = await fetch(sheetUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const sheetJson: any = await sheetRes.json();
  const rows: string[][] = sheetJson.values || [];

  // Assumes Row 1 headers: [Title, Slug, Status, PublishDate, DocId]
  const [, ...dataRows] = rows;
  const publishedPosts = [];

  for (const row of dataRows) {
    const [title, slug, status, publishDate, docId] = row;
    if (status?.toLowerCase() !== 'published' || !docId) continue;

    const docUrl = `https://docs.googleapis.com/v1/documents/${docId}`;
    const docRes = await fetch(docUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const docJson: any = await docRes.json();

    publishedPosts.push({
      title,
      slug,
      publishDate,
      html: parseGoogleDocToHtml(docJson),
    });
  }

  return publishedPosts;
}

function parseGoogleDocToHtml(doc: any): string {
  const content = doc.body?.content || [];
  let html = '';

  for (const element of content) {
    if (!element.paragraph) continue;

    const style = element.paragraph.paragraphStyle?.namedStyleType || 'NORMAL_TEXT';
    const text = (element.paragraph.elements || [])
      .map((el: any) => el.textRun?.content || '')
      .join('')
      .trim();

    if (!text) continue;

    if (style === 'HEADING_1') html += `<h1>${escapeHtml(text)}</h1>\n`;
    else if (style === 'HEADING_2') html += `<h2>${escapeHtml(text)}</h2>\n`;
    else if (style === 'HEADING_3') html += `<h3>${escapeHtml(text)}</h3>\n`;
    else html += `<p>${escapeHtml(text)}</p>\n`;
  }

  return html;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
```

---

## 5. Production Best Practices & Gotchas

- **Expiring Image URLs:** Embedded images returned by the Google Docs API use temporary Google CDN links that expire quickly. Host images in **Cloudflare R2** (or another public object store) and reference those URLs, or have your Worker download embedded images into R2 during `/revalidate`.
- **Draft Isolation:** Always enforce `status === 'published'` inside the Cloudflare Worker before writing to KV so unpublished rows never leak to your public API.
- **Zero-Code KV Alternative:** If you prefer not to maintain a `/revalidate` route in your Worker, Apps Script can write directly to Cloudflare's KV REST API (`PUT /accounts/{account_id}/storage/kv/namespaces/{namespace_id}/values/{key_name}`) using a Cloudflare API Token with `Workers KV Storage:Edit` permissions stored in Script Properties.
