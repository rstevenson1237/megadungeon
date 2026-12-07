#!/usr/bin/env node
// Colour checks on a rendered version, per cell:
//   node tools/art-decor/checks.mjs <assetDir|id> <version> [--max-accent 1] [--gap 2]
// accentBudget: at most one accent cluster (accent and glow ramps, not the recolour ramp; clusters within 3 px are
// one). dominantRamp: the recolour ramp (meta.recolour) covers the largest area. colours: distinct colours against the
// direction's perKindMax (the gate's palette cap, outline included). Exit 1 on any failure.
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { isMain, assetDir, artRoot, fullBrief, cellList, ensureRender, readPng, hex } from './common.mjs';

export async function runChecks(dir, version, opt = {}) {
  const art = artRoot(dir), dirJson = JSON.parse(fs.readFileSync(path.join(art, 'direction.json'), 'utf8'));
  const kit = await import(pathToFileURL(path.join(art, 'lib', 'decor.v1.js')).href);
  const mod = await import(pathToFileURL(path.join(dir, `${version}.js`)).href);
  const brief = fullBrief(dir), cl = cellList(brief), img = readPng(ensureRender(dir, version));
  const dirObj = { pal: dirJson.palette.ramps, outline: dirJson.palette.outline };
  const recolour = mod.meta?.recolour ?? null, cw = img.w / cl.length;
  const res = { accent: [], dominant: [], colours: 0, max: dirJson.palette.perKindMax?.[brief.kind] ?? null };
  const all = new Set();
  cl.forEach((c, k) => {
    const g = { w: cw, h: img.h, get: (x, y) => { const o = (y * img.w + k * cw + x) * 4; if (img.data[o + 3] !== 255) return null; const h = hex(img.data[o], img.data[o + 1], img.data[o + 2]); all.add(h); return h; } };
    const a = kit.accentBudget(g, dirObj, { recolour, max: opt.maxAccent ?? 1, gap: opt.gap ?? 3 });
    if (!a.ok) res.accent.push(`${c.state} ${c.facing} ${c.frame}: ${a.clusters} clusters`);
    const d = kit.dominantRamp(g, dirObj, recolour);
    if (!d.ok) res.dominant.push(`${c.state} ${c.facing} ${c.frame}: ${d.top} ${d.counts[d.top]} px over ${recolour} ${d.counts[recolour] ?? 0} px`);
  });
  res.colours = all.size;
  res.ok = !res.accent.length && !res.dominant.length && (res.max == null || res.colours <= res.max);
  return res;
}

if (isMain(import.meta.url)) {
  const a = process.argv.slice(2), pos = a.filter(x => !x.startsWith('--') && !/^\d+$/.test(x));
  const num = k => { const i = a.indexOf(k); return i >= 0 ? Number(a[i + 1]) : undefined; };
  if (pos.length < 2) { console.error('usage: checks.mjs <assetDir|id> <version> [--max-accent n] [--gap px]'); process.exit(2); }
  runChecks(assetDir(pos[0]), pos[1], { maxAccent: num('--max-accent'), gap: num('--gap') }).then(r => {
    console.log(`accentBudget: ${r.accent.length ? `FAIL in ${r.accent.length} cells` : 'pass'}`); r.accent.slice(0, 6).forEach(l => console.log('  ' + l));
    console.log(`dominantRamp: ${r.dominant.length ? `FAIL in ${r.dominant.length} cells` : 'pass'}`); r.dominant.slice(0, 6).forEach(l => console.log('  ' + l));
    console.log(`colours: ${r.colours}${r.max != null ? ` of at most ${r.max}` : ''} ${r.max != null && r.colours > r.max ? 'FAIL' : 'pass'}`);
    console.log(r.ok ? 'PASS' : 'FAIL');
    process.exit(r.ok ? 0 : 1);
  }, e => { console.error(e.message ?? e); process.exit(2); });
}
