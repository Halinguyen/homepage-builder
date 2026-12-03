// Đồng bộ apps/api/iam/catalog.json lên VLIVE IAM (PUT /v1/catalog). Idempotent.
// Cần: IAM_ISSUER, IAM_CLIENT_ID, IAM_CLIENT_SECRET, và scope `catalog:write` đã được quản trị viên IAM duyệt cho app.
// Chạy: node --env-file=.env scripts/iam-sync-catalog.mjs [--prune]
import { readFile } from 'node:fs/promises';

const issuer = (process.env.IAM_ISSUER ?? 'http://localhost:8480').replace(/\/+$/, '');
const clientId = process.env.IAM_CLIENT_ID ?? 'website-platform';
const secret = process.env.IAM_CLIENT_SECRET;
if (!secret) {
  console.error('Thiếu IAM_CLIENT_SECRET');
  process.exit(1);
}
const prune = process.argv.includes('--prune');
const basic = `Basic ${Buffer.from(`${encodeURIComponent(clientId)}:${encodeURIComponent(secret)}`).toString('base64')}`;

const tokenRes = await fetch(`${issuer}/oauth/token`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic },
  body: new URLSearchParams({ grant_type: 'client_credentials', scope: 'authz:check catalog:write' }),
});
const token = await tokenRes.json().catch(() => ({}));
if (!tokenRes.ok) {
  console.error('Không lấy được token:', token.error ?? tokenRes.status, token.error_description ?? '');
  if (token.error === 'invalid_scope') console.error('Scope catalog:write chưa được duyệt: xin ở Console IAM → Ứng dụng → Scope.');
  process.exit(1);
}

const catalog = JSON.parse(await readFile(new URL('../iam/catalog.json', import.meta.url), 'utf8'));
const res = await fetch(`${issuer}/v1/catalog?prune=${prune}`, {
  method: 'PUT',
  headers: { Authorization: `Bearer ${token.access_token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(catalog),
});
const out = await res.json().catch(() => ({}));
console.log(res.status, JSON.stringify(out, null, 2));
process.exit(res.ok ? 0 : 1);
