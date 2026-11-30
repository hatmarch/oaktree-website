// Cloudflare Worker for the Google Workspace headless CMS (section 4).
// Uses the generated global `Env` from worker-configuration.d.ts (run `wrangler types` after changing wrangler.toml or .dev.vars).
import { COLUMNS, REQUIRED_COLUMNS, type ColumnKey } from './columns';

class WorkerError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 1. Protected Webhook Endpoint (Triggered by Google Apps Script)
    if (url.pathname === '/revalidate' && request.method === 'POST') {
      const authHeader = request.headers.get('Authorization');
      if (authHeader !== `Bearer ${env.REVALIDATE_SECRET}`) {
        return new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Invalid bearer token' } }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return await revalidate(env);
    }

    // 2. Preview-only endpoint (no auth — preview deployments are throwaway and isolated)
    if (url.pathname === '/revalidate_preview' && (request.method === 'POST' || request.method === 'GET')) {
      // Only available in preview deployments: IS_PREVIEW is set in the previews base config, never in production
      if ((env as { IS_PREVIEW?: string }).IS_PREVIEW !== 'true') {
        return new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not Found' } }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return await revalidate(env);
    }

    // 3. Public Read Endpoint (Served directly from Cloudflare KV)
    if (url.pathname === '/posts' && request.method === 'GET') {
      const cached = await env.CMS_KV.get('events');
      return new Response(cached || '[]', {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'public, max-age=60',
        },
      });
    }

    return new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not Found' } }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  },
};

async function revalidate(env: Env): Promise<Response> {
  try {
    const accessToken = await getGoogleAccessToken(
      env.GOOGLE_CLIENT_EMAIL,
      env.GOOGLE_PRIVATE_KEY
    );

    const events = await fetchAndCompileContent(accessToken, env.GOOGLE_SHEET_ID);
    await env.CMS_KV.put('events', JSON.stringify(events));

    return new Response(JSON.stringify({ revalidated: true, count: events.length }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    const code = typeof err?.code === 'string' ? err.code : 'INTERNAL_ERROR';
    const status = code === 'SHEETS_API_ERROR' || code === 'GOOGLE_AUTH_FAILED' ? 502
                 : code === 'INTERNAL_ERROR' ? 500
                 : 400;
    return new Response(JSON.stringify({ error: { code, message: String(err?.message ?? err) } }), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// --- Google OAuth2 Service Account JWT Helper ---

async function getGoogleAccessToken(clientEmail: string, privateKeyPem: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const claimSet = {
    iss: clientEmail,
    scope: 'https://www.googleapis.com/auth/spreadsheets.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedClaimSet = base64UrlEncode(JSON.stringify(claimSet));
  const unsignedToken = `${encodedHeader}.${encodedClaimSet}`;

  let cryptoKey: CryptoKey;
  try {
    cryptoKey = await importPrivateKey(privateKeyPem);
  } catch (err: any) {
    throw new WorkerError('GOOGLE_AUTH_FAILED', `Could not parse GOOGLE_PRIVATE_KEY: ${err.message}`);
  }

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
    throw new WorkerError('GOOGLE_AUTH_FAILED', `Token exchange failed: ${JSON.stringify(tokenData)}`);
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

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function colLetter(n: number): string {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

async function fetchAndCompileContent(accessToken: string, sheetId: string) {
  // Look up the actual first-sheet title and column count rather than assuming "Sheet1" / fixed columns.
  const metaRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}?fields=sheets.properties.title,sheets.properties.gridProperties.columnCount`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!metaRes.ok) {
    throw new WorkerError('SHEETS_API_ERROR', `Metadata request failed: ${metaRes.status} ${(await metaRes.text()).slice(0, 200)}`);
  }
  const metaJson: any = await metaRes.json();
  const sheetProps = metaJson.sheets?.[0]?.properties;
  if (!sheetProps?.title) throw new WorkerError('NO_SHEETS_FOUND', 'No sheets found in spreadsheet');

  const columnCount = Math.max(1, sheetProps.gridProperties?.columnCount ?? 9);
  const quotedTitle = `'${sheetProps.title.replace(/'/g, "''")}'`;
  const range = `${quotedTitle}!A1:${colLetter(columnCount)}100`;

  const sheetRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!sheetRes.ok) {
    throw new WorkerError('SHEETS_API_ERROR', `Values request failed: ${sheetRes.status} ${(await sheetRes.text()).slice(0, 200)}`);
  }
  const sheetJson: any = await sheetRes.json();
  const rows: string[][] = sheetJson.values || [];
  if (rows.length === 0) throw new WorkerError('EMPTY_SHEET', 'Sheet has no header row or data');

  // Map normalized header name -> column key. Unknown headers are ignored.
  const knownByNormalized = new Map<string, ColumnKey>();
  for (const [key, header] of Object.entries(COLUMNS) as [ColumnKey, string][]) {
    knownByNormalized.set(normalizeHeader(header), key);
  }
  const headerRow = rows[0].map((h) => normalizeHeader(String(h ?? '')));
  const columnIndexByKey = new Map<ColumnKey, number>();
  headerRow.forEach((normalized, index) => {
    const key = knownByNormalized.get(normalized);
    if (key && !columnIndexByKey.has(key)) columnIndexByKey.set(key, index);
  });

  const missing = REQUIRED_COLUMNS.filter((k) => !columnIndexByKey.has(k));
  if (missing.length > 0) {
    throw new WorkerError('MISSING_REQUIRED_COLUMN', `Missing required column(s): ${missing.map((k) => COLUMNS[k]).join(', ')}`);
  }

  const publishedEvents = [];
  for (const row of rows.slice(1)) {
    const event: Record<string, string> = {};
    for (const [key, index] of columnIndexByKey) {
      const value = String(row[index] ?? '').trim();
      if (value) event[key] = value;
    }
    if ((event.status ?? '').toLowerCase() !== 'published' || !event.title) continue;
    delete event.status; // internal filter only — not needed by the frontend
    publishedEvents.push(event);
  }

  return publishedEvents;
}
