#!/usr/bin/env node
// Tally the shape-gate experiment (art/experiments/shape-gate-2026-12/plan.md, section 4):
//   node tools/art-decor/tally-gate.mjs <results dir> --versions versions.json --prior ../decor-2026-12/results
//        [--keys <dir>] [--answers <dir>] [--json]
// Reads, under <results dir>:
//   keys/<asset>.json         ab-sheet keys (letters to S, A, V, Da, Db, Ap); gate-*.json gate keys are skipped.
//                             Default <dir>/keys, else <dir>/../keys-hidden (the sandbox).
//   answers/<asset>--<r>.json reviewer answers (packets/REVIEWER.md). Default <dir>/answers, else <dir>/../review/answers.
//   overlap-<asset>-<G0|Ap|Da|Db>.json   overlap.mjs --json output
//   robert.json               { gate: { <asset>: { round, verdict, words } }, gate2: {...}, drift: {...} }
//   tokens.csv                phase,arm,assets,model,effort,subagent_tokens,tool_uses,duration_s,notes
// --prior is the December results folder (keys and answers, arms 'base' = S and 'A'); the December means fall back to
// versions.json's prior figures. Prints the validity checks, a per-asset table, criteria a1-a4 and b1-b4 and the verdict.
import fs from 'node:fs';
import path from 'node:path';
import { isMain } from './common.mjs';
import { signTest, readCsv } from './tally.mjs';

const ARMS = ['S', 'A', 'V', 'Da', 'Db', 'Ap'];
const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const jsonFiles = d => (d && fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.json')).map(f => path.join(d, f)) : []);
const firstDir = (...ds) => ds.find(d => d && fs.existsSync(d)) ?? null;

/** keys (one per asset: the review key, the one with most arms) and answers → per asset, per reviewer, by arm name */
export function readReviews(keysDir, answersDir, rename = n => n) {
  const keys = {};
  for (const f of jsonFiles(keysDir)) {
    if (path.basename(f).startsWith('gate-')) continue;
    const k = readJson(f); if (!k.asset || !k.arms) continue;
    if (!keys[k.asset] || Object.keys(k.arms).length > Object.keys(keys[k.asset].arms).length) keys[k.asset] = k;
  }
  const out = {}, problems = [];
  for (const f of jsonFiles(answersDir)) {
    let a; try { a = readJson(f); } catch { problems.push(`${path.basename(f)}: not JSON`); continue; }
    if (!a.asset || !Array.isArray(a.rank)) continue;
    const key = keys[a.asset];
    if (!key) { problems.push(`no key for ${a.asset} (${a.reviewer})`); continue; }
    const name = L => rename(key.arms[L]?.name ?? `?${L}`);
    const missing = Object.keys(key.arms).filter(L => !a.rank.includes(L));
    if (missing.length) problems.push(`${a.asset} ${a.reviewer}: rank lacks ${missing.join(', ')}`);
    const rank = a.rank.map(name), pos = Object.fromEntries(rank.map((n, i) => [n, i]));
    const scores = Object.fromEntries(Object.entries(a.scores ?? {}).map(([L, s]) => [name(L), Number(s)]));
    const cp = (key.pairs ?? []).find(p => p.catch);
    const catchOk = cp ? a.pairs?.[cp.pair]?.pick === 'same' : null;
    const facings = Object.fromEntries(Object.entries(a.facingsOneFigure ?? {}).map(([L, v]) => [name(L), v]));
    (out[a.asset] ??= []).push({ reviewer: a.reviewer ?? path.basename(f), rank, pos, scores, catchOk, facings });
  }
  return { reviews: out, keys, problems };
}

/** per-asset mean score of each arm over its reviewers */
const armMeans = rs => { const m = {}; for (const r of rs) for (const [n, s] of Object.entries(r.scores)) if (Number.isFinite(s)) (m[n] ??= []).push(s); return Object.fromEntries(Object.entries(m).map(([n, v]) => [n, mean(v)])); };
/** 'x' when every reviewer ranks x over y, 'y' when every one ranks y over x, else 'split' (null if none ranked both) */
const both = (rs, x, y) => { const h = rs.filter(r => r.pos[x] != null && r.pos[y] != null); if (!h.length) return null; const o = h.filter(r => r.pos[x] < r.pos[y]).length; return o === h.length ? x : o === 0 ? y : 'split'; };

const ARM_OF = { '2a': '2a', da: '2a', v: '2a', v1: '2a', s1: '2a', '2b': '2b', db: '2b' };
/** maker tokens per arm from tokens.csv rows: decorated-pass and shape-revision spawns (phase make… or …revis…) */
export function makerTokens(rows) {
  const t = { '2a': 0, '2b': 0 }, perAsset = {};
  for (const r of rows) {
    const arm = ARM_OF[String(r.arm ?? r.route ?? '').toLowerCase()];
    if (!arm || !/make|revis/i.test(r.phase ?? '')) continue;
    t[arm] += r.t;
    const ids = String(r.assets ?? r.asset ?? '').split(/[;| ]+/).filter(Boolean);
    for (const id of ids) ((perAsset[id] ??= { '2a': 0, '2b': 0 })[arm] += r.t / ids.length);
  }
  return { total: t, perAsset };
}

export function tallyGate(dir, { versions, prior, keysDir, answersDir } = {}) {
  const V = typeof versions === 'string' ? readJson(versions) : versions;
  const ids = Object.keys(V.assets), budget = V.budget;
  const kd = keysDir ?? firstDir(path.join(dir, 'keys'), path.join(dir, '..', 'keys-hidden'));
  const ad = answersDir ?? firstDir(path.join(dir, 'answers'), path.join(dir, '..', 'review', 'answers'));
  const { reviews, problems } = readReviews(kd, ad);
  const ovl = {};
  for (const id of ids) for (const arm of ['G0', 'Ap', 'Da', 'Db']) { const f = path.join(dir, `overlap-${id}-${arm}.json`); if (fs.existsSync(f)) (ovl[id] ??= {})[arm] = readJson(f); }
  const rfile = path.join(dir, 'robert.json'), robert = fs.existsSync(rfile) ? readJson(rfile) : {};
  const tfile = path.join(dir, 'tokens.csv'), tokRows = fs.existsSync(tfile) ? readCsv(tfile) : [];
  const tok = makerTokens(tokRows);
  // December means (S = 'base', A = 'A'): from the prior folder's answers, else versions.json
  let dec = {};
  if (prior && fs.existsSync(prior)) {
    const p = readReviews(firstDir(path.join(prior, 'keys')), firstDir(path.join(prior, 'answers')), n => (n === 'base' ? 'S' : n === "A'" ? 'Ap' : n));
    for (const [id, rs] of Object.entries(p.reviews)) dec[id] = armMeans(rs);
  }
  for (const id of ids) { const pr = V.assets[id].prior ?? {}; dec[id] = { S: dec[id]?.S ?? pr.S ?? null, A: dec[id]?.A ?? pr.A ?? null }; }

  const rows = ids.map(id => {
    const rs = reviews[id] ?? [], sc = armMeans(rs), g = V.assets[id].group ?? [];
    const o = ovl[id] ?? {}, fig = x => (x ? { mean: x.mean, min: x.min } : null);
    const gate = robert.gate?.[id] ?? null, gate2 = robert.gate2?.[id] ?? null, drift = robert.drift?.[id] ?? null;
    return {
      id, group: g, sc, reviewers: rs.map(r => ({ reviewer: r.reviewer, order: r.rank.join(' > '), catch: r.catchOk == null ? 'none' : r.catchOk ? 'pass' : 'FAIL', scores: r.scores })),
      d: { '2a': sc.Da != null && sc.A != null ? sc.Da - sc.A : null, '2b': sc.Db != null && sc.A != null ? sc.Db - sc.A : null },
      lose: { '2a': both(rs, 'A', 'Da') === 'A', '2b': both(rs, 'A', 'Db') === 'A' },
      VoverS: both(rs, 'V', 'S') === 'V', ApOverA: both(rs, 'Ap', 'A'),
      ovl: { G0: fig(o.G0), Ap: fig(o.Ap), Da: fig(o.Da), Db: fig(o.Db) },
      robert: { gate: gate?.verdict ?? null, gate2: gate2?.verdict ?? null, drift: drift?.verdict ?? null, words: { gate: gate?.words, gate2: gate2?.words, drift: drift?.words } },
      flagged: gate?.verdict === 'reject' && gate2?.verdict === 'reject',
      tokens: tok.perAsset[id] ?? { '2a': 0, '2b': 0 },
      retest: { S: sc.S != null && dec[id].S != null ? sc.S - dec[id].S : null, A: sc.A != null && dec[id].A != null ? sc.A - dec[id].A : null, decS: dec[id].S, decA: dec[id].A },
    };
  });

  // validity
  const asReviews = rows.flatMap(r => r.reviewers);
  const catchFails = asReviews.filter(r => r.catch === 'FAIL').length;
  for (const r of rows) for (const x of r.reviewers) if (x.catch === 'none') problems.push(`${r.id} ${x.reviewer}: the key has no catch pair`);
  const diffs = rows.flatMap(r => [r.retest.S, r.retest.A]).filter(x => x != null);
  const retest = diffs.length ? mean(diffs.map(Math.abs)) : null;
  const validity = {
    reviews: asReviews.length, catchFails, catchOk: catchFails <= 3,
    retestMeanAbs: retest, retestMeanSigned: diffs.length ? mean(diffs) : null, retestN: diffs.length, retestOk: retest != null && retest <= 1.0,
  };
  validity.ok = validity.catchOk && validity.retestOk;

  const count = f => rows.filter(f).length;
  const dOf = arm => mean(rows.map(r => r.d[arm]).filter(x => x != null));
  const inB = (o, b) => o != null && o.mean >= b.mean && o.min >= b.minCell;
  const T = { '2a': tok.total['2a'] / ids.length, '2b': tok.total['2b'] / ids.length };
  const crit = {
    a1: { n: count(r => inB(r.ovl.Da, budget.keep2a)), need: 5 },
    a2: { d: dOf('2a'), lose: count(r => r.lose['2a']) },
    a3: { n: count(r => r.VoverS), need: 4 },
    a4: { T: T['2a'] },
    b1: { n: count(r => inB(r.ovl.Db, budget.drift2b)), need: 5 },
    b2: { n: count(r => r.robert.drift === 'approve'), need: 5 },
    b3: { d: dOf('2b'), lose: count(r => r.lose['2b']) },
    b4: { T: T['2b'] },
  };
  for (const k of ['a1', 'a3', 'b1', 'b2']) crit[k].ok = crit[k].n >= crit[k].need;
  for (const k of ['a2', 'b3']) crit[k].ok = crit[k].d != null && crit[k].d >= -0.5 && crit[k].lose <= 2;
  for (const k of ['a4', 'b4']) crit[k].ok = crit[k].T <= 60000;
  const pass2a = ['a1', 'a2', 'a3', 'a4'].every(k => crit[k].ok), pass2b = ['b1', 'b2', 'b3', 'b4'].every(k => crit[k].ok);

  let verdict;
  if (!validity.ok) verdict = { result: 'INCONCLUSIVE', text: 'INCONCLUSIVE: the gate does not change' };
  else if (pass2a && pass2b) {
    verdict = Math.abs(crit.a2.d - crit.b3.d) <= 0.5
      ? { result: 'BOTH', text: 'ADOPT BOTH: a volume draft at the gate, then a decorated pass with the 0.85 budget and the overlap shown' }
      : crit.a2.d > crit.b3.d ? { result: '2a', text: 'ADOPT 2a (higher d): a volume draft at the gate' } : { result: '2b', text: 'ADOPT 2b (higher d): a drift budget of 0.85 mean, 0.75 worst cell' };
  } else if (pass2a) verdict = { result: '2a', text: 'ADOPT 2a: a volume draft at the gate' };
  else if (pass2b) verdict = { result: '2b', text: 'ADOPT 2b: a drift budget of 0.85 mean, 0.75 worst cell' };
  else verdict = { result: 'NEITHER', text: 'NEITHER: keep the current gate; print the overlap figure on every decorated review (read only); move to Phase 4' };

  // reported, not part of the rule
  const subset = tag => {
    const rs = rows.filter(r => r.group.includes(tag));
    return Object.fromEntries(['2a', '2b'].map(arm => [arm, { assets: rs.length, d: mean(rs.map(r => r.d[arm]).filter(x => x != null)), lose: rs.filter(r => r.lose[arm]).length }]));
  };
  const ovlMean = arm => mean(rows.map(r => r.ovl[arm]?.mean).filter(x => x != null));
  const signs = Object.fromEntries(['2a', '2b'].map(arm => { const ship = arm === '2a' ? 'Da' : 'Db'; const w = rows.filter(r => both(reviews[r.id] ?? [], ship, 'A') === ship).length, l = count(r => r.lose[arm]); return [arm, { wins: w, losses: l, ...signTest(w, l) }]; }));
  const reported = {
    vRejected: { round1: count(r => r.robert.gate === 'reject'), round2: count(r => r.robert.gate2 === 'reject'), flagged: rows.filter(r => r.flagged).map(r => r.id) },
    ovlMean: { G0: ovlMean('G0'), Ap: ovlMean('Ap'), Da: ovlMean('Da'), Db: ovlMean('Db') },
    aprime: rows.filter(r => r.sc.Ap != null || r.ovl.Ap).map(r => ({ id: r.id, sc: r.sc.Ap ?? null, dVsA: r.sc.Ap != null && r.sc.A != null ? r.sc.Ap - r.sc.A : null, ApVsA: r.ApOverA, ovl: r.ovl.Ap })),
    form: subset('form'), small: subset('small'), signs,
  };
  return { validity, rows, crit, pass: { '2a': pass2a, '2b': pass2b }, verdict, reported, tokens: { total: tok.total, perAsset: T }, problems };
}

const f = (x, n = 2) => (x == null ? '-' : x.toFixed(n));
const sgn = x => (x == null ? '-' : (x >= 0 ? '+' : '') + x.toFixed(2));
export function printGate(t) {
  const L = [], v = t.validity, ok = b => (b ? 'pass' : 'FAIL');
  L.push('== validity');
  L.push(`  catch pair: ${v.catchFails} of ${v.reviews} asset reviews fail (at most 3): ${ok(v.catchOk)}`);
  L.push(`  test-retest (S and A against December, ${v.retestN} means): mean |difference| ${f(v.retestMeanAbs)} (at most 1.0), signed ${sgn(v.retestMeanSigned)}: ${ok(v.retestOk)}`);
  L.push('== per asset');
  for (const r of t.rows) {
    L.push(`${r.id} (${r.group.join(', ')})`);
    for (const x of r.reviewers) L.push(`  ${x.reviewer}: ${x.order}   catch ${x.catch}`);
    L.push('  scores: ' + ARMS.filter(a => r.sc[a] != null).map(a => `${a} ${f(r.sc[a])}`).join(', ') + `   (December S ${f(r.retest.decS)}, A ${f(r.retest.decA)})`);
    L.push(`  d: 2a ${sgn(r.d['2a'])}, 2b ${sgn(r.d['2b'])}; both rank A over the ship: 2a ${r.lose['2a'] ? 'yes' : 'no'}, 2b ${r.lose['2b'] ? 'yes' : 'no'}; both rank V over S: ${r.VoverS ? 'yes' : 'no'}`);
    L.push('  overlap (mean/worst): ' + ['G0', 'Ap', 'Da', 'Db'].filter(a => r.ovl[a]).map(a => `${a} ${f(r.ovl[a].mean)}/${f(r.ovl[a].min)}`).join(', '));
    L.push(`  Robert: gate ${r.robert.gate ?? '-'}${r.robert.gate2 ? `, gate 2 ${r.robert.gate2}` : ''}, drift ${r.robert.drift ?? '-'}${r.flagged ? '  FLAGGED (V1 rejected too)' : ''}`);
    for (const [k, w] of Object.entries(r.robert.words)) if (w) L.push(`    ${k}: "${w}"`);
    L.push(`  maker tokens: 2a ${Math.round(r.tokens['2a'])}, 2b ${Math.round(r.tokens['2b'])}`);
  }
  const c = t.crit;
  L.push('== 2a, a volume draft at the gate');
  L.push(`  a1 ovl >= 0.95 and worst >= 0.90: ${c.a1.n} of 6 (need 5): ${ok(c.a1.ok)}`);
  L.push(`  a2 d ${sgn(c.a2.d)} (at least -0.5), lose ${c.a2.lose} (at most 2): ${ok(c.a2.ok)}`);
  L.push(`  a3 V over S by both reviewers: ${c.a3.n} of 6 (need 4): ${ok(c.a3.ok)}`);
  L.push(`  a4 T ${Math.round(c.a4.T)} per asset (at most 60000): ${ok(c.a4.ok)}`);
  L.push(`  2a ${t.pass['2a'] ? 'PASSES' : 'does not pass'}`);
  L.push('== 2b, a drift budget');
  L.push(`  b1 ovl >= 0.85 and worst >= 0.75: ${c.b1.n} of 6 (need 5): ${ok(c.b1.ok)}`);
  L.push(`  b2 Robert approves the drift: ${c.b2.n} of 6 (need 5): ${ok(c.b2.ok)}`);
  L.push(`  b3 d ${sgn(c.b3.d)} (at least -0.5), lose ${c.b3.lose} (at most 2): ${ok(c.b3.ok)}`);
  L.push(`  b4 T ${Math.round(c.b4.T)} per asset (at most 60000): ${ok(c.b4.ok)}`);
  L.push(`  2b ${t.pass['2b'] ? 'PASSES' : 'does not pass'}`);
  L.push('== verdict');
  L.push(`  ${t.verdict.text}`);
  if (!t.validity.ok) L.push('  (criteria above are shown for the record only)');
  else L.push(`  test-retest beside it: mean |difference| ${f(v.retestMeanAbs)}`);
  const R = t.reported;
  L.push('== reported, not part of the rule');
  L.push(`  V drafts rejected: ${R.vRejected.round1} in round 1, ${R.vRejected.round2} in round 2; flagged: ${R.vRejected.flagged.join(', ') || 'none'}`);
  L.push(`  mean overlap: G0 ${f(R.ovlMean.G0)}, A' ${f(R.ovlMean.Ap)}, 2a ${f(R.ovlMean.Da)}, 2b ${f(R.ovlMean.Db)}`);
  for (const a of R.aprime) L.push(`  A' ${a.id}: score ${f(a.sc)}, against A ${sgn(a.dVsA)} (both reviewers prefer ${a.ApVsA ?? '-'}), overlap ${a.ovl ? `${f(a.ovl.mean)}/${f(a.ovl.min)}` : '-'}`);
  for (const g of ['form', 'small']) L.push(`  ${g === 'form' ? 'form-limited' : 'small sprites'}: 2a d ${sgn(R[g]['2a'].d)} lose ${R[g]['2a'].lose}/${R[g]['2a'].assets}; 2b d ${sgn(R[g]['2b'].d)} lose ${R[g]['2b'].lose}/${R[g]['2b'].assets}`);
  for (const [arm, s] of Object.entries(R.signs)) L.push(`  sign test ${arm} ship against A: ${s.wins} wins, ${s.losses} losses; one-sided p ${f(s.one, 3)}, two-sided p ${f(s.two, 3)}`);
  L.push(`  maker tokens: 2a ${t.tokens.total['2a']} (${Math.round(t.tokens.perAsset['2a'])} per asset), 2b ${t.tokens.total['2b']} (${Math.round(t.tokens.perAsset['2b'])} per asset)`);
  if (t.problems.length) { L.push('== problems'); for (const p of t.problems) L.push('  ' + p); }
  return L.join('\n');
}

if (isMain(import.meta.url)) {
  const a = process.argv.slice(2), opt = {}; let dir = null;
  for (let i = 0; i < a.length; i++) { if (a[i] === '--json') opt.json = true; else if (a[i].startsWith('--')) opt[a[i].slice(2)] = a[++i]; else dir = a[i]; }
  if (!dir || !opt.versions) { console.error('usage: tally-gate.mjs <results dir> --versions versions.json --prior ../decor-2026-12/results [--keys dir] [--answers dir] [--json]'); process.exit(2); }
  const t = tallyGate(path.resolve(dir), { versions: path.resolve(opt.versions), prior: opt.prior && path.resolve(opt.prior), keysDir: opt.keys && path.resolve(opt.keys), answersDir: opt.answers && path.resolve(opt.answers) });
  console.log(opt.json ? JSON.stringify(t, null, 1) : printGate(t));
}
