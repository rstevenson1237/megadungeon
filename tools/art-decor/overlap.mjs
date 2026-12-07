#!/usr/bin/env node
// Outline overlap between a draft and a later version of the same asset (shape-gate plan, section 2):
//   node tools/art-decor/overlap.mjs <asset> <draftV> <shipV> [--json] [--sheet f.png] [--budget <mean>,<min>]
// Per cell (state, facing, frame) the IoU of the opaque masks, (area - removed) / (area + added); the mean, the worst
// cell and the mean per facing; far pixels: pixels of either mask more than 2 px (Chebyshev) from the other mask, per
// cell on average (design.md's figure) and in all. design.md's far figure is Euclidean (no pixel of the other mask
// within a disc of radius 2); the Chebyshev count (no pixel in the 5 x 5 square) is reported beside it as farChebyshev. --sheet draws the drift sheet: per cell the draft at 2x, the ship
// at 2x and the difference (removed red, added green), with the figures. It measures and does not judge: exit 0
// whenever both renders can be read, 1 only when --budget is given and the ship falls outside it, 2 on an error.
import path from 'node:path';
import { isMain, assetDir, fullBrief, cellList, ensureRender, readPng, cellMasks, writePng, blank, blit } from './common.mjs';
import { compareMasks, diffImage } from './lock.mjs';
import { text, textWidth } from './font.mjs';

const FAR = 2, MAX = 1568, BG = [16, 16, 16, 255], INK = [225, 225, 225, 255];

/** pixels of mask a with no pixel of mask b within FAR px (Euclidean, or Chebyshev with cheb) */
export function farFrom(a, b, w, h, cheb = false) {
  let n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!a[y * w + x]) continue;
    let near = false;
    for (let dy = -FAR; dy <= FAR && !near; dy++) for (let dx = -FAR; dx <= FAR; dx++) {
      if (!cheb && dx * dx + dy * dy > FAR * FAR) continue;
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < w && ny < h && b[ny * w + nx]) { near = true; break; }
    }
    if (!near) n++;
  }
  return n;
}

/** A: draft masks, B: ship masks (cellMasks), cl: cellList; returns { mean, min, minCell, perFacing, far, farTotal, farChebyshev, cells } */
export function overlap(A, B, cl) {
  const cmp = compareMasks(A, B);
  const cells = cmp.per.map(p => {
    const c = cl[p.cell] ?? { state: '?', facing: '?', frame: p.cell };
    const iou = p.area + p.added ? (p.area - p.removed) / (p.area + p.added) : 1;
    const a = A.cells[p.cell], b = B.cells[p.cell];
    const far = farFrom(a, b, A.cw, A.ch) + farFrom(b, a, A.cw, A.ch), farCheb = farFrom(a, b, A.cw, A.ch, true) + farFrom(b, a, A.cw, A.ch, true);
    return { cell: `${c.state} ${c.facing} ${c.frame}`, state: c.state, facing: c.facing, frame: c.frame, iou, area: p.area, removed: p.removed, added: p.added, far, farCheb };
  });
  const avg = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 1);
  const worst = cells.reduce((m, c) => (c.iou < m.iou ? c : m), cells[0]);
  const perFacing = {};
  for (const f of [...new Set(cells.map(c => c.facing))]) perFacing[f] = avg(cells.filter(c => c.facing === f).map(c => c.iou));
  const farTotal = cells.reduce((a, c) => a + c.far, 0);
  return { mean: avg(cells.map(c => c.iou)), min: worst?.iou ?? 1, minCell: worst?.cell ?? null, perFacing, far: cells.length ? farTotal / cells.length : 0, farTotal, farChebyshev: avg(cells.map(c => c.farCheb)), cells };
}

/** within the budget { mean, min } (an inclusive floor on both) */
export const inBudget = (r, b) => r.mean >= b.mean && r.min >= b.min;

const f2 = x => x.toFixed(2);
/** the drift sheet: per cell a column of draft, ship and difference at 2x, packed into lines no wider than MAX */
export function driftSheet(A, B, res, title) {
  const k = 2, cw = A.cw * k, ch = A.ch * k, gap = 8, lab = 14;
  const one = m => ({ cw: A.cw, ch: A.ch, cells: [m] });
  const col = c => {
    const im = blank(cw, 3 * ch + 2 * gap + lab, BG);
    const asImg = mask => { const d = diffImage(one(mask), one(mask), k); return d; }; // grey silhouette
    blit(im, asImg(A.cells[c]), 0, 0);
    blit(im, asImg(B.cells[c]), 0, ch + gap);
    blit(im, diffImage(one(A.cells[c]), one(B.cells[c]), k), 0, 2 * (ch + gap));
    text(im, f2(res.cells[c].iou), 0, 3 * ch + 2 * gap + 2, 2, INK);
    return im;
  };
  const perLine = Math.max(1, Math.floor((MAX - gap) / (cw + gap)));
  const head = [title, `MEAN ${f2(res.mean)}  WORST ${f2(res.min)} ${res.minCell}  FAR ${res.far.toFixed(1)} PER CELL`,
    'FACINGS ' + Object.entries(res.perFacing).map(([f, v]) => `${f} ${f2(v)}`).join('  '), 'ROWS: DRAFT  SHIP  DIFFERENCE (RED REMOVED  GREEN ADDED)'];
  const n = A.cells.length, lines = Math.ceil(n / perLine), lineH = 3 * ch + 2 * gap + lab + gap;
  const w = Math.min(MAX, Math.max(gap + Math.min(n, perLine) * (cw + gap), ...head.map(s => textWidth(s, 2) + 2 * gap)));
  const top = gap + head.length * 14;
  const img = blank(w, top + lines * lineH, BG);
  head.forEach((s, i) => text(img, s, gap, gap + i * 14, 2, INK));
  for (let c = 0; c < n; c++) blit(img, col(c), gap + (c % perLine) * (cw + gap), top + Math.floor(c / perLine) * lineH);
  return img;
}

function main(argv) {
  const pos = [], opt = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--json') opt.json = true;
    else if (argv[i].startsWith('--')) opt[argv[i].slice(2)] = argv[++i];
    else pos.push(argv[i]);
  }
  if (pos.length < 3) { console.error('usage: overlap.mjs <asset> <draftV> <shipV> [--json] [--sheet f.png] [--budget mean,min]'); return 2; }
  const dir = assetDir(pos[0]), [dv, sv] = [pos[1], pos[2]], cl = cellList(fullBrief(dir));
  const A = cellMasks(readPng(ensureRender(dir, dv)), cl.length), B = cellMasks(readPng(ensureRender(dir, sv)), cl.length);
  if (A.cw !== B.cw || A.ch !== B.ch) throw new Error(`cell size ${A.cw}x${A.ch} against ${B.cw}x${B.ch}`);
  const res = overlap(A, B, cl);
  const out = { asset: path.basename(dir), draft: dv, ship: sv, ...res };
  if (opt.sheet) { writePng(path.resolve(opt.sheet), driftSheet(A, B, res, `${out.asset}  ${sv} AGAINST ${dv}`)); out.sheet = path.resolve(opt.sheet); }
  let code = 0;
  if (opt.budget) {
    const [mean, min] = String(opt.budget).split(',').map(Number);
    out.budget = { mean, min, ok: inBudget(res, { mean, min }) };
    if (!out.budget.ok) code = 1;
  }
  if (opt.json) console.log(JSON.stringify(out, null, 1));
  else {
    console.log(`${out.asset} ${sv} against ${dv}: mean IoU ${res.mean.toFixed(3)}, worst ${res.min.toFixed(3)} (${res.minCell}), far ${res.far.toFixed(1)} px per cell (${res.farTotal} in ${res.cells.length} cells; Chebyshev ${res.farChebyshev.toFixed(1)})`);
    console.log('  per facing: ' + Object.entries(res.perFacing).map(([f, v]) => `${f} ${v.toFixed(3)}`).join(', '));
    if (out.budget) console.log(`  budget mean >= ${out.budget.mean}, worst >= ${out.budget.min}: ${out.budget.ok ? 'WITHIN' : 'OUTSIDE'}`);
    if (out.sheet) console.log(`  sheet: ${out.sheet}`);
  }
  return code;
}

if (isMain(import.meta.url)) { try { process.exit(main(process.argv.slice(2))); } catch (e) { console.error(e.message ?? e); process.exit(2); } }
