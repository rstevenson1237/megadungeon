#!/usr/bin/env node
// Blind A/B sheets for the decor experiment (no model calls):
//   node tools/art-decor/ab-sheet.mjs <asset> --arms base=base.v5,A=base.v8,B=<dir|id>[:version][,C=...]
//        [--layers] [--layers-arm B] [--catch <arm>] [--keys results/keys/<asset>.json] [--out <dir>] [--seed n] [--floor <dir|id>:<version>]
// An arm is a version of the asset (base.vN / finish.vN), or <dir|id>[:version] for a version elsewhere (default base.v1).
// Writes <out>/<asset>-1.png … (each edge at most 1568 px): the arms under random letters at 1x on the floor tile and
// at 3x (lowered to fit), the same-kind anchor row, then with --layers one pair per layer of the layers arm ("B" and
// "B without that layer", sides at random) and one catch pair of two identical renders, labelled P1, P2 … in random order.
// --catch <arm> without --layers: a single catch pair (two identical renders of that arm) and no layer pairs; with
// --layers it names the arm the catch pair shows.
// The key (letters, sides, the catch pair) goes to --keys; reviewers never read it.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { isMain, assetDir, artRoot, fullBrief, cellList, ensureRender, readPng, writePng, blank, blit, offScratch, seeded, pixelDiff } from './common.mjs';
import { text, textWidth } from './font.mjs';

const MAX = 1568, BG = [12, 13, 16, 255], PANEL = [24, 26, 31, 255], INK = [225, 225, 225, 255];

function parseArms(spec, asset, cwd) {
  return spec.split(',').map(s => {
    const [name, v] = s.split('=');
    if (!v) throw new Error(`arm '${s}': use name=version`);
    if (/^(base|finish)\.v\d+$/.test(v)) return { name, dir: asset, version: v };
    const [d, ver] = v.split(':');
    return { name, dir: assetDir(d, cwd), version: ver ?? 'base.v1' };
  });
}
function cellImage(strip, idx, cw) { const im = blank(cw, strip.h); blit(im, strip, 0, 0, 1, [idx * cw, 0, cw, strip.h]); return im; }
function onFloor(cell, tile) {
  const im = blank(cell.w, cell.h, PANEL);
  if (tile) blit(im, tile, Math.round(cell.w / 2 - tile.w / 2), Math.round(cell.h - 2 - tile.h / 2));
  blit(im, cell, 0, 0);
  return im;
}
function row(images, k, gap = 6) { const w = images.reduce((a, im) => a + im.w * k + gap, -gap), h = Math.max(...images.map(im => im.h * k)); const out = blank(Math.max(1, w), h, BG); let x = 0; for (const im of images) { blit(out, im, x, 0, k); x += im.w * k + gap; } return out; }
const fitK = (wFor, ks = [3, 2, 1], max = MAX) => ks.find(k => wFor(k) <= max) ?? 1;

function floorTile(art, spec, cwd) {
  try {
    let dir, ver;
    if (spec) { const [d, v] = spec.split(':'); dir = assetDir(d, cwd); ver = v; }
    else {
      dir = path.join(art, 'assets', 'tile', 'terrain-floor');
      if (!fs.existsSync(dir)) return null;
      const vs = fs.readdirSync(dir).filter(f => /^(finish|base)\.v\d+\.js$/.test(f)).map(f => f.slice(0, -3));
      const num = v => Number(v.split('.v')[1]);
      const fin = vs.filter(v => v.startsWith('finish')).sort((a, b) => num(b) - num(a));
      ver = fin[0] ?? vs.sort((a, b) => num(b) - num(a))[0];
    }
    const strip = readPng(ensureRender(dir, ver)), [tw, th] = JSON.parse(fs.readFileSync(path.join(art, 'direction.json'), 'utf8')).scale?.tile ?? [32, 16];
    const t = blank(tw, th); blit(t, strip, 0, 0, 1, [0, 0, tw, th]); return t;
  } catch { return null; }
}

/** pack blocks (images) top to bottom into pages no taller than MAX */
function pages(blocks, pad = 10) {
  const out = []; let cur = [], h = pad;
  for (const b of blocks) { if (cur.length && h + b.h + pad > MAX) { out.push(cur); cur = []; h = pad; } cur.push(b); h += b.h + pad; }
  if (cur.length) out.push(cur);
  return out.map(bs => { const w = Math.min(MAX, Math.max(...bs.map(b => b.w)) + 2 * pad), H = bs.reduce((a, b) => a + b.h + pad, pad), im = blank(w, H, BG); let y = pad; for (const b of bs) { blit(im, b, pad, y); y += b.h + pad; } return im; });
}
function labelled(label, img, k = 3) { const lw = textWidth(label, k) + 10, out = blank(lw + img.w, Math.max(img.h, 5 * k), BG); text(out, label, 0, 0, k, INK); blit(out, img, lw, 0); return out; }

export async function abSheet(asset, opt) {
  const cwd = opt.cwd ?? process.cwd(), dir = assetDir(asset, cwd), art = artRoot(dir), id = path.basename(dir);
  const seed = Number(opt.seed ?? (Date.now() % 1e9)), rnd = seeded(seed);
  const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const arms = parseArms(opt.arms, dir, cwd);
  const brief = fullBrief(dir), cl = cellList(brief);
  // the drawn facings: idle frame 0 of each facing, minus any that is only the mirror of one already shown
  const strip0 = readPng(ensureRender(arms[0].dir, arms[0].version)), cw0 = strip0.w / cl.length;
  const mirrorOf = (i, j) => { for (let y = 0; y < strip0.h; y++) for (let x = 0; x < cw0; x++) { const a = (y * strip0.w + i * cw0 + x) * 4, b = (y * strip0.w + j * cw0 + cw0 - 1 - x) * 4; for (let c = 0; c < 4; c++) if (strip0.data[a + c] !== strip0.data[b + c]) return false; } return true; };
  const pick = [];
  for (const f of ['s', 'e', 'n', 'w']) { const i = cl.findIndex(c => c.state === 'idle' && c.facing === f && c.frame === 0); if (i >= 0 && !pick.some(j => mirrorOf(i, j))) pick.push(i); }
  const att = cl.filter(c => c.state === 'attack' && c.facing === 's');
  if (att.length) { const d = att[0].durations ?? []; const fr = d.length ? d.indexOf(Math.max(...d)) : 0; pick.push(cl.findIndex(c => c.state === 'attack' && c.facing === 's' && c.frame === fr)); }
  const tile = floorTile(art, opt.floor, cwd);
  const strips = arms.map(a => { const s = readPng(ensureRender(a.dir, a.version)), n = cellList(fullBrief(a.dir)).length; return { ...a, strip: s, cw: s.w / n }; });

  // the arms, under random letters
  const letters = shuffle('ABCDEFGHJKMNPQRSTUVWXYZ'.split('')).slice(0, arms.length);
  const order = shuffle(strips.map((s, i) => i));
  const key = { asset: id, seed, made: new Date().toISOString(), arms: {}, order: [], cells: pick.map(i => cl[i]), pairs: [] };
  const cellsOf = s => pick.map(i => onFloor(cellImage(s.strip, i, s.cw), tile));
  const cw = strips[0].cw, n = pick.length;
  const k3 = fitK(k => 40 + n * cw * (1 + k) + (2 * n + 1) * 6, [3, 2, 1]);
  const blocks = [];
  const tt = `${id}  ARMS  1X AND ${k3}X`, title = blank(textWidth(tt), 10, BG); text(title, tt, 0, 0, 2, INK); blocks.push(title);
  for (const i of order) {
    const L = letters[order.indexOf(i)], s = strips[i], cells = cellsOf(s);
    key.arms[L] = { name: s.name, dir: path.relative(art, s.dir), version: s.version }; key.order.push(L);
    const r1 = row(cells, 1), r3 = row(cells, k3);
    const both = blank(r1.w + 16 + r3.w, Math.max(r1.h, r3.h), BG); blit(both, r1, 0, both.h - r1.h); blit(both, r3, r1.w + 16, 0);
    blocks.push(labelled(L, both));
  }
  // the same-kind anchor row
  const anchors = (brief.kind === 'character' || brief.kind === 'creature' ? ['character.png', 'classes.png'] : [`${brief.kind}.png`]).map(f => path.join(art, 'anchors', f)).filter(f => fs.existsSync(f)).map(readPng);
  if (anchors.length) { const r = row(anchors.map(a => onFloorStrip(a, tile)), fitK(k => anchors.reduce((a, im) => a + im.w * k + 6, 0) + 60, [2, 1])); blocks.push(labelled('ANCHORS', r, 2)); }

  // per-layer pairs and one catch pair (--layers), or the catch pair alone (--catch <arm>, no --layers)
  if (opt.layers || opt.catch) {
    const armNamed = (name, flag) => { const s = strips.find(x => x.name === name); if (!s) throw new Error(`no arm named ${name} for ${flag}`); return s; };
    const la = opt.layers ? armNamed(opt.layersArm ?? 'B', '--layers') : armNamed(opt.catch, '--catch');
    const ca = opt.catch ? armNamed(opt.catch, '--catch') : la;
    const layers = opt.layers ? (await import(pathToFileURL(path.join(la.dir, `${la.version}.js`)).href)).LAYERS ?? [] : [];
    const pc = [pick[0], pick[1] ?? pick[0], pick[pick.length - 1]].filter((v, i, a) => a.indexOf(v) === i);
    const fullCells = pc.map(i => onFloor(cellImage(la.strip, i, la.cw), tile));
    const catchCells = ca === la ? fullCells : pc.map(i => onFloor(cellImage(ca.strip, i, ca.cw), tile));
    const kp = fitK(k => 2 * pc.length * Math.max(la.cw, ca.cw) * k + 2 * pc.length * 6 + 80, [3, 2, 1]);
    const items = [];
    for (const l of layers) {
      const od = offScratch(la.dir, la.version, l.id), off = readPng(ensureRender(od, 'base.v1'));
      const offCells = pc.map(i => onFloor(cellImage(off, i, la.cw), tile));
      const same = offCells.every((c, j) => pixelDiff(c, fullCells[j]).colour === 0);
      if (same) console.log(`note: layer ${l.id} changes nothing in the shown cells`);
      items.push({ layer: l.id, op: l.op, offCells, same });
    }
    items.push({ catch: true });
    const order2 = shuffle(items);
    const pblocks = [];
    order2.forEach((it, j) => {
      const P = `P${j + 1}`, fullLeft = rnd() < 0.5;
      const left = it.catch ? catchCells : fullLeft ? fullCells : it.offCells, right = it.catch ? catchCells : fullLeft ? it.offCells : fullCells;
      key.pairs.push(it.catch ? { pair: P, catch: true, arm: ca.name } : { pair: P, layer: it.layer, op: it.op, full: fullLeft ? 'left' : 'right', identical: it.same });
      const rl = row(left, kp), rr = row(right, kp), both = blank(rl.w + 30 + rr.w, rl.h, BG);
      blit(both, rl, 0, 0); blit(both, rr, rl.w + 30, 0);
      for (let y = 0; y < both.h; y++) both.data.set([90, 90, 90, 255], (y * both.w + rl.w + 14) * 4);
      pblocks.push(labelled(P, both));
    });
    const pt = `${id}  PAIRS  LEFT OR RIGHT  ${kp}X`, t2 = blank(textWidth(pt), 10, BG); text(t2, pt, 0, 0, 2, INK);
    blocks.push(t2, ...pblocks);
  }

  const outDir = opt.out ?? path.join(art, 'sheets', 'ab', id);
  fs.mkdirSync(outDir, { recursive: true });
  const files = pages(blocks).map((im, i) => { const f = path.join(outDir, `${id}-${i + 1}.png`); writePng(f, im); return { f, w: im.w, h: im.h }; });
  const keys = opt.keys ?? path.join(cwd, 'results', 'keys', `${id}.json`);
  fs.mkdirSync(path.dirname(keys), { recursive: true });
  key.sheets = files.map(f => path.basename(f.f));
  fs.writeFileSync(keys, JSON.stringify(key, null, 1));
  return { files, keys };
}
function onFloorStrip(img) { const im = blank(img.w, img.h, PANEL); blit(im, img, 0, 0); return im; }

if (isMain(import.meta.url)) {
  const a = process.argv.slice(2), opt = {}; let asset = null;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--layers') opt.layers = true;
    else if (a[i].startsWith('--')) { const k = a[i].slice(2).replace(/-(.)/g, (_, c) => c.toUpperCase()); opt[k] = a[++i]; }
    else asset = a[i];
  }
  if (!asset || !opt.arms) { console.error('usage: ab-sheet.mjs <asset> --arms base=base.v5,A=base.v8,B=<dir|id>[:version] [--layers] [--layers-arm B] [--catch arm] [--keys file] [--out dir] [--seed n] [--floor dir:version]'); process.exit(2); }
  abSheet(asset, opt).then(r => { for (const f of r.files) console.log(`${f.f} ${f.w}x${f.h}`); console.log(`key: ${r.keys}`); }, e => { console.error(e.stack ?? e); process.exit(2); });
}
