import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { autoScrollInPage, collectInPage, type PageCapture } from './collect-in-page.js';

export interface ViewportSpec {
  name: string;
  width: number;
  height: number;
}

/** Desktop theo khung thiết kế 1920, mobile theo khung điện thoại (dưới mốc `mb` của mọi site). */
export const DEFAULT_VIEWPORTS: ViewportSpec[] = [
  { name: 'pc', width: 1920, height: 1080 },
  { name: 'mb', width: 390, height: 844 },
];

const BROWSER_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter((p): p is string => !!p);

export interface RuntimeCapture extends PageCapture {
  viewportName: string;
  pagePath: string;
}

/**
 * Render trang đã chạy sẵn (dev server hoặc preview runtime) và thu hình học asset.
 * PoC chạy trên máy dev; trong platform bước này phải chạy trong preview sandbox (KIEN_TRUC 10), không ở API/worker host.
 */
export async function captureRuntime(baseUrl: string, pagePaths: string[], viewports = DEFAULT_VIEWPORTS): Promise<RuntimeCapture[]> {
  const executablePath = BROWSER_CANDIDATES.find((p) => existsSync(p));
  if (!executablePath) throw new Error('Không tìm thấy Chrome/Edge; đặt CHROME_PATH');
  const browser = await chromium.launch({ executablePath, headless: true });
  const out: RuntimeCapture[] = [];
  try {
    for (const vp of viewports) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      for (const path of pagePaths) {
        await page.goto(new URL(path, baseUrl).toString(), { waitUntil: 'networkidle', timeout: 60_000 });
        await page.evaluate(autoScrollInPage);
        await page.waitForTimeout(800);
        const data = await page.evaluate(collectInPage);
        out.push({ ...data, viewportName: vp.name, pagePath: path });
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  return out;
}
