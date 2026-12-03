import { LIMITS } from './schema.js';

export interface CssProblem {
  message: string;
}

/**
 * Chính sách Custom CSS (KIEN_TRUC 9.4). Đây là lớp chặn cơ bản, KHÔNG phải sandbox bảo mật:
 * CSS chỉ được áp vào website preview/production riêng, không bao giờ vào control plane.
 *  - giới hạn kích thước
 *  - cấm `@import`, `@charset`, `expression()`, `behavior`, `-moz-binding`, `javascript:`
 *  - `url(...)` chỉ nhận đường dẫn tương đối hoặc `data:image/*`; cấm http(s), `//`, các scheme khác
 */
export function checkCustomCss(css: string): CssProblem[] {
  const problems: CssProblem[] = [];
  if (new TextEncoder().encode(css).length > LIMITS.maxCustomCssBytes) {
    problems.push({ message: `Custom CSS vượt ${LIMITS.maxCustomCssBytes} byte` });
  }
  // Bỏ comment trước khi so khớp để không bị lách bằng `@im/**/port`.
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  // Giải mã escape CSS (\69 mport...) ở mức tối thiểu.
  const normalized = stripped.replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, h: string) => String.fromCodePoint(parseInt(h, 16) || 0x20));

  if (/@import\b/i.test(normalized)) problems.push({ message: '@import không được phép' });
  if (/@charset\b/i.test(normalized)) problems.push({ message: '@charset không được phép' });
  if (/expression\s*\(/i.test(normalized)) problems.push({ message: 'expression() không được phép' });
  if (/-moz-binding|behavior\s*:/i.test(normalized)) problems.push({ message: 'binding/behavior không được phép' });
  if (/javascript\s*:/i.test(normalized)) problems.push({ message: 'javascript: không được phép' });

  for (const m of normalized.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gis)) {
    const target = (m[2] ?? '').trim();
    if (target === '') continue;
    if (/^data:image\/(png|jpeg|webp|gif|avif);base64,/i.test(target)) continue;
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//')) {
      problems.push({ message: `url(${target.slice(0, 40)}) trỏ ra ngoài không được phép` });
    }
  }
  return problems;
}
