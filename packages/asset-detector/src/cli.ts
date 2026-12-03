#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { groupVertically, mergeRuntime, scoreVertical } from './group.js';
import { buildManifestDraft } from './manifest-draft.js';
import { buildReport, toMarkdown } from './report.js';
import { captureRuntime } from './runtime/capture.js';
import { detectStatic } from './static/detect.js';

/**
 * wp-detect-assets <templateDir> [--url http://localhost:4030] [--pages /,/tin-tuc] [--out dir]
 * Không có --url: chỉ chạy tầng tĩnh (không chạy code của template).
 */
const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { url: { type: 'string' }, pages: { type: 'string', default: '/' }, out: { type: 'string' } },
});
const templateDir = positionals[0];
if (!templateDir) {
  console.error('Cách dùng: wp-detect-assets <templateDir> [--url <baseUrl>] [--pages /,/tin-tuc] [--out <dir>]');
  process.exit(2);
}

const det = await detectStatic(templateDir);
const captures = values.url ? await captureRuntime(values.url, values.pages!.split(',')) : [];
const merge = values.url ? mergeRuntime(det, captures, values.url) : null;
const assets = merge ? merge.assets : det.assets;
const scores = captures.map((c) => scoreVertical(`${c.viewportName}:${c.pagePath}`, groupVertically(c)));
const draft = await buildManifestDraft(det, assets);
const report = buildReport(det, assets, draft, captures, merge, scores);

const outDir = resolve(values.out ?? join('out', basename(resolve(templateDir))));
await mkdir(outDir, { recursive: true });
await writeFile(join(outDir, 'inventory.json'), JSON.stringify({ ...det, assets }, null, 2));
await writeFile(join(outDir, 'grouped.json'), JSON.stringify(report, null, 2));
await writeFile(join(outDir, 'capabilities.json'), JSON.stringify(draft.capabilities, null, 2));
await writeFile(join(outDir, 'manifest.draft.json'), JSON.stringify(draft.manifest, null, 2));
if (captures.length) await writeFile(join(outDir, 'runtime-captures.json'), JSON.stringify(captures, null, 2));
await writeFile(join(outDir, 'REPORT.md'), toMarkdown(report));

console.log(JSON.stringify({ out: outDir, ...report.summary, verticalScores: scores.map((s) => `${s.viewport} ${s.accuracy}%`), manifestProblems: draft.problems.length }, null, 2));
