#!/usr/bin/env node
// Shape-gate experiment: copy every result out of the sandbox into this folder, then verify each copy by sha256.
// Run it after EVERY step, before anything else touches the sandbox. It never deletes or moves anything.
//   node art/experiments/shape-gate-2026-12/run/copy-out.mjs [--keys] [--sb /tmp/shapegate]
// Without --keys, the sealed keys are copied to /tmp/shapegate-keys-backup (outside the sandbox and the repo), so a
// reviewer reading the repo cannot see them. With --keys (only after every answer file is in), they go to results/keys.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const EXP = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const argv = process.argv.slice(2);
const SB = argv.includes('--sb') ? argv[argv.indexOf('--sb') + 1] : '/tmp/shapegate';
const KEYS = argv.includes('--keys');
const versions = JSON.parse(fs.readFileSync(path.join(EXP, 'versions.json'), 'utf8')).assets;
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const pairs = [];

// 1. the experiment's own version files and their renders (never the S or A files: they are in the repo already)
for (const [id, a] of Object.entries(versions)) {
  const dir = path.join(SB, 'art/assets', a.kind, id);
  for (const arm of ['Ap', 'V', 'Da', 'Db', 'S1', 'V1']) {
    const v = a[arm]; if (!v) continue;
    const src = path.join(dir, `${v}.js`); if (!fs.existsSync(src)) continue;
    pairs.push([src, path.join(EXP, 'sources', `${id}.${arm}.${v}.js`)]);
    for (const f of [`${v}.png`, `${v}@4x.png`]) { const p = path.join(dir, 'out', f); if (fs.existsSync(p)) pairs.push([p, path.join(EXP, 'renders', id, `${arm}.${f}`)]); }
  }
  const out = path.join(dir, 'out');
  if (fs.existsSync(out)) for (const f of fs.readdirSync(out)) if (/^(lock|overlap|drift)-/.test(f)) pairs.push([path.join(out, f), path.join(EXP, 'renders', id, f)]);
}
// 2. whole folders
const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
const folders = [['gate', 'gate'], ['review/sheets', 'results/sheets'], ['review/answers', 'results/answers'], ['results', 'results'], ['logs', 'logs']];
for (const [from, to] of folders) for (const f of walk(path.join(SB, from))) pairs.push([f, path.join(EXP, to, path.relative(path.join(SB, from), f))]);
for (const f of walk(path.join(SB, 'keys-hidden'))) {
  const rel = path.relative(path.join(SB, 'keys-hidden'), f);
  pairs.push([f, KEYS ? path.join(EXP, 'results/keys', rel) : path.join('/tmp/shapegate-keys-backup', rel)]);
}

// copy, then verify every pair
let bad = 0;
for (const [src, dst] of pairs) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); }
for (const [src, dst] of pairs) if (sha(src) !== sha(dst)) { bad++; console.log(`MISMATCH ${src} -> ${dst}`); }
fs.mkdirSync(path.join(EXP, 'logs'), { recursive: true });
fs.appendFileSync(path.join(EXP, 'logs', 'copy-out.log'), `${new Date().toISOString()} ${pairs.length} files, ${bad} mismatches, keys ${KEYS ? 'to results/keys' : 'to /tmp/shapegate-keys-backup'}\n`);
console.log(bad ? `FAIL: ${bad} of ${pairs.length} copies differ` : `VERIFIED ${pairs.length} files copied to ${EXP}`);
process.exit(bad ? 1 : 0);
