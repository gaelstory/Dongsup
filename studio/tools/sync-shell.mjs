// Keep every page's shared shell in step with studio/partials/ (PLAN-v2.md 8.3 B1).
//
//   node studio/tools/sync-shell.mjs [--check] [page ...]
//
// page is a path under studio/ such as "automation/index.html"; with none given, every .html page under
// studio/ that carries a shell marker is synced (work/, partials/, tools/, reviews/, research/ are skipped).
// Between these markers the content is rewritten:
//   <!-- shell:header:start --> … <!-- shell:header:end -->   partials/header.html
//   <!-- shell:footer:start --> … <!-- shell:footer:end -->   partials/footer.html (privacy dialog and phone dock included)
//   <… data-calc data-variant="full|compact" [data-service="…"]><!-- shell:calc:start --> … <!-- shell:calc:end --></…>
//                                                            the calculator's static copy, rendered by assets/js/calc.js
// {{ROOT}} becomes "", "../" or "../../" by the file's depth. <body data-page="…"> decides the active tab
// (aria-current="page"), the header and dock CTA's data-intent, the footer's price link, and on the request
// page the hidden header CTA and the missing dock.
// --check rewrites nothing: it lists the pages whose shell differs and exits with 1 if there are any.
// When several builders work at once, pass only your own pages.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const given = args.filter((a) => !a.startsWith('--'));
const SKIP_DIRS = new Set(['work', 'partials', 'tools', 'reviews', 'research', 'assets', 'node_modules', 'dist']);

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const HEADER = read('partials/header.html').replace(/\s+$/, '');
const FOOTER = read('partials/footer.html').replace(/\s+$/, '');

// calc.js is a browser script that also exports its template; run it in a bare context to get render()
const calcSandbox = { module: { exports: {} } };
vm.runInNewContext(read('assets/js/calc.js'), calcSandbox, { filename: 'assets/js/calc.js' });
const calc = calcSandbox.module.exports;

const SERVICE_PAGES = new Set(['homepage', 'automation', 'apps']);
const TABS = new Set(['total', 'homepage', 'automation', 'apps']);

function listPages() {
  if (given.length) return given.map((g) => g.replace(/^studio\//, ''));
  const out = [];
  (function walk(rel) {
    for (const name of fs.readdirSync(path.join(ROOT, rel))) {
      if (name.startsWith('.')) continue;
      const r = rel ? `${rel}/${name}` : name;
      const full = path.join(ROOT, r);
      if (fs.statSync(full).isDirectory()) {
        if (!rel && SKIP_DIRS.has(name)) continue;
        walk(r);
      } else if (name.endsWith('.html')) {
        const html = fs.readFileSync(full, 'utf8');
        if (html.includes('<!-- shell:')) out.push(r);
      }
    }
  })('');
  return out.sort();
}

const rootFor = (rel) => '../'.repeat(rel.split('/').length - 1);
const pageOf = (html) => (html.match(/<body\b[^>]*\bdata-page="([^"]*)"/i) || [, ''])[1];
const intentFor = (page) => JSON.stringify({ services: [SERVICE_PAGES.has(page) ? page : 'total'] });
const pricesFor = (page, root) => (page === 'total' ? '#prices' : SERVICE_PAGES.has(page) ? '#pricing' : `${root}index.html#prices`);

function renderHeader(page, root) {
  let h = HEADER.split('{{ROOT}}').join(root).split('{{INTENT}}').join(intentFor(page));
  if (TABS.has(page)) h = h.replace(`data-tab="${page}">`, `data-tab="${page}" aria-current="page">`);
  if (page === 'request') h = h.replace('class="btn btn--primary btn--sm site-header__cta"', 'class="btn btn--primary btn--sm site-header__cta" hidden');
  return h;
}
function renderFooter(page, root) {
  let f = FOOTER.split('{{ROOT}}').join(root).split('{{PRICES}}').join(pricesFor(page, root)).split('{{INTENT}}').join(intentFor(page));
  if (page === 'request') f = f.replace(/\n?<!-- dock:start -->[\s\S]*?<!-- dock:end -->/, '');
  return f;
}
function indentBlock(text, indent) {
  return text.split('\n').map((l) => (l ? indent + l : l)).join('\n');
}
function replaceBlock(html, name, content) {
  const re = new RegExp(`([ \\t]*)<!-- shell:${name}:start -->[\\s\\S]*?<!-- shell:${name}:end -->`, 'g');
  return html.replace(re, (_, indent) => `${indent}<!-- shell:${name}:start -->\n${indentBlock(content, indent)}\n${indent}<!-- shell:${name}:end -->`);
}
function attrOf(attrs, name) {
  const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`));
  return m ? (m[2] ?? m[3]) : '';
}
function syncCalcs(html, root) {
  let n = 0;
  return html.replace(/(<([a-z]+)\b([^>]*\bdata-calc\b[^>]*)>)(\s*)<!-- shell:calc:start -->[\s\S]*?<!-- shell:calc:end -->/g,
    (all, open, tag, attrs, ws) => {
      const variant = attrOf(attrs, 'data-variant') || 'full';
      const service = attrOf(attrs, 'data-service') || 'total';
      const body = calc.render(variant, { service, root, id: `calc${n++}-` });
      return `${open}${ws}<!-- shell:calc:start --><noscript><p class="calc__noscript">계산기를 쓰려면 자바스크립트가 필요합니다</p></noscript>${body}<!-- shell:calc:end -->`;
    });
}

const pages = listPages();
const stale = [];
let changed = 0;
for (const rel of pages) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) { console.error(`없는 파일: ${rel}`); process.exitCode = 2; continue; }
  const before = fs.readFileSync(file, 'utf8');
  const page = pageOf(before);
  const root = rootFor(rel);
  let after = replaceBlock(before, 'header', renderHeader(page, root));
  after = replaceBlock(after, 'footer', renderFooter(page, root));
  after = syncCalcs(after, root);
  if (after === before) continue;
  if (CHECK) { stale.push(rel); continue; }
  fs.writeFileSync(file, after);
  changed++;
  console.log(`synced ${rel} (data-page="${page || '-'}", root "${root}")`);
}
if (CHECK) {
  if (stale.length) {
    console.log(`shell differs from partials in ${stale.length} page(s):\n  ${stale.join('\n  ')}\nrun: node studio/tools/sync-shell.mjs ${stale.join(' ')}`);
    process.exitCode = 1;
  } else {
    console.log(`shell in step: ${pages.length} page(s) checked`);
  }
} else if (!changed) {
  console.log(`nothing to change: ${pages.length} page(s) checked`);
}
