import type { AiResolvedPreset } from '@wp/contracts';

/** Phần hệ thống thêm vào theo preset (ai-image-generation.md mục 5.2). */
const PRESET_SUFFIX: Record<AiResolvedPreset, string> = {
  background: 'Full-bleed background artwork for a game website section, no text, no letters, no logo, no UI elements.',
  character: 'Single character, centered, full body visible, game key art quality, no text.',
  illustration: 'Game website illustration, clean composition, no text, no letters.',
  icon: 'Simple flat game icon, centered, clear silhouette, no text.',
};

export interface PromptInput {
  userPrompt: string;
  preset: AiResolvedPreset;
  width: number;
  height: number;
  transparent: boolean;
  /** 3–5 màu chủ đạo của section (detector). */
  colors: string[];
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * Prompt cuối cùng gửi provider: prompt người dùng đứng trước, phần hệ thống sau (ghi riêng vào `ai_generations.final_prompt`).
 * Phong cách chung theo template (mục 10 câu 4) chưa có nguồn khai báo nên chưa thêm.
 */
export function buildPrompt(p: PromptInput): string {
  const g = gcd(p.width, p.height);
  const parts = [
    p.userPrompt.trim(),
    PRESET_SUFFIX[p.preset],
    `Composition for a ${p.width / g}:${p.height / g} frame (${p.width}x${p.height} px).`,
    p.transparent ? 'Isolated subject on a plain transparent or solid background that is easy to cut out.' : '',
    p.colors.length ? `Dominant color palette: ${p.colors.slice(0, 5).join(', ')}.` : '',
    'No watermark, no signature, no written words.',
  ];
  return parts.filter(Boolean).join('\n');
}
