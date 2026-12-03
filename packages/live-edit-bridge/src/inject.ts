import { BRIDGE_PATH, type BridgeConfig } from './protocol.js';

/**
 * Chèn script cầu nối vào HTML (trước `</head>`, không có thì đầu `<body>`/đầu tài liệu).
 * Origin editor truyền qua query của URL script (không dùng script inline, để CSP có nonce/strict-dynamic vẫn không chặn cấu hình).
 */
export function injectBridge(html: string, config: BridgeConfig): string {
  const src = `${BRIDGE_PATH}?parent=${encodeURIComponent(new URL(config.parentOrigin).origin)}`;
  const tags = `<script type="module" src="${src.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" data-wp-live-edit></script>`;
  const head = html.search(/<\/head\s*>/i);
  if (head !== -1) return html.slice(0, head) + tags + html.slice(head);
  const body = html.search(/<body[^>]*>/i);
  if (body !== -1) {
    const end = html.indexOf('>', body) + 1;
    return html.slice(0, end) + tags + html.slice(end);
  }
  return tags + html;
}

type Headers = Record<string, string | string[] | undefined>;

/**
 * Bỏ header chặn nhúng iframe (`X-Frame-Options`, `frame-ancestors` của CSP) và chỉ cho `parentOrigin` nhúng.
 * CHỈ dùng cho dev proxy / preview, không dùng cho site production.
 */
export function allowFraming(headers: Headers, parentOrigin: string): Headers {
  const ancestors = `frame-ancestors 'self' ${parentOrigin}`;
  const out: Headers = {};
  let hasCsp = false;
  for (const [k, v] of Object.entries(headers)) {
    const name = k.toLowerCase();
    if (name === 'x-frame-options') continue;
    if (name === 'content-security-policy' && v !== undefined) {
      hasCsp = true;
      out[k] = (Array.isArray(v) ? v : [v]).map((policy) => {
        const kept = policy
          .split(';')
          .map((d) => d.trim())
          .filter((d) => d && !/^frame-ancestors\b/i.test(d));
        return [...kept, ancestors].join('; ');
      });
      continue;
    }
    out[k] = v;
  }
  if (!hasCsp) out['content-security-policy'] = ancestors;
  return out;
}
