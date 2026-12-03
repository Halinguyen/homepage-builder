#!/usr/bin/env node
/**
 * Dev proxy cho "Sửa trực tiếp": đứng trước dev server của template, chèn script cầu nối vào mọi trang HTML.
 * Chỉ để chạy trên máy dev (nghe 127.0.0.1). Production: preview runtime (Phase 7) chèn cùng script.
 *
 *   node packages/live-edit-bridge/dist/dev-proxy.js --target http://localhost:4030 --port 4130 --parent http://localhost:7000
 *
 * An toàn: chỉ nhận Host là localhost/127.0.0.1 của chính proxy (chặn DNS rebinding) và chỉ nhận Origin là chính proxy hoặc
 * không có Origin (chặn trang web khác mở WebSocket HMR / gọi dev server qua proxy).
 */
import { createReadStream } from 'node:fs';
import { createServer, request, type IncomingHttpHeaders, type IncomingMessage } from 'node:http';
import { connect } from 'node:net';
import { fileURLToPath } from 'node:url';
import { allowFraming, injectBridge } from './inject.js';

function arg(name: string, fallback?: string): string {
  const i = process.argv.indexOf(`--${name}`);
  const v = i !== -1 ? process.argv[i + 1] : fallback;
  if (!v) throw new Error(`Thiếu --${name}`);
  return v;
}

const target = new URL(arg('target'));
const port = Number(arg('port', '4130'));
const parentOrigin = new URL(arg('parent', 'http://localhost:7000')).origin;
const ALLOWED_HOSTS = new Set([`localhost:${port}`, `127.0.0.1:${port}`, `[::1]:${port}`]);

/** File script phục vụ ở `/__wp/*` (danh sách cố định, không đọc đường dẫn tuỳ ý). */
const FILES = new Map([
  ['/__wp/bridge.js', new URL('./bridge.js', import.meta.url)],
  ['/__wp/protocol.js', new URL('./protocol.js', import.meta.url)],
]);

/** Origin của proxy theo Host trình duyệt dùng (localhost hay 127.0.0.1); null nếu Host lạ hoặc Origin lạ. */
function selfOrigin(req: IncomingMessage): string | null {
  const host = req.headers.host ?? '';
  if (!ALLOWED_HOSTS.has(host)) return null;
  const self = `http://${host}`;
  if (req.headers.origin && req.headers.origin !== self) return null;
  return self;
}

/** Header gửi lên dev server: như trình duyệt gọi thẳng tới template (Host/Origin/Referer của template). */
function upstreamHeaders(h: IncomingHttpHeaders, self: string): IncomingHttpHeaders {
  const out: IncomingHttpHeaders = { ...h, host: target.host };
  delete out['accept-encoding']; // cần HTML không nén để chèn script
  if (out.origin) out.origin = target.origin;
  if (typeof out.referer === 'string' && out.referer.startsWith(self)) out.referer = target.origin + out.referer.slice(self.length);
  return out;
}

function rewriteLocation(loc: string, self: string): string {
  try {
    const u = new URL(loc, target);
    return u.origin === target.origin ? self + u.pathname + u.search + u.hash : loc;
  } catch {
    return loc;
  }
}

const server = createServer((req, res) => {
  const self = selfOrigin(req);
  if (!self) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Host hoặc Origin không được phép');
    return;
  }
  const path = (req.url ?? '/').split('?')[0]!;
  const file = FILES.get(path);
  if (file) {
    res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' });
    createReadStream(fileURLToPath(file))
      .on('error', () => res.end())
      .pipe(res);
    return;
  }

  const up = request({ hostname: target.hostname, port: target.port, path: req.url, method: req.method, headers: upstreamHeaders(req.headers, self) }, (ur) => {
    const headers = allowFraming(ur.headers, parentOrigin);
    if (typeof headers.location === 'string') headers.location = rewriteLocation(headers.location, self);
    const isHtml = String(ur.headers['content-type'] ?? '').includes('text/html');
    // HTML vẫn bị nén (server tự nén dù không xin): chuyển nguyên, không chèn được script.
    if (!isHtml || ur.headers['content-encoding']) {
      if (isHtml) console.warn(`HTML nén (${ur.headers['content-encoding']}) ở ${req.url}: không chèn được script cầu nối`);
      res.writeHead(ur.statusCode ?? 502, headers);
      ur.pipe(res);
      return;
    }
    const chunks: Buffer[] = [];
    ur.on('data', (c: Buffer) => chunks.push(c));
    ur.on('end', () => {
      const html = injectBridge(Buffer.concat(chunks).toString('utf8'), { parentOrigin });
      delete headers['content-length'];
      delete headers['transfer-encoding'];
      res.writeHead(ur.statusCode ?? 502, { ...headers, 'cache-control': 'no-store' });
      res.end(html);
    });
    ur.on('error', () => res.destroy());
    ur.on('aborted', () => res.destroy());
  });
  up.on('error', (e) => {
    if (!res.headersSent) res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(`Không gọi được dev server ${target.origin}: ${e.message}`);
  });
  res.on('close', () => {
    if (!res.writableFinished) up.destroy();
  });
  req.pipe(up);
});

// WebSocket (HMR của Next dev): nối thẳng socket sang dev server.
server.on('upgrade', (req, socket, head) => {
  const self = selfOrigin(req);
  if (!self) {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    return;
  }
  const up = connect(Number(target.port || 80), target.hostname, () => {
    const h = upstreamHeaders(req.headers, self);
    const lines = [`${req.method} ${req.url} HTTP/1.1`];
    for (const [k, v] of Object.entries(h)) {
      if (v === undefined) continue;
      for (const x of Array.isArray(v) ? v : [v]) lines.push(`${k}: ${x}`);
    }
    up.write(lines.join('\r\n') + '\r\n\r\n');
    if (head.length) up.write(head);
    socket.pipe(up).pipe(socket);
  });
  const close = () => {
    socket.destroy();
    up.destroy();
  };
  up.on('error', close);
  socket.on('error', close);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Live edit proxy: http://localhost:${port} -> ${target.origin} (editor ${parentOrigin})`);
});
