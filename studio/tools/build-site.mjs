// Build the public site for a real web host (Cloudflare Pages): copies only the files a visitor needs.
//
//   node tools/build-site.mjs <out-dir>        (default: dist)
//
// Unlike make-artifact.mjs, every page is copied unchanged. Notes, tools, partials and a mockup's
// readable sources (work/<slug>/src/) are left out, so they are never served.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(ROOT, process.argv[2] || 'dist');
const SKIP = new Set(['tools', 'partials', 'reviews', 'research', 'node_modules', 'dist', 'robolab-handoff',
  'README.md', 'CLAUDE.md', 'HANDOFF.md', 'BUILD-CONTRACT.md', 'SHELL-CONTRACT.md', 'package.json', 'package-lock.json']);

fs.rmSync(OUT, { recursive: true, force: true });
let n = 0, bytes = 0;
(function copy(rel) {
  for (const name of fs.readdirSync(path.join(ROOT, rel))) {
    const r = rel ? `${rel}/${name}` : name;
    if (!rel && (SKIP.has(name) || /^PLAN.*\.md$/.test(name))) continue;
    if (name.startsWith('.') || name.endsWith('.map')) continue;
    if (name === 'src' && /^work\/[^/]+$/.test(rel)) continue;
    const src = path.join(ROOT, r);
    if (path.resolve(src) === OUT) continue;
    if (fs.statSync(src).isDirectory()) { copy(r); continue; }
    fs.mkdirSync(path.dirname(path.join(OUT, r)), { recursive: true });
    fs.copyFileSync(src, path.join(OUT, r));
    n++; bytes += fs.statSync(src).size;
  }
})('');
console.log(`built ${n} files, ${(bytes / 1048576).toFixed(1)} MB -> ${path.relative(ROOT, OUT) || '.'}`);
