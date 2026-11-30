// Revalidates a preview deployment by calling its /revalidate_preview endpoint (GET or POST).
// Reads PREVIEW_URL from .preview.env (gitignored) or the environment; first CLI arg wins.
import { existsSync } from 'node:fs';
if (existsSync('.preview.env')) process.loadEnvFile('.preview.env');
const url = process.argv[2] || process.env.PREVIEW_URL;
if (!url) { console.error('Usage: PREVIEW_URL=https://<preview>.workers.dev npm run revalidate\n       or pass the URL as the first argument.'); process.exit(1); }
const res = await fetch(new URL('/revalidate_preview', url), { method: 'POST' });
console.log(res.status, await res.text());
process.exit(res.ok ? 0 : 1);
