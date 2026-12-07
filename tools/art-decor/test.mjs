#!/usr/bin/env node
// Plain node tests for the decor kit scripts: node tools/art-decor/test.mjs [--engine] [--quick]
// lock (identical masks pass, one changed pixel fails, a declared outside allowance passes), tally (keep/drop, the
// catch pair, sign tests, the tokens column), overlap (IoU, far pixels, budget; and, unless --quick, its acceptance
// test: design.md's December table recomputed from renders in a scratch copy of art/), ab-sheet --catch on a fixture,
// tally-gate on a made-up answer set, and the kit itself on a tiny fake engine: every primitive runs, a seeded layer gives the
// same pixels twice, and no layer changes the opaque mask. --engine also renders a scratch decor version twice
// through artgen and compares the strips (needs art/scratch/dk-kob-b).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { compareMasks } from './lock.mjs';
import { tally, signTest, readCsv } from './tally.mjs';
import { overlap, inBudget, driftSheet } from './overlap.mjs';
import { abSheet } from './ab-sheet.mjs';
import { tallyGate, printGate } from './tally-gate.mjs';
import { writePng, blank, readPng, cellMasks } from './common.mjs';
import { spawnSync } from 'node:child_process';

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

await test('tally: tokens.csv read by header, subagent_tokens first, tokens as fallback', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'decor-csv-'));
  fs.writeFileSync(path.join(dir, 'a.csv'), 'phase,route,asset,model,effort,subagent_tokens,tool_uses,duration_s,notes\nmake,B,family-k,sonnet,high,59129,11,56,"a, quoted" note\nmake,B,family-l,sonnet,medium,55056,5,51,plain, with comma\n');
  fs.writeFileSync(path.join(dir, 'b.csv'), 'asset,route,phase,tokens\nfamily-k,B,make,1000\n');
  const a = readCsv(path.join(dir, 'a.csv')), b = readCsv(path.join(dir, 'b.csv'));
  assert.deepEqual(a.map(r => [r.asset, r.route, r.t]), [['family-k', 'B', 59129], ['family-l', 'B', 55056]]);
  assert.equal(a[0].notes, 'a, quoted note'); assert.equal(a[1].notes, 'plain, with comma');
  assert.equal(b[0].t, 1000);
  fs.rmSync(dir, { recursive: true });
});

// ---------------------------------------------------------------- overlap
await test('overlap: IoU per cell, worst cell, per facing, far pixels and the budget', () => {
  const blob = (x0, y0, w, h) => (m, W) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) m[y * W + x] = 1; };
  const A = cells(20, 20, 2, blob(4, 4, 10, 10)); // area 100 in each cell
  const B = cells(20, 20, 2, blob(4, 4, 10, 10));
  for (let x = 4; x < 14; x++) B.cells[1][4 * 20 + x] = 0; // cell 1: 10 removed (a row on the edge)
  B.cells[1][18 * 20 + 18] = 1; // and 1 added, 4+ px from the shape: far
  const cl = [{ state: 'idle', facing: 's', frame: 0 }, { state: 'idle', facing: 'w', frame: 0 }];
  const r = overlap(A, B, cl);
  assert.equal(r.cells[0].iou, 1);
  assert.ok(Math.abs(r.cells[1].iou - 90 / 101) < 1e-12);
  assert.ok(Math.abs(r.mean - (1 + 90 / 101) / 2) < 1e-12);
  assert.equal(r.minCell, 'idle w 0'); assert.equal(r.perFacing.s, 1);
  // the removed row is 1 px from the kept shape (not far); the added pixel at (18,18) is 4 px from (13,13): far
  assert.equal(r.cells[1].far, 1); assert.equal(r.farTotal, 1); assert.equal(r.far, 0.5);
  // Euclidean against Chebyshev: a pixel at (+2, +2) from the shape is far (2.83 px) but near by Chebyshev
  const C = cells(20, 20, 1, blob(4, 4, 10, 10)), D = cells(20, 20, 1, blob(4, 4, 10, 10)); D.cells[0][15 * 20 + 15] = 1;
  const e = overlap(C, D, cl);
  assert.equal(e.far, 1); assert.equal(e.farChebyshev, 0);
  assert.equal(inBudget(r, { mean: 0.85, min: 0.75 }), true);
  assert.equal(inBudget(r, { mean: 0.95, min: 0.90 }), false);
  const sheet = driftSheet(A, B, r, 'TEST');
  assert.ok(sheet.w <= 1568 && sheet.h > 3 * 40);
});

const repo = path.resolve(here, '../..');
if (process.argv.includes('--quick') || !fs.existsSync(path.join(repo, 'tools/artgen/artgen.js'))) console.log('skip overlap acceptance (--quick or no tools/artgen)');
else await test('overlap acceptance: design.md December table (S against A, six assets) within 0.01', () => {
  // a scratch project: art/ without experiments, sheets and the ledger, and a link to tools/, so no render lands in the repo
  const sb = fs.mkdtempSync(path.join(os.tmpdir(), 'decor-ovl-'));
  fs.mkdirSync(path.join(sb, 'art'));
  for (const e of fs.readdirSync(path.join(repo, 'art'))) if (!['experiments', 'sheets', 'ledger.jsonl', 'candidates', 'refs'].includes(e)) fs.cpSync(path.join(repo, 'art', e), path.join(sb, 'art', e), { recursive: true, filter: f => !f.split(path.sep).includes('out') });
  fs.writeFileSync(path.join(sb, 'art', 'ledger.jsonl'), '');
  fs.symlinkSync(path.join(repo, 'tools'), path.join(sb, 'tools'));
  const V = JSON.parse(fs.readFileSync(path.join(repo, 'art/experiments/shape-gate-2026-12/versions.json'), 'utf8')).assets;
  // design.md section 0: mean IoU, and far pixels per cell
  const want = { 'boss-old-mawkin': [1.00, 0], 'class-warlock': [0.95, 1], 'boss-sister-gloam': [0.86, 11], 'family-k': [0.83, 8], 'family-l': [0.81, 0], 'boss-eshkal-the-unmaker': [0.73, 1458] };
  const got = [];
  try {
    for (const [id, [m, far]] of Object.entries(want)) {
      const r = spawnSync(process.execPath, [path.join(sb, 'tools/art-decor/overlap.mjs'), id, V[id].S, V[id].A, '--json'], { cwd: sb, encoding: 'utf8', maxBuffer: 1 << 26 });
      assert.equal(r.status, 0, `${id}: exit ${r.status}\n${r.stderr}`);
      const o = JSON.parse(r.stdout);
      got.push(`${id} ${o.mean.toFixed(3)} far ${o.far.toFixed(1)}`);
      assert.ok(Math.abs(o.mean - m) <= 0.01, `${id}: mean ${o.mean.toFixed(3)}, design ${m}`);
      assert.ok(Math.abs(o.far - far) <= 0.5, `${id}: far ${o.far.toFixed(1)} per cell, design ${far}`);
    }
  } finally { fs.rmSync(sb, { recursive: true, force: true }); }
  for (const g of got) console.log(`     ${g}`);
});

// ---------------------------------------------------------------- ab-sheet --catch on a fixture (no engine)
await test('ab-sheet --catch: one catch pair of the named arm, no layer pairs', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'decor-ab-')), art = path.join(root, 'art'), dir = path.join(art, 'assets', 'creature', 'fx-test');
  fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
  fs.writeFileSync(path.join(art, 'direction.json'), JSON.stringify({ scale: { tile: [32, 16] } }));
  fs.writeFileSync(path.join(dir, 'brief.json'), JSON.stringify({ id: 'fx-test', kind: 'creature', directions: 4, states: ['idle', 'attack'], anims: { idle: { frames: 1 }, attack: { frames: 2, durations: [80, 120] } } }));
  for (const v of ['base.v1', 'base.v2', 'base.v3']) fs.writeFileSync(path.join(dir, `${v}.js`), 'export const render = () => null;\n');
  const strip = (n, h) => { const im = blank(16 * 12, 20); for (let c = 0; c < 12; c++) for (let y = 4; y < 4 + h; y++) for (let x = 4 + (c % 4); x < 10 + n; x++) im.data.set([40 * n, 90, 120, 255], (y * im.w + c * 16 + x) * 4); return im; };
  writePng(path.join(dir, 'out', 'base.v1.png'), strip(1, 10)); writePng(path.join(dir, 'out', 'base.v2.png'), strip(2, 12)); writePng(path.join(dir, 'out', 'base.v3.png'), strip(3, 14));
  try {
    const keys = path.join(root, 'keys', 'fx-test.json');
    const r = await abSheet(dir, { cwd: root, arms: 'S=base.v1,A=base.v2,V=base.v3', catch: 'A', keys, out: path.join(root, 'sheets'), seed: 7 });
    const k = JSON.parse(fs.readFileSync(keys, 'utf8'));
    assert.equal(k.pairs.length, 1);
    assert.equal(k.pairs.filter(p => p.catch).length, 1);
    assert.equal(k.pairs[0].arm, 'A'); assert.equal(k.pairs[0].layer, undefined);
    assert.deepEqual(Object.values(k.arms).map(a => a.name).sort(), ['A', 'S', 'V']);
    for (const f of r.files) { assert.ok(f.w <= 1568 && f.h <= 1568); readPng(f.f); }
    await assert.rejects(abSheet(dir, { cwd: root, arms: 'S=base.v1', catch: 'Q', keys, out: path.join(root, 'sheets'), seed: 7 }), /no arm named Q/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

// ---------------------------------------------------------------- tally-gate on a made-up answer set
const GATE_IDS = ['boss-eshkal-the-unmaker', 'boss-old-mawkin', 'boss-sister-gloam', 'class-warlock', 'family-k', 'family-l'];
const gateVersions = { assets: Object.fromEntries(GATE_IDS.map((id, i) => [id, { group: i < 2 || i > 3 ? ['form', i < 3 ? 'boss' : 'small'] : ['control', i < 3 ? 'boss' : 'small'], prior: { S: 4, A: 6 } }])), budget: { keep2a: { mean: 0.95, minCell: 0.90 }, drift2b: { mean: 0.85, minCell: 0.75 } } };
/** a results folder: per asset two reviewers; sc gives each arm's score for both reviewers (rank follows the scores) */
function gateFixture({ sc = () => ({ S: 4, A: 6, V: 5, Da: 6.5, Db: 5 }), catchFail = 0, ovlDa = () => [0.97, 0.93], ovlDb = () => [0.88, 0.8], drift = () => 'approve', gate = () => 'approve', tokens2a = 300000, tokens2b = 330000 } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'decor-gate-'));
  fs.mkdirSync(path.join(dir, 'keys')); fs.mkdirSync(path.join(dir, 'answers'));
  const letters = { S: 'Q', A: 'M', V: 'X', Da: 'R', Db: 'T' };
  let fails = catchFail;
  const robert = { gate: {}, drift: {} };
  GATE_IDS.forEach((id, i) => {
    fs.writeFileSync(path.join(dir, 'keys', `${id}.json`), JSON.stringify({ asset: id, arms: Object.fromEntries(Object.entries(letters).map(([n, L]) => [L, { name: n }])), pairs: [{ pair: 'P1', catch: true, arm: 'A' }] }));
    fs.writeFileSync(path.join(dir, 'keys', `gate-${id}.json`), JSON.stringify({ asset: id, arms: { Z: { name: 'V' } }, pairs: [] })); // the gate key: skipped
    for (const rv of ['r1', 'r2']) {
      const s = sc(id, rv, i), names = Object.keys(letters).sort((a, b) => s[b] - s[a] || a.localeCompare(b));
      const pick = fails-- > 0 ? 'left' : 'same';
      fs.writeFileSync(path.join(dir, 'answers', `${id}--${rv}.json`), JSON.stringify({ asset: id, reviewer: rv, rank: names.map(n => letters[n]), scores: Object.fromEntries(names.map(n => [letters[n], s[n]])), pairs: { P1: { pick, confidence: 2 } } }));
    }
    const [dm, dn] = ovlDa(id, i), [bm, bn] = ovlDb(id, i);
    fs.writeFileSync(path.join(dir, `overlap-${id}-Da.json`), JSON.stringify({ mean: dm, min: dn }));
    fs.writeFileSync(path.join(dir, `overlap-${id}-Db.json`), JSON.stringify({ mean: bm, min: bn }));
    fs.writeFileSync(path.join(dir, `overlap-${id}-G0.json`), JSON.stringify({ mean: 0.85, min: 0.7 }));
    robert.gate[id] = { round: 1, verdict: gate(id, i), words: 'fine' };
    robert.drift[id] = { verdict: drift(id, i), words: 'ok' };
  });
  fs.writeFileSync(path.join(dir, 'robert.json'), JSON.stringify(robert));
  fs.writeFileSync(path.join(dir, 'tokens.csv'), ['phase,arm,assets,model,effort,subagent_tokens,tool_uses,duration_s,notes',
    `make,2b,boss-eshkal-the-unmaker;boss-old-mawkin;boss-sister-gloam,sonnet,high,${tokens2b / 2},20,300,bosses`,
    `make,2b,class-warlock;family-k;family-l,sonnet,medium,${tokens2b / 2},20,300,small, with a comma`,
    `make,2a,boss-eshkal-the-unmaker;boss-old-mawkin;boss-sister-gloam,sonnet,high,${tokens2a / 2},20,300,`,
    `make,2a,class-warlock;family-k;family-l,sonnet,medium,${tokens2a / 2},20,300,`,
    'review,blind,boss-eshkal-the-unmaker;family-k;class-warlock,sonnet,high,999999,20,300,not a maker'].join('\n') + '\n');
  return dir;
}
await test('tally-gate: 2a passes, 2b fails b2 (two drifts rejected), verdict 2a', () => {
  const dir = gateFixture({ drift: (id, i) => (i < 2 ? 'reject' : 'approve') });
  try {
    const t = tallyGate(dir, { versions: gateVersions });
    assert.equal(t.validity.ok, true); assert.equal(t.validity.catchFails, 0); assert.ok(Math.abs(t.validity.retestMeanAbs) < 1e-9);
    assert.equal(t.rows.length, 6); assert.equal(t.rows[0].sc.Da, 6.5);
    assert.equal(t.crit.a1.n, 6); assert.equal(t.crit.a2.d, 0.5); assert.equal(t.crit.a2.lose, 0); assert.equal(t.crit.a3.n, 6);
    assert.equal(t.crit.a4.T, 50000); assert.equal(t.crit.b4.T, 55000);
    assert.equal(t.crit.b1.n, 6); assert.equal(t.crit.b2.n, 4); assert.equal(t.crit.b2.ok, false);
    assert.equal(t.crit.b3.d, -1); assert.equal(t.crit.b3.lose, 6);
    assert.deepEqual(t.pass, { '2a': true, '2b': false });
    assert.equal(t.verdict.result, '2a');
    assert.ok(Math.abs(t.rows[0].tokens['2a'] - 50000) < 1e-6);
    const out = printGate(t);
    assert.match(out, /ADOPT 2a/); assert.match(out, /a4 T 50000 per asset/);
  } finally { fs.rmSync(dir, { recursive: true }); }
});
await test('tally-gate: both pass within 0.5 of d, adopt both; apart, the higher d', () => {
  const near = gateFixture({ sc: () => ({ S: 4, A: 6, V: 5, Da: 6.5, Db: 7 }) });
  const apart = gateFixture({ sc: () => ({ S: 4, A: 6, V: 5, Da: 6.5, Db: 7.5 }) });
  try {
    const a = tallyGate(near, { versions: gateVersions }), b = tallyGate(apart, { versions: gateVersions });
    assert.deepEqual(a.pass, { '2a': true, '2b': true }); assert.equal(a.verdict.result, 'BOTH');
    assert.deepEqual(b.pass, { '2a': true, '2b': true }); assert.equal(b.verdict.result, '2b');
  } finally { fs.rmSync(near, { recursive: true }); fs.rmSync(apart, { recursive: true }); }
});
await test('tally-gate: INCONCLUSIVE on 4 catch failures, or on a test-retest drift over 1.0; NEITHER otherwise', () => {
  const c = gateFixture({ catchFail: 4 });
  const r = gateFixture({ sc: () => ({ S: 6, A: 7.5, V: 7, Da: 7.5, Db: 7 }) }); // S +2, A +1.5 against December
  const n = gateFixture({ ovlDa: () => [0.9, 0.85], tokens2b: 400000, sc: () => ({ S: 4, A: 6, V: 3, Da: 5, Db: 6 }) });
  try {
    const tc = tallyGate(c, { versions: gateVersions }), tr = tallyGate(r, { versions: gateVersions }), tn = tallyGate(n, { versions: gateVersions });
    assert.equal(tc.validity.catchFails, 4); assert.equal(tc.verdict.result, 'INCONCLUSIVE');
    assert.equal(tr.validity.retestOk, false); assert.ok(Math.abs(tr.validity.retestMeanAbs - 1.75) < 1e-9); assert.equal(tr.verdict.result, 'INCONCLUSIVE');
    assert.equal(tn.crit.a1.ok, false); assert.equal(tn.crit.a3.n, 0); assert.equal(tn.crit.b4.ok, false); assert.equal(tn.verdict.result, 'NEITHER');
  } finally { for (const d of [c, r, n]) fs.rmSync(d, { recursive: true }); }
});
await test('tally-gate: December prior means from the decor-2026-12 answers match versions.json', () => {
  const prior = path.join(here, '../../art/experiments/decor-2026-12/results');
  if (!fs.existsSync(prior)) { console.log('     (no decor-2026-12 results: skipped)'); return; }
  const V = JSON.parse(fs.readFileSync(path.join(here, '../../art/experiments/shape-gate-2026-12/versions.json'), 'utf8'));
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'decor-gate-empty-'));
  try {
    const t = tallyGate(empty, { versions: V, prior });
    for (const r of t.rows) { assert.equal(r.retest.decS, V.assets[r.id].prior.S, `${r.id} S`); assert.equal(r.retest.decA, V.assets[r.id].prior.A, `${r.id} A`); }
  } finally { fs.rmSync(empty, { recursive: true }); }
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
