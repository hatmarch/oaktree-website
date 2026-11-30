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
4. For local development, create a gitignored `.dev.vars` file in the repo root with the same four keys (the private key as a single line with literal `\n` separators) and run `npx wrangler types` to regenerate env types. Never commit this file — it is ignored by `.gitignore`, but double-check before staging anything.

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

### Keeping `Code.gs` in this repo
The script can live in version control and be pushed to the bound project with [clasp](https://github.com/google/clasp) (Google's official Apps Script CLI): install it, run `clasp login`, create a `.clasp.json` pointing at the spreadsheet-bound script ID, keep `Code.gs` in `apps-script/` (see [apps-script/README.md](../apps-script/README.md) for the full setup), and deploy with `clasp push`. The secret stays in Script Properties (not in git); clasp does not manage those — set them once manually or via the Apps Script API.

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
      const data = JSON.parse(response.getContentText());
      ui.alert('Success! Website cache updated — ' + data.count + ' event(s) published.');
    } else {
      let message = response.getContentText();
      try {
        const err = JSON.parse(message).error;
        if (err && err.code) message = err.code + ': ' + err.message;
      } catch (e) {} // non-JSON body — show raw text
      ui.alert('Failed (' + response.getResponseCode() + '): ' + message);
    }
  } catch (error) {
    ui.alert('Network Error: ' + error.toString());
  }
}
```

---

## 4. Cloudflare Worker Implementation (`src/index.ts`)

The worker is implemented in `src/index.ts` and uses the generated global `Env` from `worker-configuration.d.ts` (run `npx wrangler types` after changing `wrangler.toml` or `.dev.vars`). Key behaviors:

- **Header-name column mapping** — columns are matched by header name, not position. Column names and their meanings live in `src/columns.ts` (one constant per column with a comment explaining what it holds); unknown headers are ignored and the range is built dynamically from the sheet's grid properties, so reordering or adding columns does not break parsing. Required columns (`Title`, `Status`) abort with a clear error if missing.
- **Structured errors** — every failure returns JSON of the shape `{ "error": { "code": "...", "message": "..." } }` so the publish script can distinguish problems at a glance:
  - `UNAUTHORIZED` (401) — bad bearer token
  - `MISSING_REQUIRED_COLUMN` / `EMPTY_SHEET` / `NO_SHEETS_FOUND` (400) — sheet schema/config problem; the message names the missing column(s)
  - `GOOGLE_AUTH_FAILED` / `SHEETS_API_ERROR` (502) — Google-side failure (bad key, API disabled, permission denied)
  - `INTERNAL_ERROR` (500) — anything unexpected
- **Filtering** — only rows with `Status === 'published'` and a non-empty title are served; the internal status field is stripped from the public payload. Empty cells are omitted from event objects, so consumers should use optional chaining.
- **Endpoints** — `POST /revalidate` (protected by `REVALIDATE_SECRET`) fetches the sheet, writes compiled events to KV under the key `events`; `GET /posts` serves that JSON publicly with CORS enabled. Static assets in `public/` are served first and fall through to the worker for unmatched paths.
- **Preview environment** — Workers Builds deploys each non-production branch as a Preview (separate URL, separate KV namespace via the `previews` block in `wrangler.toml`). Previews get their own secrets/variables from the previews base config: `IS_PREVIEW=true` lives in `[previews.vars]` in `wrangler.toml`, and preview-only values of `GOOGLE_SHEET_ID` / `REVALIDATE_SECRET` / etc. are set with `npx wrangler preview base-config secret put <KEY>` (never in production). Inside a Preview, `GET|POST /revalidate_preview` repopulates the preview KV cache from whatever sheet is configured — no bearer token required, and it returns 404 outside previews. Call it with `npm run revalidate -- <preview-url>` or by setting `PREVIEW_URL` in a gitignored `.preview.env` (see README).
- **Google auth** — signs a JWT (RS256) via Web Crypto and exchanges it for an access token scoped to `spreadsheets.readonly`; no Docs API is used anymore since this sheet has no document references.

The full source of truth is the repo: `src/index.ts` + `src/columns.ts`. Do not paste a stale copy into docs — update the code and regenerate types instead.

---

## 5. Production Best Practices & Gotchas

- **Sheets API disabled / permission denied (502):** enable the Google Sheets API in the project that owns your service account, and confirm the sheet itself is shared with the exact `GOOGLE_CLIENT_EMAIL` from your env (Viewer access). The worker now fails loudly on these instead of silently returning zero events.
- **Tab name:** do not hardcode a tab title — the worker looks up the first sheet's actual title via metadata and quotes it in the range. If you add sheets, only the first is read.
- **Expiring Image URLs:** Embedded images returned by the Google Docs API use temporary Google CDN links that expire quickly. Host images in **Cloudflare R2** (or another public object store) and reference those URLs, or have your Worker download embedded images into R2 during `/revalidate`.
- **Draft Isolation:** Always enforce `status === 'published'` inside the Cloudflare Worker before writing to KV so unpublished rows never leak to your public API.
- **Zero-Code KV Alternative:** If you prefer not to maintain a `/revalidate` route in your Worker, Apps Script can write directly to Cloudflare's KV REST API (`PUT /accounts/{account_id}/storage/kv/namespaces/{namespace_id}/values/{key_name}`) using a Cloudflare API Token with `Workers KV Storage:Edit` permissions stored in Script Properties.
