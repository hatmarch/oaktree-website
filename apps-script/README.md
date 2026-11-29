# Apps Script Publish Workflow (Section 3)

Keeps the Google Sheets "Publish Changes" button in version control and pushes it to the spreadsheet-bound Apps Script project with [clasp](https://github.com/google/clasp).

## Setup

1. Install clasp: `npm install --save-dev @google/clasp` (or `npm i -g @google/clasp`), then `npx clasp login`.
2. In the master Google Sheet, open **Extensions > Apps Script** and copy the script ID from the URL (the long string after `/projects/`).
3. Create `apps-script/.clasp.json`:
   ```json
   { "scriptId": "<SCRIPT_ID>", "rootDir": "." }
   ```
4. Edit `Code.gs` and replace the placeholder `workerUrl` with your deployed Worker URL (e.g. `https://oaktree-website.<subdomain>.workers.dev/revalidate`).
5. In Apps Script, open **Project Settings > Script Properties** and add `REVALIDATE_SECRET` = the same random string stored in Cloudflare via `wrangler secret put REVALIDATE_SECRET`. clasp does not manage script properties — set them once manually (or via the Apps Script API).
6. Deploy: `npx clasp push` from this directory.
7. Open the sheet; the **Website > Publish Changes** menu appears and POSTs to `/revalidate` with the bearer token.

## Notes
- You will need to ensure that the Apps Script API is enabled.  Enable it by visiting https://script.google.com/home/usersettings before first push
- The secret never lives in git — only in Script Properties (and Cloudflare). Do not commit `.clasp.json` if you prefer to keep the script ID private; it is safe to commit otherwise.
- If clasp push fails with a permissions error, re-run `npx clasp login` and confirm the service account / editor has access to the bound project.
