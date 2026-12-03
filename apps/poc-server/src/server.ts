/**
 * Server PoC TẠM THỜI: chỉ để test 1 website trên máy dev, không cần Postgres/Redis/MinIO/IAM/worker.
 * Không phải kiến trúc của platform (API thật ở apps/api). Dữ liệu ở `.poc-data/` (manifest, asset upload).
 *
 * Dùng lại phần thật: detector (`@wp/asset-detector`), builder /slots của API, adapter chung t0xx, schema manifest.
 * Đăng nhập giả: mọi request là một người dùng có đủ quyền.
 *
 *   pnpm --filter @wp/poc-server dev     (biến: POC_TEMPLATE, POC_PORT, POC_WEB_ORIGIN)
 */
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectStatic, toAssetMap } from '@wp/asset-detector';
import { ErrorCodes, slotsQuerySchema, uploadSessionRequestSchema, type AssetMap } from '@wp/contracts';
import { validateManifest, type ProjectManifest } from '@wp/manifest';
import { standardAdapters } from '@wp/standard-template-adapter';
import { buildSlotsView } from '../../api/src/modules/slots/slots.view.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const TEMPLATE = process.env.POC_TEMPLATE ?? 't030-giang-ho-ky-ngo';
const PORT = Number(process.env.POC_PORT ?? 3100);
const WEB_ORIGIN = process.env.POC_WEB_ORIGIN ?? 'http://localhost:7010';
const SELF = `http://localhost:${PORT}`;
const TEMPLATE_DIR = join(root, 'templates', TEMPLATE);
const PUBLIC_DIR = join(TEMPLATE_DIR, 'public');
const DATA_DIR = join(root, '.poc-data', TEMPLATE);
const MAX_UPLOAD = 20 * 1024 * 1024;

const adapter = standardAdapters.find((a) => a.key === TEMPLATE);
if (!adapter) throw new Error(`Không có adapter cho ${TEMPLATE} (packages/standard-template-adapter/definitions)`);
if (!existsSync(TEMPLATE_DIR)) throw new Error(`Không thấy ${TEMPLATE_DIR}`);

// ---- Thực thể cố định của PoC ----
const now = new Date().toISOString();
const USER = { id: 'poc-user', email: 'poc@localhost', name: 'PoC (đăng nhập giả)' };
const ALL = (verbs: string[]) => Object.fromEntries(verbs.map((v) => [v, true]));
const PROFILE = {
  ...USER,
  permissions: [
    { code: 'project', actions: ALL(['view', 'create', 'update', 'preview', 'deploy']) },
    { code: 'repository', actions: ALL(['view', 'manage']) },
  ],
};
const REPO = { id: '0193aaaa-0000-7000-8000-00000000c001', name: `${TEMPLATE} (local)`, provider: 'generic', remoteUrl: `file://templates/${TEMPLATE}`, defaultBranch: 'main', createdAt: now, updatedAt: now };
const TPL = { id: '0193aaaa-0000-7000-8000-00000000c002', repositoryId: REPO.id, name: TEMPLATE, adapterKey: adapter.key, adapterVersion: adapter.version, manifestSchemaVersion: 1, status: 'ACTIVE' };
const SHA = '0'.repeat(40);
const PROJECT = { id: '0193aaaa-0000-7000-8000-00000000c003', name: `PoC ${TEMPLATE}`, templateId: TPL.id, sourceCommitSha: SHA, status: 'READY', createdBy: USER.id, createdAt: now, updatedAt: now };

// ---- Nhận diện asset một lần lúc khởi động (thay job analyze của worker) ----
const originalKey = (file: string) => `template/${file}`;
const t0 = Date.now();
const detection = await detectStatic(TEMPLATE_DIR);
const assetMap: AssetMap = toAssetMap(detection, (a) => originalKey(a.file));
const analyzedAt = new Date().toISOString();
console.log(`Nhận diện ${TEMPLATE}: ${assetMap.slots.length} slot trong ${Date.now() - t0}ms`);

// ---- Lưu trữ đơn giản trên đĩa ----
interface Version {
  id: string;
  version: number;
  manifest: ProjectManifest;
  createdAt: string;
}
interface Asset {
  id: string;
  objectKey: string;
  slotKey: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  status: 'PENDING' | 'READY' | 'REJECTED';
  createdAt: string;
}
interface State {
  versions: Version[];
  assets: Asset[];
}
const statePath = join(DATA_DIR, 'state.json');
await mkdir(join(DATA_DIR, 'objects'), { recursive: true });
const state: State = existsSync(statePath) ? (JSON.parse(await readFile(statePath, 'utf8')) as State) : { versions: [], assets: [] };
const save = () => writeFile(statePath, JSON.stringify(state, null, 2));
const objectPath = (objectKey: string) => inside(join(DATA_DIR, 'objects'), objectKey);
const latest = () => state.versions.at(-1) ?? null;

function inside(base: string, rel: string): string {
  const abs = resolve(base, rel);
  if (!abs.startsWith(resolve(base) + sep)) throw new HttpError(400, ErrorCodes.Validation, 'Đường dẫn không hợp lệ');
  return abs;
}

// ---- HTTP ----
class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
  }
}

const MIME: Record<string, string> = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.avif': 'image/avif', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm',
};

function cors(res: ServerResponse) {
  res.setHeader('Access-Control-Allow-Origin', WEB_ORIGIN);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, If-None-Match');
  res.setHeader('Vary', 'Origin');
}
const json = (res: ServerResponse, status: number, body: unknown) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
};
async function body(req: IncomingMessage, limit = 1024 * 1024): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > limit) throw new HttpError(413, ErrorCodes.Validation, 'Body quá lớn');
    chunks.push(c as Buffer);
  }
  return Buffer.concat(chunks);
}
const jsonBody = async (req: IncomingMessage): Promise<unknown> => {
  const b = await body(req);
  try {
    return b.length ? JSON.parse(b.toString('utf8')) : {};
  } catch {
    throw new HttpError(400, ErrorCodes.Validation, 'JSON không hợp lệ');
  }
};
const page = <T>(items: T[]) => ({ items, nextCursor: null });
const versionDto = (v: Version) => ({ id: v.id, projectId: PROJECT.id, version: v.version, schemaVersion: 1, manifest: v.manifest, createdBy: USER.id, createdAt: v.createdAt });
const notImplemented = (what: string) => new HttpError(501, 'NOT_IMPLEMENTED', `${what} không có trong chế độ PoC`);

/** Kiểm nội dung file khớp MIME đã khai (như API thật, bản rút gọn). */
function sniff(buf: Buffer, mime: string): boolean {
  const hex = buf.subarray(0, 12).toString('hex');
  switch (mime) {
    case 'image/png': return hex.startsWith('89504e47');
    case 'image/jpeg': return hex.startsWith('ffd8ff');
    case 'image/gif': return hex.startsWith('47494638');
    case 'image/webp': return hex.startsWith('52494646') && buf.subarray(8, 12).toString('ascii') === 'WEBP';
    case 'image/avif': return buf.subarray(4, 12).toString('ascii').startsWith('ftypavi');
    case 'video/mp4': return buf.subarray(4, 8).toString('ascii') === 'ftyp';
    case 'video/webm': return hex.startsWith('1a45dfa3');
    case 'image/svg+xml': return /^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(buf.subarray(0, 512).toString('utf8')) && !/<script/i.test(buf.toString('utf8'));
    default: return false;
  }
}

async function route(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? '/', SELF);
  const p = url.pathname;
  const m = req.method ?? 'GET';
  const P = `/api/v1/projects/${PROJECT.id}`;
  let r: RegExpMatchArray | null;

  if (m === 'GET' && (p === '/healthz' || p === '/readyz')) return json(res, 200, { status: 'ok', mode: 'poc' });

  // Đăng nhập giả
  if (m === 'GET' && p === '/auth/profile') return json(res, 200, PROFILE);
  if (m === 'GET' && p === '/auth/login') {
    res.writeHead(302, { location: `${WEB_ORIGIN}/editor/${PROJECT.id}/visual` });
    return void res.end();
  }
  if (m === 'POST' && p === '/auth/logout') return json(res, 200, { ok: true });

  // Ảnh gốc của template và asset đã upload (thay presigned URL của MinIO)
  if (m === 'GET' && p.startsWith('/files/')) {
    const key = decodeURIComponent(p.slice('/files/'.length));
    const abs = key.startsWith('template/') ? inside(PUBLIC_DIR, key.slice('template/'.length)) : objectPath(key);
    const asset = state.assets.find((a) => a.objectKey === key);
    const data = await readFile(abs).catch(() => null);
    if (!data) throw new HttpError(404, ErrorCodes.NotFound, 'Không có file');
    res.writeHead(200, { 'content-type': asset?.mimeType ?? MIME[extname(abs).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'private, max-age=3600', 'x-content-type-options': 'nosniff' });
    return void res.end(data);
  }
  // Upload (thay presigned PUT)
  if (m === 'PUT' && (r = p.match(/^\/upload\/([0-9a-f-]{36})$/))) {
    const asset = state.assets.find((a) => a.id === r![1] && a.status === 'PENDING');
    if (!asset) throw new HttpError(404, ErrorCodes.NotFound, 'Phiên upload không tồn tại');
    const data = await body(req, MAX_UPLOAD);
    await mkdir(dirname(objectPath(asset.objectKey)), { recursive: true });
    await writeFile(objectPath(asset.objectKey), data);
    res.writeHead(200);
    return void res.end();
  }

  if (m === 'GET' && p === '/api/v1/repositories') return json(res, 200, page([REPO]));
  if (m === 'GET' && p === '/api/v1/templates') return json(res, 200, page([TPL]));
  if (m === 'GET' && p === `/api/v1/templates/${TPL.id}/capabilities`) {
    const c = adapter!.capabilities;
    return json(res, 200, { templateId: TPL.id, adapterKey: adapter!.key, adapterVersion: adapter!.version, themeTokens: c.themeTokens, contentKeys: c.contentKeys, assetSlots: c.assetSlots, metadataTargets: c.metadataTargets, supportsCustomCss: c.supportsCustomCss, supportsLocales: c.supportsLocales });
  }
  if (m === 'GET' && p === '/api/v1/projects') return json(res, 200, page([PROJECT]));
  if (m === 'GET' && p === P) return json(res, 200, PROJECT);
  if (m === 'GET' && p === `${P}/analysis`) return json(res, 200, { status: 'analyzed', adapterKey: adapter!.key, analyzedAt, warnings: assetMap.warnings, assetMap });

  if (m === 'GET' && p === `${P}/slots`) {
    const q = slotsQuerySchema.safeParse(Object.fromEntries(url.searchParams));
    if (!q.success) throw new HttpError(400, ErrorCodes.Validation, 'Query không hợp lệ', { issues: q.error.issues });
    const cur = latest();
    const urlByObjectKey = new Map<string, string>();
    for (const s of assetMap.slots) if (s.originalObjectKey) urlByObjectKey.set(s.originalObjectKey, `${SELF}/files/${s.originalObjectKey}`);
    const ready = state.assets.filter((a) => a.status === 'READY');
    for (const a of ready) urlByObjectKey.set(a.objectKey, `${SELF}/files/${encodeURIComponent(a.objectKey)}`);
    return json(res, 200, buildSlotsView({
      projectId: PROJECT.id, sourceCommitSha: SHA, analyzedAt, analysisWarnings: assetMap.warnings, assetMap,
      manifestVersion: cur?.version ?? 0, manifest: cur?.manifest ?? null,
      assetIdByObjectKey: new Map(ready.map((a) => [a.objectKey, a.id])), urlByObjectKey,
      urlsExpireAt: new Date(Date.now() + 3600_000).toISOString(), query: q.data,
    }));
  }

  if (m === 'GET' && p === `${P}/manifest`) {
    const cur = latest();
    if (!cur) throw new HttpError(404, ErrorCodes.NotFound, 'Project chưa có manifest');
    return json(res, 200, versionDto(cur));
  }
  if (m === 'GET' && p === `${P}/manifests`) return json(res, 200, page([...state.versions].reverse().map(versionDto)));
  if (m === 'GET' && (r = p.match(new RegExp(`^${P}/manifests/(\\d+)$`)))) {
    const v = state.versions.find((x) => x.version === Number(r![1]));
    if (!v) throw new HttpError(404, ErrorCodes.NotFound, 'Không có version');
    return json(res, 200, versionDto(v));
  }
  if (m === 'PUT' && p === `${P}/manifest`) {
    const input = (await jsonBody(req)) as { expectedVersion?: unknown; manifest?: unknown };
    const current = latest()?.version ?? 0;
    if (input.expectedVersion !== current) throw new HttpError(409, ErrorCodes.VersionConflict, 'Manifest đã bị thay đổi', { currentVersion: current });
    const v = validateManifest(input.manifest);
    if (!v.ok) throw new HttpError(422, ErrorCodes.ManifestInvalid, 'Manifest không hợp lệ', { problems: v.problems });
    const problems = [];
    if (v.manifest.projectId !== PROJECT.id) problems.push({ path: 'projectId', message: 'Không khớp project' });
    if (v.manifest.source.commitSha !== SHA) problems.push({ path: 'source.commitSha', message: 'Không khớp commit đã pin' });
    for (const [key, a] of Object.entries(v.manifest.assets)) {
      if (!state.assets.some((x) => x.objectKey === a.objectKey && x.status === 'READY')) problems.push({ path: `assets.${key}.objectKey`, message: 'Asset không tồn tại hoặc chưa READY' });
    }
    const av = await adapter!.validateManifest(v.manifest, { projectId: PROJECT.id, readAsset: async () => new Uint8Array(), log: () => undefined });
    if (!av.ok) problems.push(...av.problems);
    if (problems.length > 0) throw new HttpError(422, ErrorCodes.ManifestInvalid, 'Manifest không hợp lệ', { problems });
    const created: Version = { id: randomUUID(), version: current + 1, manifest: v.manifest, createdAt: new Date().toISOString() };
    state.versions.push(created);
    await save();
    return json(res, 200, versionDto(created));
  }

  if (m === 'GET' && p === `${P}/assets`) return json(res, 200, page(state.assets.filter((a) => a.status === 'READY').reverse()));
  if (m === 'POST' && p === `${P}/assets/upload-session`) {
    const i = uploadSessionRequestSchema.safeParse(await jsonBody(req));
    if (!i.success) throw new HttpError(400, ErrorCodes.Validation, 'Dữ liệu không hợp lệ', { issues: i.error.issues });
    const slot = adapter!.capabilities.assetSlots[i.data.assetKey];
    if (!slot) throw new HttpError(400, ErrorCodes.Validation, `Slot ${i.data.assetKey} không có trong template`);
    if (!slot.acceptedMime.includes(i.data.mimeType)) throw new HttpError(400, ErrorCodes.Validation, `Slot chỉ nhận ${slot.acceptedMime.join(', ')}`);
    if (i.data.sizeBytes > MAX_UPLOAD) throw new HttpError(400, ErrorCodes.Validation, 'File quá lớn (tối đa 20MB)');
    const id = randomUUID();
    const ext = Object.entries(MIME).find(([, v]) => v === i.data.mimeType)?.[0] ?? '';
    const asset: Asset = { id, objectKey: `projects/${PROJECT.id}/assets/${id}${ext}`, slotKey: i.data.assetKey, filename: i.data.filename, mimeType: i.data.mimeType, sizeBytes: i.data.sizeBytes, status: 'PENDING', createdAt: new Date().toISOString() };
    state.assets.push(asset);
    await save();
    return json(res, 201, { assetId: id, objectKey: asset.objectKey, uploadUrl: `${SELF}/upload/${id}`, expiresAt: new Date(Date.now() + 900_000).toISOString() });
  }
  if (m === 'POST' && (r = p.match(new RegExp(`^${P}/assets/([0-9a-f-]{36})/complete$`)))) {
    const asset = state.assets.find((a) => a.id === r![1]);
    if (!asset) throw new HttpError(404, ErrorCodes.NotFound, 'Không có asset');
    if (asset.status !== 'READY') {
      const data = await readFile(objectPath(asset.objectKey)).catch(() => null);
      if (!data) throw new HttpError(400, ErrorCodes.Validation, 'Chưa upload file');
      if (data.length !== asset.sizeBytes) throw new HttpError(400, ErrorCodes.Validation, 'Kích thước không khớp khai báo');
      if (!sniff(data, asset.mimeType)) {
        asset.status = 'REJECTED';
        await save();
        throw new HttpError(400, ErrorCodes.Validation, 'Nội dung file không khớp loại đã khai');
      }
      asset.status = 'READY';
      await save();
    }
    return json(res, 200, asset);
  }

  // Không có trong PoC: trả rỗng cho màn danh sách, 501 cho thao tác.
  if (m === 'GET' && (p === `${P}/deployments` || p === `${P}/audit`)) return json(res, 200, page([]));
  if (p.startsWith('/api/v1/events')) throw notImplemented('SSE');
  if (p.match(/\/(preview|deployments|rollback|clone)(\/|$)/) || p.startsWith('/api/v1/jobs')) throw notImplemented('Preview/deploy/clone/job');
  if (m === 'POST' && (p === '/api/v1/projects' || p === '/api/v1/repositories' || p === '/api/v1/templates')) throw notImplemented('Tạo mới');
  throw new HttpError(404, ErrorCodes.NotFound, `Không có ${m} ${p}`);
}

createServer((req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return void res.end();
  }
  route(req, res).catch((e: unknown) => {
    const err = e instanceof HttpError ? e : new HttpError(500, 'INTERNAL', (e as Error).message);
    if (err.status >= 500) console.error(e);
    if (!res.headersSent) json(res, err.status, { error: { code: err.code, message: err.message, requestId: randomUUID(), ...(err.details ? { details: err.details } : {}) } });
    else res.end();
  });
}).listen(PORT, '127.0.0.1', () => {
  console.log(`PoC server ${SELF} (web ${WEB_ORIGIN}) — mở ${WEB_ORIGIN}/editor/${PROJECT.id}/visual`);
});
