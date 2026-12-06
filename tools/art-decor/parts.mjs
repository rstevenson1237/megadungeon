#!/usr/bin/env node
// The part list a decor maker needs instead of the shape source:
//   node tools/art-decor/parts.mjs <assetDir|id> <version>
// Prints, per facing (idle frame 0), every named part with its visible pixel count (largest first; a group's count
// covers its children, shown as group>child), parts that appear only in other states, the recolour ramp and the
// anchors as the asset exports them. Renders a scratch copy under art/scratch/<id>--parts; writes no ledger line.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { isMain, assetDir, artRoot, artgen, makeScratch } from './common.mjs';

export function introspectSource(rel, libRel) {
  return `// scratch: part list probe (tools/art-decor/parts.mjs)
import * as shape from '${rel}';
import { __internals } from '${libRel}';
export const meta = shape.meta; export const params = shape.params ?? {}; export const anchors = shape.anchors;
export function render(ctx) {
  const lib = ctx.lib, scenes = [];
  const t2 = { ...lib.t2, scene: (...a) => { const s = lib.t2.scene(...a); scenes.push(s); return s; } };
  const g = shape.render({ ...ctx, lib: { ...lib, t2 } });
  const parts = {}, tree = {};
  for (const s of scenes) {
    if (!s.specs || !s.specs.length) continue;
    const m = __internals.partMasks(ctx, (...a) => lib.t2.scene(...a), s);
    for (const [k, v] of m) if (k !== '*') { let n = 0; for (const b of v) n += b; parts[k] = Math.max(parts[k] ?? 0, n); }
    __internals.walkLeaves(s.specs, (n, names) => { for (let i = 1; i < names.length; i++) (tree[names[i]] ??= new Set()).add(names[i - 1]); });
  }
  let a = null; try { a = shape.anchors ? shape.anchors(ctx) : null; } catch (e) { a = { error: String(e).slice(0, 80) }; }
  const parents = Object.fromEntries(Object.entries(tree).map(([k, v]) => [k, [...v]]));
  console.error('DECORPARTS ' + JSON.stringify({ state: ctx.state, facing: ctx.facing, frame: ctx.frame, size: ctx.size, parts, parents, anchors: a, recolour: shape.meta?.recolour ?? null, mirror: shape.meta?.mirror }));
  return g;
}
`;
}

export function partsReport(dir, version) {
  const art = artRoot(dir), id = path.basename(dir);
  const sd = makeScratch(dir, version, `${id}--parts`);
  const rel = path.relative(sd, path.join(dir, `${version}.js`)).split(path.sep).join('/');
  const libRel = path.relative(sd, path.join(art, 'lib', 'decor.v1.js')).split(path.sep).join('/');
  fs.writeFileSync(path.join(sd, 'base.v1.js'), introspectSource(rel, libRel));
  const r = artgen(['render', sd, '--version', 'base.v1'], sd);
  const rows = r.stderr.split('\n').filter(l => l.startsWith('DECORPARTS ')).map(l => JSON.parse(l.slice(11)));
  if (!rows.length) throw new Error(`no cells rendered:\n${r.stdout}\n${r.stderr}`);
  const lines = [];
  const first = rows[0];
  lines.push(`${id} ${version}: cell ${first.size.join('x')}, recolour ramp ${first.recolour ?? '(none)'}, ${first.mirror === false ? 'meta.mirror false: the lib flips e and n from its own drawing, and decoration flips with it' : 'engine mirror: w is the e cell mirrored'}`);
  const parents = {};
  for (const r2 of rows) for (const [k, v] of Object.entries(r2.parents ?? {})) parents[k] = [...new Set([...(parents[k] ?? []), ...v])];
  const label = k => (parents[k] ? `${parents[k].join('|')}>${k}` : k);
  const idle = rows.filter(r2 => r2.state === (rows.find(x => x.state === 'idle') ? 'idle' : rows[0].state) && r2.frame === 0);
  const seen = new Set();
  for (const c of idle) {
    const ps = Object.entries(c.parts).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    ps.forEach(([k]) => seen.add(k));
    lines.push(`${c.facing}: ${ps.map(([k, n]) => `${label(k)} ${n}`).join(', ')}`);
  }
  const extra = {};
  for (const c of rows) for (const [k, n] of Object.entries(c.parts)) if (n > 0 && !seen.has(k)) (extra[k] ??= new Set()).add(`${c.state}`);
  if (Object.keys(extra).length) lines.push(`only in other states: ${Object.entries(extra).map(([k, v]) => `${label(k)} (${[...v].join('/')})`).join(', ')}`);
  for (const c of idle) if (c.anchors) lines.push(`anchors ${c.facing}: ${Object.entries(c.anchors).map(([k, v]) => `${k} ${Array.isArray(v) ? v.join(',') : JSON.stringify(v)}`).join('; ')}`);
  return lines.join('\n');
}

if (isMain(import.meta.url)) {
  const [a, v] = process.argv.slice(2);
  if (!a || !v) { console.error('usage: parts.mjs <assetDir|id> <version>'); process.exit(2); }
  try { console.log(partsReport(assetDir(a), v)); } catch (e) { console.error(e.message ?? e); process.exit(2); }
}
