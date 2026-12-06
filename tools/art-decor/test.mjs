#!/usr/bin/env node
// Plain node tests for the decor kit scripts: node tools/art-decor/test.mjs [--engine]
// lock (identical masks pass, one changed pixel fails, a declared outside allowance passes), tally (keep/drop, the
// catch pair, sign tests), and the kit itself on a tiny fake engine: every primitive runs, a seeded layer gives the
// same pixels twice, and no layer changes the opaque mask. --engine also renders a scratch decor version twice
// through artgen and compares the strips (needs art/scratch/dk-kob-b).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { compareMasks } from './lock.mjs';
import { tally, signTest } from './tally.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
let failed = 0, passed = 0;
const test = async (name, fn) => { try { await fn(); passed++; console.log(`ok   ${name}`); } catch (e) { failed++; console.log(`FAIL ${name}\n     ${e.message}`); } };

// ---------------------------------------------------------------- lock
const cells = (w, h, n, fill) => ({ cw: w, ch: h, cells: Array.from({ length: n }, () => { const m = new Uint8Array(w * h); fill(m, w); return m; }) });
const square = (m, w) => { for (let y = 2; y < 8; y++) for (let x = 2; x < 8; x++) m[y * w + x] = 1; };
await test('lock: identical masks pass', () => {
  const r = compareMasks(cells(10, 10, 3, square), cells(10, 10, 3, square));
  assert.equal(r.ok, true); assert.equal(r.removed, 0); assert.equal(r.added, 0);
});
await test('lock: one removed pixel fails', () => {
  const B = cells(10, 10, 3, square); B.cells[1][2 * 10 + 2] = 0;
  const r = compareMasks(cells(10, 10, 3, square), B);
  assert.equal(r.ok, false); assert.equal(r.removed, 1); assert.equal(r.badCells, 1);
});
await test('lock: one added pixel fails without an allowance', () => {
  const B = cells(10, 10, 1, square); B.cells[0][1 * 10 + 4] = 1;
  assert.equal(compareMasks(cells(10, 10, 1, square), B).ok, false);
});
await test('lock: declared outside passes when small and joined, fails when detached or too big', () => {
  const big = (m, w) => { for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) if (x > 1 && y > 1 && x < 18 && y < 18) m[y * w + x] = 1; };
  const A = cells(24, 24, 1, big);
  const B = cells(24, 24, 1, big); B.cells[0][1 * 24 + 5] = 1; B.cells[0][0 * 24 + 5] = 1; // a 2 px plume on the top edge
  assert.equal(compareMasks(A, B, { allowOutside: true }).ok, true);
  const C = cells(24, 24, 1, big); C.cells[0][22 * 24 + 22] = 1; // detached
  assert.equal(compareMasks(A, C, { allowOutside: true }).ok, false);
  const D = cells(24, 24, 1, big); for (let x = 2; x < 18; x++) D.cells[0][1 * 24 + x] = 1; // 16 px > 2% of 256
  assert.equal(compareMasks(A, D, { allowOutside: true }).ok, false);
});

// ---------------------------------------------------------------- tally
await test('tally: ranks, keep/drop, catch exclusion and sign tests', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'decor-tally-'));
  fs.mkdirSync(path.join(dir, 'keys')); fs.mkdirSync(path.join(dir, 'answers'));
  const key = { asset: 'family-k', arms: { Q: { name: 'base' }, M: { name: 'A' }, X: { name: 'B' } }, pairs: [{ pair: 'P1', layer: 'eyes', op: 'eyes', full: 'left' }, { pair: 'P2', catch: true }, { pair: 'P3', layer: 'rim', op: 'rim', full: 'right' }] };
  fs.writeFileSync(path.join(dir, 'keys', 'family-k.json'), JSON.stringify(key));
  fs.writeFileSync(path.join(dir, 'answers', 'family-k--r1.json'), JSON.stringify({ asset: 'family-k', reviewer: 'r1', rank: ['X', 'Q', 'M'], pairs: { P1: { pick: 'left', confidence: 3 }, P2: { pick: 'same', confidence: 1 }, P3: { pick: 'left', confidence: 2 } } }));
  fs.writeFileSync(path.join(dir, 'answers', 'family-k--r2.json'), JSON.stringify({ asset: 'family-k', reviewer: 'r2', rank: ['X', 'M', 'Q'], pairs: { P1: { pick: 'left', confidence: 1 }, P2: { pick: 'left', confidence: 1 }, P3: { pick: 'right', confidence: 1 } } }));
  const t = tally(dir);
  assert.equal(t.perAsset['family-k'].BoverA.both, 'B');
  assert.equal(t.perAsset['family-k'].BoverBase.both, 'B');
  assert.equal(t.perAsset['family-k'].reviewers[1].catch, 'FAIL');
  assert.deepEqual([t.perLayer['family-k/eyes'].keep, t.perLayer['family-k/eyes'].n], [1, 1]); // r2 excluded by the catch pair
  assert.equal(t.perLayer['family-k/rim'].drop, 1);
  assert.equal(t.excluded, 2);
  assert.ok(Math.abs(signTest(4, 2).one - 0.34375) < 1e-9);
  assert.ok(Math.abs(signTest(6, 0).two - 0.03125) < 1e-9);
  fs.rmSync(dir, { recursive: true });
});

// ---------------------------------------------------------------- the kit on a fake engine
const PAL = { skin: ['#eeeeee', '#999999', '#555555'], cloth: ['#ddddff', '#8888cc', '#333366'], leather: ['#ffddcc', '#aa7755', '#553311'], metal: ['#f0f0f0', '#a0a0a0', '#606060'], accent: ['#ffcccc', '#ff3333', '#880000'], glow: ['#ffffdd', '#ffaa00'], hair: ['#cccc99', '#666633', '#222211'] };
const OUT = '#101010';
function fakeGrid(w, h) { const d = new Array(w * h).fill(null); return { w, h, get: (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : d[y * w + x]), set: (x, y, c) => { d[y * w + x] = c; }, d }; }
function fakeScene(w, h, opts = {}) {
  const s = { w, h, opts, specs: [], add(n) { s.specs.push(n); return s; } };
  s.render = () => {
    const g = fakeGrid(w, h);
    const draw = (n, inh = {}) => {
      const mat = n.mat ?? inh.mat, band = n.band ?? inh.band ?? 1;
      if (n.children) { n.children.forEach(c => draw(c, { mat, band })); return; }
      const col = n.color === 'outline' ? OUT : (Array.isArray(mat) ? mat : PAL[mat] ?? PAL.skin)[Math.min(band, 2) % (Array.isArray(mat) ? mat.length : 3)];
      const shaded = n.shade && n.shade !== 'flat';
      for (let y = n.y; y < n.y + n.h; y++) for (let x = n.x; x < n.x + n.w; x++) g.set(x, y, shaded ? (Array.isArray(mat) ? mat : PAL.skin)[x < n.x + n.w / 2 ? 0 : 1] : col);
    };
    s.specs.forEach(n => draw(n));
    if (opts.outline !== false) { const o = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g.get(x, y) == null && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g.get(x + dx, y + dy) != null && g.get(x + dx, y + dy) !== OUT)) o.push([x, y]); o.forEach(([x, y]) => g.set(x, y, OUT)); }
    return g;
  };
  return s;
}
const shape = {
  meta: { recolour: 'cloth' },
  render(ctx) {
    const s = ctx.lib.t2.scene(24, 24);
    s.add({ type: 'rect', name: 'robe', x: 6, y: 8, w: 12, h: 13, mat: PAL.cloth, shade: 'flat', band: 1 });
    s.add({ type: 'group', name: 'head', children: [{ type: 'rect', name: 'face', x: 9, y: 2, w: 6, h: 6, mat: PAL.skin, shade: 'flat', band: 1 }] });
    s.add({ type: 'rect', name: 'orb', x: 4, y: 6, w: 2, h: 2, mat: PAL.glow, shade: 'flat', band: 1 });
    s.add({ type: 'rect', name: 'staff', x: 4, y: 8, w: 2, h: 13, mat: PAL.metal, shade: 'flat', band: 1 });
    return s.render();
  },
  anchors: () => ({ eye: [10, 4], eye2: [13, 4], mouth: [12, 6] }),
};
const fakeCtx = (brief = {}) => ({
  dir: { pal: PAL, outline: OUT, camera: { light: [-1, -1, 1] }, palette: { materials: {} } },
  palette: () => [...Object.values(PAL).flat(), OUT], brief, facing: 's', size: [24, 24], state: 'idle', frame: 0,
  lib: { t2: { scene: fakeScene }, proc: src => ({ add() { return this; }, render() { return src.render(); } }) },
});
const kitUrl = pathToFileURL(path.resolve(here, '../../art/lib/decor.v1.js')).href;
let kit = null;
try { kit = await import(kitUrl); } catch { try { kit = await import(pathToFileURL('/tmp/artexp/art/lib/decor.v1.js').href); } catch { kit = null; } }
const LAYERS = [
  { id: 'light', op: 'reshade', parts: { robe: 'normal' } },
  { id: 'form', op: 'formShadow', parts: ['robe'] },
  { id: 'spec', op: 'specular', part: 'orb' },
  { id: 'bleed', op: 'glowBleed', src: 'orb', r: 1 },
  { id: 'ink', op: 'innerLine', between: [['robe', 'staff']] },
  { id: 'eyes', op: 'eyes', kind: 'glow' },
  { id: 'mouth', op: 'mouth', kind: 'line' },
  { id: 'hem', op: 'trim', part: 'robe', edge: 'bottom', mat: 'leather', band: 1 },
  { id: 'belt', op: 'belt', part: 'robe', y: 0.3 },
  { id: 'sash', op: 'strap', part: 'robe', from: 'tl', to: 'br', mat: 'accent', band: 2 },
  { id: 'scales', op: 'scales', part: 'robe', step: 3, density: 0.7 },
  { id: 'plates', op: 'plates', part: 'staff', n: 3, ridge: false },
  { id: 'tone', op: 'tone', part: 'face', shift: -1 },
];
const mask = g => g.d.map(v => (v == null ? 0 : 1)).join('');
const off = (ids) => { const d = kit.decorate(shape, LAYERS); return d.render(fakeCtx({ decorOff: ids })); };
if (!kit) console.log('skip kit tests: art/lib/decor.v1.js not found');
else {
  await test('kit: every primitive runs, keeps the opaque mask and changes pixels', () => {
    const base = shape.render(fakeCtx()), full = off([]);
    assert.equal(mask(full), mask(base));
    for (const l of LAYERS) {
      const g = off([l.id]); assert.equal(mask(g), mask(base), `${l.id} moved the silhouette`);
      const diff = g.d.filter((v, i) => v !== full.d[i]).length;
      assert.ok(diff > 0, `layer ${l.id} changed nothing`);
    }
  });
  await test('kit: a seeded layer is deterministic and its pattern follows its id', () => {
    const one = kit.decorate(shape, [{ id: 'scales', op: 'scales', part: 'robe', step: 3, density: 0.6 }]);
    const a = one.render(fakeCtx()).d.join(), b = one.render(fakeCtx()).d.join();
    assert.equal(a, b);
    const ids = ['s1', 's2', 's3', 's4', 's5'].map(id => kit.decorate(shape, [{ id, op: 'scales', part: 'robe', step: 3, density: 0.6 }]).render(fakeCtx()).d.join());
    assert.ok(new Set(ids).size > 1, 'the layer id should seed the pattern');
  });
  await test('kit: decorOff and facing masks switch layers off', () => {
    const d = kit.decorate(shape, [{ id: 'eyes', op: 'eyes', kind: 'glow', when: 'back' }]);
    assert.equal(d.render(fakeCtx()).d.join(), shape.render(fakeCtx()).d.join());
  });
  await test('kit: accentBudget and dominantRamp', () => {
    const g = fakeGrid(10, 10); g.set(1, 1, PAL.accent[1]); g.set(8, 8, PAL.glow[0]); for (let x = 0; x < 6; x++) g.set(x, 5, PAL.cloth[1]);
    const dir = { pal: PAL };
    assert.equal(kit.accentBudget(g, dir).ok, false);
    assert.equal(kit.accentBudget(g, dir, { gap: 7 }).ok, true);
    assert.equal(kit.dominantRamp(g, dir, 'cloth').ok, true);
    assert.equal(kit.dominantRamp(g, dir, 'accent').ok, false);
  });
}

// ---------------------------------------------------------------- optional: through the engine
if (process.argv.includes('--engine')) {
  const { assetDir, makeScratch, ensureRender, readPng, pixelDiff } = await import('./common.mjs');
  await test('engine: a decor version renders the same pixels twice', () => {
    const src = assetDir('dk-kob-b');
    const a = makeScratch(src, 'base.v1', 'dk-kob-b--det1'), b = makeScratch(src, 'base.v1', 'dk-kob-b--det2');
    const d = pixelDiff(readPng(ensureRender(a, 'base.v1', { force: true })), readPng(ensureRender(b, 'base.v1', { force: true })));
    assert.equal(d.colour + d.mask, 0);
  });
}

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
