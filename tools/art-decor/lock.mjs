#!/usr/bin/env node
// Silhouette lock: a decorated version must keep the approved shape's opaque pixels exactly, in every cell.
//   node tools/art-decor/lock.mjs <assetDir|id> <shapeVersion> <decorVersion> [--decor-dir <dir>] [--out diff.png] [--fast]
// Fast path: the engine's per-version shape keys (`artgen stages --json` keys.shape; never the `states.shape` field,
// which compares with the newest approval). Slow path (always, unless --fast and the keys match): decode both strips,
// compare opaque masks per cell; removed pixels must be 0, added pixels 0 unless a layer of the decor version declares
// `outside: true` (then at most 2% of the cell's shape area, every added pixel joined to the silhouette).
// Writes a diff image (removed red, added green, kept grey). Exit 1 on FAIL.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { isMain, assetDir, artgen, fullBrief, cellList, ensureRender, readPng, cellMasks, writePng, blank } from './common.mjs';

export function compareMasks(A, B, { allowOutside = false, maxShare = 0.02 } = {}) {
  // A: shape cells, B: decor cells (Uint8Array lists of equal size), w: cell width
  const per = [];
  let removed = 0, added = 0, bad = 0;
  for (let c = 0; c < A.cells.length; c++) {
    const a = A.cells[c], b = B.cells[c], w = A.cw;
    let r = 0, ad = 0, area = 0; const addIdx = [];
    for (let i = 0; i < a.length; i++) { area += a[i]; if (a[i] && !b[i]) r++; if (!a[i] && b[i]) { ad++; addIdx.push(i); } }
    let ok = r === 0 && ad === 0;
    if (r === 0 && ad > 0 && allowOutside && ad <= Math.floor(area * maxShare)) {
      // every added pixel must join the silhouette through added pixels (8-neighbours)
      const reach = new Uint8Array(a.length), q = [];
      const isAdd = i => !a[i] && b[i];
      for (const i of addIdx) { const x = i % w, y = (i / w) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy, j = ny * w + nx; if (nx >= 0 && ny >= 0 && nx < w && j < a.length && a[j]) { if (!reach[i]) { reach[i] = 1; q.push(i); } } } }
      while (q.length) { const i = q.pop(), x = i % w, y = (i / w) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy, j = ny * w + nx; if (nx >= 0 && ny >= 0 && nx < w && j < a.length && isAdd(j) && !reach[j]) { reach[j] = 1; q.push(j); } } }
      ok = addIdx.every(i => reach[i]);
    }
    if (!ok) bad++;
    removed += r; added += ad;
    per.push({ cell: c, removed: r, added: ad, area, ok });
  }
  return { ok: bad === 0, removed, added, badCells: bad, per };
}

export function diffImage(A, B, k = 2) {
  const n = A.cells.length, img = blank(A.cw * n * k, A.ch * k, [16, 16, 16, 255]);
  for (let c = 0; c < n; c++) for (let i = 0; i < A.cells[c].length; i++) {
    const a = A.cells[c][i], b = B.cells[c][i]; if (!a && !b) continue;
    const col = a && !b ? [230, 40, 40, 255] : !a && b ? [40, 220, 60, 255] : [110, 110, 110, 255];
    const x = (c * A.cw + (i % A.cw)) * k, y = ((i / A.cw) | 0) * k;
    for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) img.data.set(col, ((y + dy) * img.w + x + dx) * 4);
  }
  return img;
}

function shapeKey(dir, version) {
  const r = artgen(['stages', dir, '--version', version, '--json'], dir);
  try { return JSON.parse(r.stdout).keys?.shape ?? null; } catch { return null; }
}

async function declaresOutside(dir, version) {
  try { const m = await import(pathToFileURL(path.join(dir, `${version}.js`)).href); return (m.LAYERS ?? []).some(l => l.outside === true); } catch { return false; }
}

async function main(argv) {
  const pos = [], opt = {};
  for (let i = 0; i < argv.length; i++) { if (argv[i].startsWith('--')) { const k = argv[i].slice(2); opt[k] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; } else pos.push(argv[i]); }
  if (pos.length < 3) { console.error('usage: lock.mjs <assetDir|id> <shapeVersion> <decorVersion> [--decor-dir dir] [--out diff.png] [--fast]'); process.exit(2); }
  const sDir = assetDir(pos[0]), dDir = opt['decor-dir'] ? assetDir(opt['decor-dir']) : sDir, sv = pos[1], dv = pos[2];
  const kS = shapeKey(sDir, sv), kD = shapeKey(dDir, dv);
  console.log(`shape keys: ${sv} ${kS ?? '?'}  ${dv} ${kD ?? '?'}  ${kS && kS === kD ? 'equal' : 'DIFFERENT'}`);
  if (opt.fast && kS && kS === kD) { console.log('PASS (fast path: equal shape keys)'); return 0; }
  const bS = fullBrief(sDir), bD = fullBrief(dDir), cl = cellList(bS);
  if (cellList(bD).length !== cl.length) { console.log(`FAIL: ${cl.length} cells against ${cellList(bD).length}`); return 1; }
  const A = cellMasks(readPng(ensureRender(sDir, sv)), cl.length), B = cellMasks(readPng(ensureRender(dDir, dv)), cl.length);
  if (A.cw !== B.cw || A.ch !== B.ch) { console.log(`FAIL: cell size ${A.cw}x${A.ch} against ${B.cw}x${B.ch}`); return 1; }
  const outside = await declaresOutside(dDir, dv);
  const res = compareMasks(A, B, { allowOutside: outside });
  const out = opt.out ?? path.join(dDir, 'out', `lock-${dv}-vs-${sv}.png`);
  writePng(out, diffImage(A, B));
  const area = res.per.reduce((a, p) => a + p.area, 0);
  console.log(`${res.ok ? 'PASS' : 'FAIL'}: ${cl.length} cells of ${A.cw}x${A.ch}, shape area ${area} px, removed ${res.removed}, added ${res.added}${outside ? ' (outside allowance declared)' : ''}, failing cells ${res.badCells}`);
  for (const p of res.per.filter(p => !p.ok).slice(0, 12)) { const c = cl[p.cell]; console.log(`  ${c.state} ${c.facing} ${c.frame}: removed ${p.removed}, added ${p.added}`); }
  console.log(`diff: ${out}`);
  return res.ok ? 0 : 1;
}

if (isMain(import.meta.url)) main(process.argv.slice(2)).then(c => process.exit(c), e => { console.error(e.message ?? e); process.exit(2); });
