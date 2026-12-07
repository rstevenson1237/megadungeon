#!/usr/bin/env node
// Tally the blind A/B answers of the decor experiment (design section E):
//   node tools/art-decor/tally.mjs <results dir> [--json]
// Reads the keys (<dir>/keys/<asset>.json, written by ab-sheet.mjs) and every answer file (any other *.json under
// <dir> with "asset" and "rank"; format in tools/art-decor/README.md). Optional: <dir>/groups.json
// { "decoration": [...], "controls": [...], "form": [...] } and <dir>/tokens.csv (columns by header: asset, route,
// phase and subagent_tokens, or tokens in older files).
// Prints per asset the ranks and head-to-heads, the decision rule, per layer and per primitive keep rates (only
// reviewers who passed that sheet's catch pair), and sign tests.
import fs from 'node:fs';
import path from 'node:path';
import { isMain } from './common.mjs';

export const GROUPS = {
  decoration: ['class-warlock', 'family-l', 'boss-sister-gloam', 'family-k'],
  controls: ['class-warlock', 'family-l', 'boss-sister-gloam'],
  form: ['boss-eshkal-the-unmaker', 'boss-old-mawkin'],
};

const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
/** one-sided sign test: P(X >= wins) for X ~ Bin(n, 0.5); two-sided doubles the smaller tail */
export function signTest(wins, losses) {
  const n = wins + losses; if (!n) return { n, one: 1, two: 1 };
  let one = 0; for (let k = wins; k <= n; k++) one += choose(n, k) / 2 ** n;
  let low = 0; for (let k = 0; k <= wins; k++) low += choose(n, k) / 2 ** n;
  return { n, one, two: Math.min(1, 2 * Math.min(one, low)) };
}

/** a CSV file with a header row → objects by column name (quoted fields allowed); t is the subagent_tokens column,
 *  or the tokens column in older files */
export function readCsv(file) {
  const split = line => { const out = []; let cur = '', q = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"') q = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(l => l.trim());
  if (!lines.length) return [];
  const head = split(lines[0]).map(h => h.trim());
  return lines.slice(1).map(l => {
    const v = split(l), o = {};
    head.forEach((h, i) => { o[h] = i === head.length - 1 ? v.slice(i).join(',') : v[i]; });
    o.t = Number(o.subagent_tokens ?? o.tokens ?? 0) || 0;
    return o;
  });
}

function readJsonTree(dir, skip) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (p !== skip) out.push(...readJsonTree(p, skip)); }
    else if (e.name.endsWith('.json')) { try { out.push({ file: p, data: JSON.parse(fs.readFileSync(p, 'utf8')) }); } catch { /* not JSON */ } }
  }
  return out;
}

export function tally(dir) {
  const keysDir = path.join(dir, 'keys');
  const keys = Object.fromEntries(fs.readdirSync(keysDir).filter(f => f.endsWith('.json')).map(f => { const k = JSON.parse(fs.readFileSync(path.join(keysDir, f), 'utf8')); return [k.asset, k]; }));
  const answers = readJsonTree(dir, keysDir).map(x => x.data).filter(d => d && d.asset && Array.isArray(d.rank));
  const gfile = path.join(dir, 'groups.json'), groups = fs.existsSync(gfile) ? { ...GROUPS, ...JSON.parse(fs.readFileSync(gfile, 'utf8')) } : GROUPS;
  const assets = {}, layers = [], problems = [];
  for (const a of answers) {
    const key = keys[a.asset];
    if (!key) { problems.push(`no key for ${a.asset} (${a.reviewer})`); continue; }
    const names = a.rank.map(L => key.arms[L]?.name ?? `?${L}`);
    const pos = Object.fromEntries(names.map((n, i) => [n, i]));
    const catchPair = key.pairs.find(p => p.catch);
    const cAns = catchPair ? a.pairs?.[catchPair.pair] : null;
    const catchOk = !catchPair || (cAns && cAns.pick === 'same');
    (assets[a.asset] ??= []).push({ reviewer: a.reviewer ?? '?', names, pos, catchOk });
    for (const p of key.pairs) {
      if (p.catch) continue;
      const r = a.pairs?.[p.pair];
      if (!r) { problems.push(`${a.asset} ${a.reviewer}: no answer for ${p.pair}`); continue; }
      const verdict = r.pick === 'same' ? 'same' : r.pick === p.full ? 'keep' : 'drop';
      layers.push({ asset: a.asset, reviewer: a.reviewer, layer: p.layer, op: p.op, verdict, confidence: Number(r.confidence ?? 1), counted: catchOk });
    }
  }
  // head to heads: 'both' when every reviewer ranks x over y
  const h2h = (rs, x, y) => {
    const has = rs.filter(r => r.pos[x] != null && r.pos[y] != null);
    if (!has.length) return null;
    const over = has.filter(r => r.pos[x] < r.pos[y]).length;
    return { over, under: has.length - over, n: has.length, both: over === has.length ? x : over === 0 ? y : 'split' };
  };
  const perAsset = Object.fromEntries(Object.entries(assets).map(([id, rs]) => [id, {
    reviewers: rs.map(r => ({ reviewer: r.reviewer, order: r.names.join(' > '), catch: r.catchOk ? 'pass' : 'FAIL' })),
    BoverA: h2h(rs, 'B', 'A'), BoverBase: h2h(rs, 'B', 'base'), CoverA: h2h(rs, 'C', 'A'), BoverAprime: h2h(rs, 'B', "A'"),
  }]));
  const dec = groups.decoration.filter(id => perAsset[id]);
  const bOverA = dec.filter(id => perAsset[id].BoverA?.both === 'B').length;
  const ctrlA = groups.controls.filter(id => perAsset[id]?.BoverA?.both === 'A');
  const bOverBase = dec.filter(id => perAsset[id].BoverBase?.both === 'B').length;
  let tokens = null;
  const tfile = path.join(dir, 'tokens.csv');
  if (fs.existsSync(tfile)) {
    const rows = readCsv(tfile);
    const routeIs = (r, route) => r.route === route || (route === "A'" && r.route === 'Aprime');
    const per = route => { const m = {}; for (const r of rows.filter(r => routeIs(r, route) && dec.includes(r.asset))) m[r.asset] = (m[r.asset] ?? 0) + r.t; const v = Object.values(m); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    tokens = { B: per('B'), Aprime: per("A'") };
  }
  const rule = {
    decorationSet: dec,
    BoverA: `${bOverA} of ${dec.length} (need 3 of 4)`, controlsPreferA: ctrlA,
    BoverBase: `${bOverBase} of ${dec.length} (need 3 of 4)`,
    tokens: tokens ? `B ${Math.round(tokens.B ?? 0)} per asset, A' ${Math.round(tokens.Aprime ?? 0)}` : 'no tokens.csv',
    adopt: bOverA >= 3 && !ctrlA.length && bOverBase >= 3 && (!tokens || (tokens.B != null && tokens.Aprime != null && tokens.B <= tokens.Aprime)),
    routeC: { mawkinCoverA: perAsset['boss-old-mawkin']?.CoverA?.both === 'C', warlockCatLeastA: perAsset['class-warlock']?.CoverA ? perAsset['class-warlock'].CoverA.under === 0 : null },
  };
  // sign tests at asset level (all reviewers agree = a win or a loss; split = tie)
  const all = Object.keys(perAsset), wins = all.filter(id => perAsset[id].BoverA?.both === 'B').length, losses = all.filter(id => perAsset[id].BoverA?.both === 'A').length;
  const decW = dec.filter(id => perAsset[id].BoverA?.both === 'B').length, decL = dec.filter(id => perAsset[id].BoverA?.both === 'A').length;
  const signs = { allAssets: { wins, losses, ...signTest(wins, losses) }, decorationSet: { wins: decW, losses: decL, ...signTest(decW, decL) } };
  // layers
  const agg = by => {
    const m = {};
    for (const l of layers.filter(l => l.counted)) {
      const k = by(l), e = (m[k] ??= { keep: 0, drop: 0, same: 0, keepConf: 0, dropConf: 0 });
      e[l.verdict]++; if (l.verdict === 'keep') e.keepConf += l.confidence; if (l.verdict === 'drop') e.dropConf += l.confidence;
    }
    for (const e of Object.values(m)) { const n = e.keep + e.drop + e.same; e.n = n; e.rate = n ? e.keep / n : 0; e.verdict = n && e.keep * 3 >= 2 * n ? 'KEEP' : 'drop'; Object.assign(e, { sign: signTest(e.keep, e.drop) }); }
    return m;
  };
  return { perAsset, rule, signs, perLayer: agg(l => `${l.asset}/${l.layer}`), perPrimitive: agg(l => l.op ?? '?'), excluded: layers.filter(l => !l.counted).length, problems };
}

const p3 = x => x.toFixed(3);
function print(t) {
  const L = [];
  L.push('== per asset');
  for (const [id, a] of Object.entries(t.perAsset)) {
    L.push(`${id}`);
    for (const r of a.reviewers) L.push(`  ${r.reviewer}: ${r.order}   catch ${r.catch}`);
    for (const [k, v] of [['B over A', a.BoverA], ['B over base', a.BoverBase], ['C over A', a.CoverA], ["B over A'", a.BoverAprime]]) if (v) L.push(`  ${k}: ${v.over}/${v.n} reviewers (${v.both === 'split' ? 'split' : `all prefer ${v.both}`})`);
  }
  L.push('== decision rule (decoration-limited set)');
  L.push(`  set: ${t.rule.decorationSet.join(', ')}`);
  L.push(`  B over A by every reviewer: ${t.rule.BoverA}; controls where every reviewer prefers A: ${t.rule.controlsPreferA.join(', ') || 'none'}`);
  L.push(`  B over base by every reviewer: ${t.rule.BoverBase}`);
  L.push(`  tokens: ${t.rule.tokens}`);
  L.push(`  ADOPT: ${t.rule.adopt ? 'yes' : 'no'}`);
  L.push(`  route C: Mawkin C over A by every reviewer ${t.rule.routeC.mawkinCoverA}; Warlock C at least level with A ${t.rule.routeC.warlockCatLeastA}`);
  L.push('== sign tests, B against A (an asset wins when every reviewer prefers B)');
  for (const [k, s] of Object.entries(t.signs)) L.push(`  ${k}: ${s.wins} wins, ${s.losses} losses, ties excluded; one-sided p ${p3(s.one)}, two-sided p ${p3(s.two)}`);
  L.push(`== layers (reviewers who passed the catch pair; ${t.excluded} judgements excluded)`);
  for (const [k, e] of Object.entries(t.perLayer)) L.push(`  ${k.padEnd(34)} keep ${e.keep} drop ${e.drop} same ${e.same}  conf ${e.keepConf}/${e.dropConf}`);
  L.push('== primitives (keep in at least 2/3 of judgements)');
  for (const [k, e] of Object.entries(t.perPrimitive)) L.push(`  ${k.padEnd(12)} ${e.verdict.padEnd(5)} keep ${e.keep}/${e.n} (${Math.round(e.rate * 100)}%), drop ${e.drop}, same ${e.same}; sign p ${p3(e.sign.one)} one-sided`);
  if (t.problems.length) { L.push('== problems'); for (const p of t.problems) L.push('  ' + p); }
  return L.join('\n');
}

if (isMain(import.meta.url)) {
  const a = process.argv.slice(2), dir = a.find(x => !x.startsWith('--'));
  if (!dir) { console.error('usage: tally.mjs <results dir> [--json]'); process.exit(2); }
  const t = tally(path.resolve(dir));
  console.log(a.includes('--json') ? JSON.stringify(t, null, 1) : print(t));
}
