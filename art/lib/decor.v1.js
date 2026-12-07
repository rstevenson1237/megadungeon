// decor.v1 — the decor kit: decorates an approved shape version without editing it (decor kit experiment, December
// 2026; design: art-review/decor-experiment/design.md sections A to C; maker API: kit-api.md). FROZEN: a change goes
// into decor.v2.js, like person.v1 and beast.v1.
//
// Use (a decorated version is one short file):
//   import * as shape from './base.v7.js';
//   import { decorate } from '../../../lib/decor.v1.js';
//   export const LAYERS = [{ id: 'eyes', op: 'eyes', kind: 'glow' }, ...];
//   export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'b1', notes: '...' } });
//
// How it works, per cell:
//   1. `render` wraps ctx.lib so the shape module's `t2.scene`, `proc` and `scene.render` pass through the kit
//      (bosses call s.render(); person.v1 and beast.v1 call ctx.lib.proc(s)...render() and flip e and n afterwards,
//      so the decoration is drawn on the unflipped drawing and flips with it).
//   2. Spec edits (`reshade`) change only `shade` / `axis` / `round` / `gain` on a clone of the captured specs.
//   3. Engine procedural layers (`rim` = rimLight, `proc` = any layer) run in the engine's own procedural pass.
//   4. Part masks: the edited scene is rasterised again (no outline, no underlay, no ink) and each visible pixel is
//      given to its leaf part and to every named group around it. Anchors come from these masks and from the
//      asset's own `anchors(ctx)`, never from raw rig poses.
//   5. Pixel layers recolour, in list order, pixels that are opaque, not the outline colour (outline, ink and
//      underlay pixels are all drawn in it) and on a part. Colours only through ramp tokens of ctx.dir.pal, limited
//      to the kind's ramps. Seeded randomness only (hash of pixel and layer id), never Math.random.
// The opaque mask cannot change: no layer adds or clears a pixel (tools/art-decor/lock.mjs checks it).
//
// DECOR_STATS=1 prints each layer's changed pixels at exit (engine layers measured by extra renders). Without it, the
// kit still warns at exit about part names that matched nothing, pixel layers that changed no pixel and innerLine
// seams that gave 0 px.

export const KIND_RAMPS = {
  character: ['skin', 'hair', 'cloth', 'leather', 'metal', 'accent'],
  creature: ['skin', 'hair', 'cloth', 'leather', 'grass', 'accent', 'metal', 'stone', 'glow', 'gold'],
};

const PIXEL_OPS = ['formShadow', 'specular', 'glowBleed', 'innerLine', 'eyes', 'mouth', 'trim', 'belt', 'strap', 'scales', 'plates', 'tone'];
const ENGINE_OPS = ['rim', 'proc'];
const OPS = new Set(['reshade', ...ENGINE_OPS, ...PIXEL_OPS]);
const MODES = {
  flat: { shade: 'flat' }, cyl: { shade: 'cyl', axis: undefined }, 'cyl-x': { shade: 'cyl', axis: 'x' }, 'cyl-y': { shade: 'cyl', axis: 'y' },
  sphere: { shade: 'sphere' }, normal: { shade: 'normal' }, linear: { shade: 'linear' }, bevel: { shade: 'bevel' },
};
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const STATS = typeof process !== 'undefined' && !!process.env?.DECOR_STATS && process.env.DECOR_STATS !== '0';

const list = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lc = c => String(c).toLowerCase();

// ------------------------------------------------------------------ seeded hash (never Math.random)

function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
function rand(seed, x, y) {
  let h = (seed ^ Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 16), 2246822519);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

// ------------------------------------------------------------------ spec tree and part masks

/** Call fn(leaf, names) for every leaf node; names are the named nodes from the outermost group down to the leaf. */
export function walkLeaves(specs, fn, path = []) {
  for (const n of specs ?? []) {
    if (!n || typeof n !== 'object') continue;
    const names = n.name != null && n.name !== '' ? [...path, String(n.name)] : path;
    if (n.type === 'group') walkLeaves(n.children ?? [], fn, names);
    else fn(n, names);
  }
}

function rampLen(dir, m) {
  if (Array.isArray(m)) return m.length;
  if (typeof m === 'string') return (dir.pal?.[m] ?? dir.pal?.[dir.palette?.materials?.[m]])?.length ?? 3;
  return 3;
}

/**
 * Visible pixels of every named part of scene `s`: a Map from name (leaf name or group name) to a 0/1 Uint8Array of
 * s.w x s.h, plus '*' for every part pixel. Underlay, ink and outline are left out. Uses the engine's raster when the
 * scene has one (exact: the same compile and vote as the real render), else re-renders the specs one colour per leaf
 * with no outline through `factory`.
 */
export function partMasks(ctx, factory, s) {
  const W = s.w, H = s.h, out = new Map(), all = new Uint8Array(W * H);
  out.set('*', all);
  const mark = (i, names) => { all[i] = 1; for (const k of names) { let m = out.get(k); if (!m) out.set(k, (m = new Uint8Array(W * H))); m[i] = 1; } };
  const chains = new Map();
  walkLeaves(s.specs, (n, names) => { if (!chains.has(n)) chains.set(n, names); });
  if (typeof s.raster === 'function' && s.env && typeof s.constructor === 'function') {
    const sib = new s.constructor(W, H, s.env, { ...(s.opts ?? {}), stage: undefined });
    sib.specs = s.specs;
    const r = sib.raster();
    for (let i = 0; i < r.id.length; i++) {
      const id = r.id[i]; if (id < 0) continue;
      const it = r.items[id]; if (it.underlay) continue;
      const names = chains.get(it.spec); if (names) mark(i, names);
    }
  } else {
    const leaves = [];
    const colourOf = i => '#' + (i + 1).toString(16).padStart(6, '0');
    const clone = (nodes, inh) => (nodes ?? []).map(n => {
      if (!n || typeof n !== 'object') return n;
      if (n.type === 'group') { const c = { ...n, children: clone(n.children, n.mat ?? inh) }; delete c.underlay; return c; }
      const idx = leaves.length; leaves.push(n);
      const c = { ...n }, col = colourOf(idx);
      for (const k of ['underlay', 'ink', 'pattern', 'cast', 'ao', 'color']) delete c[k];
      c.mat = Array(rampLen(ctx.dir, n.mat ?? inh)).fill(col);
      return c;
    });
    const ms = factory(W, H, { ...(s.opts ?? {}), outline: false, shadow: undefined, groundShadow: undefined, stage: undefined });
    for (const n of clone(s.specs)) ms.add(n);
    const g = ms.render();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = g.get(x, y); if (!c || c[0] !== '#') continue;
      const idx = parseInt(c.slice(1), 16) - 1, n = leaves[idx];
      if (n) mark(y * W + x, chains.get(n) ?? []);
    }
  }
  for (const names of chains.values()) for (const k of names) if (!out.has(k)) out.set(k, new Uint8Array(W * H));
  return out;
}

/** A clone of the spec tree with the reshade layers applied (innermost listed name wins) and synthetic names on the
 *  unnamed leaves inside `nameGroups` (so the engine's part matcher can reach them). */
function editSpecs(specs, reshades, nameGroups) {
  let seq = 0;
  const walk = (nodes, path) => (nodes ?? []).map(n => {
    if (!n || typeof n !== 'object') return n;
    const names = n.name != null && n.name !== '' ? [...path, String(n.name)] : path;
    if (n.type === 'group') return { ...n, children: walk(n.children, names) };
    const c = { ...n };
    if (c.color == null) for (const L of reshades) {
      const map = L.parts ?? {};
      for (let i = names.length - 1; i >= 0; i--) {
        if (!(names[i] in map)) continue;
        const mode = map[names[i]], m = typeof mode === 'string' ? MODES[mode] : mode;
        if (!m || typeof m !== 'object') throw new Error(`decor.v1: layer '${L.id}': unknown reshade mode ${JSON.stringify(mode)} (have ${Object.keys(MODES).join(', ')} or { shade, axis, round, gain })`);
        for (const k of ['shade', 'axis', 'round', 'gain']) if (k in m) { if (m[k] === undefined) delete c[k]; else c[k] = m[k]; }
        break;
      }
    }
    if ((c.name == null || c.name === '') && nameGroups.size && path.some(p => nameGroups.has(p))) c.name = `${path[path.length - 1]}~decor${seq++}`;
    return c;
  });
  return walk(specs, []);
}

/** The leaf names the engine matcher needs for a kit part name (a leaf name, or every leaf inside a group). */
function leafNames(specs, names) {
  const want = new Set(list(names)), out = new Set();
  walkLeaves(specs, (n, chain) => { if (n.name != null && n.name !== '' && chain.some(k => want.has(k))) out.add(String(n.name)); });
  return [...out];
}

// ------------------------------------------------------------------ facings, ramps

function facingOk(when, facing) {
  if (when == null || when === 'all') return true;
  if (when === 'front') return facing === 's' || facing === 'e';
  if (when === 'back') return facing === 'w' || facing === 'n';
  return list(when).includes(facing);
}
const layerWhen = L => L.when ?? (L.op === 'eyes' || L.op === 'mouth' ? 'front' : 'all');

function kindRamps(dir, kind) {
  const all = Object.keys(dir.pal ?? {});
  return KIND_RAMPS[kind] ? KIND_RAMPS[kind].filter(r => all.includes(r)) : all;
}

const lookCache = new WeakMap();
function lookup(dir, kind) {
  let byKind = lookCache.get(dir.pal);
  if (!byKind) lookCache.set(dir.pal, (byKind = new Map()));
  let m = byKind.get(kind ?? '');
  if (m) return m;
  m = new Map();
  const order = [...kindRamps(dir, kind), ...Object.keys(dir.pal)];
  for (const r of order) (dir.pal[r] ?? []).forEach((c, i) => { const k = lc(c); if (!m.has(k)) m.set(k, { ramp: r, step: i }); });
  byKind.set(kind ?? '', m);
  return m;
}

/** Throws on a ramp outside the kind palette; eyes may name glow on a character (it becomes accent). */
function checkRamps(L, dir, kind) {
  const allowed = kindRamps(dir, kind);
  const fields = ['mat', 'buckleMat', 'fangMat', 'ramp'];
  for (const f of fields) {
    const m = L[f]; if (m == null) continue;
    if (L.op === 'eyes' && f === 'mat' && m === 'glow' && !allowed.includes('glow')) continue;
    if (typeof m !== 'string' || !allowed.includes(m)) throw new Error(`decor.v1: layer '${L.id}': ${f} ${JSON.stringify(m)} is not a ramp of the ${kind ?? 'asset'} palette (${allowed.join(', ')})`);
  }
}

// ------------------------------------------------------------------ the cell: masks, pixels, bands

function makeCell(env) {
  const { g, masks, dir, kind, inst } = env, W = g.w, H = g.h, outline = lc(dir.outline), look = lookup(dir, kind);
  const all = masks.get('*') ?? new Uint8Array(W * H), [lx0, ly0] = dir.camera?.light ?? [-1, -1, 1];
  const C = { W, H, g, dir, kind, outline, lx: Math.sign(lx0), ly: Math.sign(ly0), all, env };
  C.at = (m, x, y) => x >= 0 && y >= 0 && x < W && y < H && !!m[y * W + x];
  C.colour = i => { const c = g.get(i % W, (i / W) | 0); return c ? lc(c) : null; };
  C.info = i => { const c = C.colour(i); return c ? look.get(c) ?? null : null; };
  C.paintable = i => { if (!all[i]) return false; const c = C.colour(i); return !!c && c !== outline && look.has(c); };
  C.isDark = i => { const c = C.colour(i); if (!c || c === outline) return true; const f = look.get(c); return !!f && f.step === dir.pal[f.ramp].length - 1; };
  C.mask = names => {
    const out = new Uint8Array(W * H);
    for (const n of list(names)) {
      inst.ref(n, env.layer);
      const m = masks.get(n); if (!m) continue;
      for (let i = 0; i < m.length; i++) if (m[i]) out[i] = 1;
    }
    return out;
  };
  C.eff = names => { const m = C.mask(names); for (let i = 0; i < m.length; i++) if (m[i] && !C.paintable(i)) m[i] = 0; return m; };
  C.box = m => { let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let i = 0; i < m.length; i++) if (m[i]) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? null : { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 }; };
  C.ramp = (mat, L) => {
    if (mat == null) return null;
    if (mat === 'glow' && !kindRamps(dir, kind).includes('glow')) return 'accent';
    if (!dir.pal[mat]) throw new Error(`decor.v1: layer '${L?.id}': unknown ramp ${JSON.stringify(mat)}`);
    return mat;
  };
  /** the colour a band gives at pixel i: on ramp `mat`, or on the pixel's own ramp when mat is not given */
  C.target = (i, mat, band) => {
    const info = C.info(i), ramp = mat ?? info?.ramp;
    if (!ramp) return null;
    const R = dir.pal[ramp], n = R.length;
    let step;
    if (band === 'ink') { if (info && info.ramp === ramp && info.step === n - 1) return outline; step = n - 1; }
    else if (band === 'keep' || band == null) { if (!info) return null; step = info.step; }
    else if (band === 'light') step = 0;
    else if (band === 'mid') step = (n - 1) >> 1;
    else if (band === 'dark') step = n - 1;
    else if (typeof band === 'object' && band && 'shift' in band) { if (!info) return null; step = info.step + (band.shift | 0); }
    else if (typeof band === 'number') step = band | 0;
    else throw new Error(`decor.v1: unknown band ${JSON.stringify(band)}`);
    return lc(R[clamp(step, 0, n - 1)]);
  };
  C.set = (i, colour, st) => {
    if (colour == null || !C.paintable(i)) return false;
    if (C.colour(i) === colour) return false;
    g.set(i % W, (i / W) | 0, colour);
    st.n++;
    return true;
  };
  C.paint = (i, mat, band, st) => C.paintable(i) && C.set(i, C.target(i, mat, band), st);
  C.shift = (i, d, st) => { const f = C.info(i); if (!f || !C.paintable(i)) return false; return C.set(i, lc(dir.pal[f.ramp][clamp(f.step + d, 0, dir.pal[f.ramp].length - 1)]), st); };
  /** nearest pixel of mask m (and paintable) within r px of (x, y), nearest first, then top-left */
  C.snap = (m, x, y, r = 2) => {
    x = Math.round(x); y = Math.round(y);
    let best = null, bd = Infinity;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const d = dx * dx + dy * dy; if (d > r * r || d >= bd) continue;
      const X = x + dx, Y = y + dy; if (!C.at(m, X, Y)) continue;
      const i = Y * W + X; if (!C.paintable(i)) continue;
      best = i; bd = d;
    }
    return best;
  };
  return C;
}

// ------------------------------------------------------------------ pixel primitives

const anchorPt = a => (Array.isArray(a) ? [a[0], a[1]] : a && typeof a === 'object' && 'x' in a ? [a.x, a.y] : null);

function eyePoints(C, L) {
  const part = L.part ?? 'head', m = C.eff(part), anchors = C.env.anchors ?? {}, dx = L.dx ?? 0, dy = L.dy ?? 0;
  const want = L.kind === 'pair' ? 2 : clamp(L.count ?? 2, 1, 2), pts = [];
  for (const a of [L.anchor ?? 'eye', L.anchor2 ?? 'eye2'].slice(0, want)) {
    const p = anchorPt(anchors[a]); if (!p) continue;
    const i = C.snap(m, p[0] + dx, p[1] + dy); if (i != null && !pts.includes(i)) pts.push(i);
  }
  const box = C.box(m);
  if (!pts.length && box) {
    const y = box.y0 + Math.round((L.row ?? 0.45) * (box.h - 1)) + dy, cx = Math.round((box.x0 + box.x1) / 2) + dx;
    for (const x of want === 2 ? [cx - 1, cx + 1] : [cx]) { const i = C.snap(m, x, y); if (i != null && !pts.includes(i)) pts.push(i); }
  }
  if (L.kind === 'pair' && pts.length === 1 && box) {
    const x = pts[0] % C.W, y = (pts[0] / C.W) | 0, toward = x <= (box.x0 + box.x1) / 2 ? 1 : -1;
    for (const s of [toward, -toward]) { const X = x + 2 * s; if (C.at(m, X, y) && C.paintable(y * C.W + X)) { pts.push(y * C.W + X); break; } }
  }
  return { pts, m, box };
}

const PIXEL = {
  formShadow(C, L, st) {
    const m = C.eff(L.parts ?? L.part), depth = L.depth ?? 1, shift = L.shift ?? 1, sx = -C.lx, sy = -C.ly, hits = [];
    for (let i = 0; i < m.length; i++) {
      if (!m[i]) continue;
      const x = i % C.W, y = (i / C.W) | 0;
      for (let k = 1; k <= depth; k++) if ((sx && !C.at(m, x + sx * k, y)) || (sy && !C.at(m, x, y + sy * k))) { hits.push(i); break; }
    }
    for (const i of hits) C.shift(i, shift, st);
  },
  specular(C, L, st) {
    for (const name of list(L.parts ?? L.part)) {
      const m = C.eff(name), mat = C.ramp(L.mat, L), band = L.band ?? 0;
      let cand = [];
      for (let i = 0; i < m.length; i++) if (m[i] && N4.every(([dx, dy]) => C.at(m, (i % C.W) + dx, ((i / C.W) | 0) + dy))) cand.push(i);
      if (!cand.length) for (let i = 0; i < m.length; i++) if (m[i]) cand.push(i);
      cand = cand.filter(i => (mat ? true : (C.info(i)?.step ?? 0) > 0) && C.target(i, mat, band) !== C.colour(i));
      if (!cand.length) continue;
      const score = i => C.lx * (i % C.W) + C.ly * ((i / C.W) | 0);
      const key = i => -(C.info(i)?.step ?? 0) * 1000 + score(i);
      const best = cand.reduce((a, b) => (key(b) > key(a) ? b : a));
      C.paint(best, mat, band, st);
      if ((L.n ?? 1) >= 2) {
        const x = best % C.W, y = (best / C.W) | 0;
        const nb = cand.filter(i => i !== best && Math.abs((i % C.W) - x) + Math.abs(((i / C.W) | 0) - y) === 1);
        const pool = nb.length ? nb : cand.filter(i => i !== best && Math.max(Math.abs((i % C.W) - x), Math.abs(((i / C.W) | 0) - y)) === 1);
        if (pool.length) C.paint(pool.reduce((a, b) => (key(b) > key(a) ? b : a)), mat, band, st);
      }
    }
  },
  glowBleed(C, L, st) {
    const src = C.mask(L.src), into = L.into ? C.eff(L.into) : C.eff('*'), r = L.r ?? 2, mat = C.ramp(L.mat, L), hits = [];
    for (let i = 0; i < into.length; i++) {
      if (!into[i] || src[i]) continue;
      const x = i % C.W, y = (i / C.W) | 0;
      let near = false;
      for (let dy = -r; dy <= r && !near; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r && C.at(src, x + dx, y + dy)) { near = true; break; }
      if (near) hits.push(i);
    }
    for (const i of hits) (mat || L.band != null) ? C.paint(i, mat, L.band ?? 'keep', st) : C.shift(i, -(L.shift ?? 1), st);
  },
  innerLine(C, L, st) {
    const pairs = Array.isArray(L.between?.[0]) ? L.between : [L.between];
    const mat = C.ramp(L.mat, L), band = L.band ?? 'ink';
    for (const pr of pairs) {
      if (!pr || pr.length < 2) throw new Error(`decor.v1: layer '${L.id}': between takes [[a, b], ...]`);
      const A = C.mask(pr[0]), B = C.mask(pr[1]), key = `${pr[0]}/${pr[1]}`, hits = [];
      for (let i = 0; i < A.length; i++) {
        if (!A[i] || B[i] || !C.paintable(i)) continue;
        const x = i % C.W, y = (i / C.W) | 0;
        if (N4.some(([dx, dy]) => { const X = x + dx, Y = y + dy; return C.at(B, X, Y) && !C.at(A, X, Y) && !C.isDark(Y * C.W + X); })) hits.push(i);
      }
      const before = st.n;
      for (const i of hits) C.paint(i, mat, band, st);
      C.env.inst.pair(L.id, key, st.n - before);
    }
  },
  eyes(C, L, st) {
    const { pts, m } = eyePoints(C, L), kind = L.kind ?? 'dot';
    for (const i of pts) {
      const x = i % C.W, y = (i / C.W) | 0;
      if (kind === 'glow') {
        const mat = C.ramp(L.mat ?? 'glow', L);
        C.paint(i, mat, L.band ?? 1, st);
        if (L.core) { const j = (y - 1) * C.W + x; if (C.at(m, x, y - 1)) C.paint(j, mat, 0, st); }
      } else {
        const mat = C.ramp(L.mat, L), band = L.band ?? 'ink';
        C.paint(i, mat, band, st);
        if (kind === 'slit') { const X = x + (L.dir ?? -1); if (C.at(m, X, y)) C.paint(y * C.W + X, mat, band, st); }
      }
    }
  },
  mouth(C, L, st) {
    const part = L.part ?? 'head', m = C.eff(part), box = C.box(m); if (!box) return;
    const dir = L.dir ?? 1, kind = L.kind ?? 'line', a = anchorPt((C.env.anchors ?? {}).mouth);
    let mx, my, i0 = a ? C.snap(m, a[0] + (L.dx ?? 0), a[1] + (L.dy ?? 0)) : null;
    if (i0 != null) { mx = i0 % C.W; my = (i0 / C.W) | 0; }
    else {
      const { pts } = eyePoints(C, { op: 'eyes', part });
      if (pts.length) { mx = Math.round(pts.reduce((s, i) => s + (i % C.W), 0) / pts.length); my = Math.max(...pts.map(i => (i / C.W) | 0)) + 2; }
      else { mx = Math.round((box.x0 + box.x1) / 2); my = box.y0 + Math.round(0.65 * (box.h - 1)); }
      mx += L.dx ?? 0; my += L.dy ?? 0;
    }
    const w = kind === 'jaw' ? (L.w ?? Math.max(2, Math.round(0.6 * box.w))) : (L.w ?? 2);
    const xs = kind === 'jaw' ? Array.from({ length: w }, (_, k) => mx + dir * k) : Array.from({ length: w }, (_, k) => mx + dir * (k - ((w - 1) >> 1)));
    const mat = C.ramp(L.mat, L);
    for (const x of xs) if (C.at(m, x, my)) C.paint(my * C.W + x, mat, L.band ?? 'ink', st);
    if (kind === 'fangs') {
      const fm = C.ramp(L.fangMat ?? 'hair', L);
      for (const x of [Math.min(...xs), Math.max(...xs)]) if (C.at(m, x, my + 1)) C.paint((my + 1) * C.W + x, fm, L.fangBand ?? 0, st);
    }
  },
  trim(C, L, st) {
    const m = C.eff(L.parts ?? L.part), box = C.box(m); if (!box) return;
    const edge = L.edge ?? 'bottom', w = Math.max(1, L.w ?? 1), mat = C.ramp(L.mat ?? 'accent', L), band = L.band ?? 'keep', hits = [];
    const at = (x, y) => C.at(m, x, y);
    if (edge === 'bottom' || edge === 'top') {
      for (let x = box.x0; x <= box.x1; x++) {
        let e = -1;
        if (edge === 'bottom') { for (let y = box.y1; y >= box.y0; y--) if (at(x, y)) { e = y; break; } }
        else for (let y = box.y0; y <= box.y1; y++) if (at(x, y)) { e = y; break; }
        if (e < 0) continue;
        for (let k = 0; k < w; k++) { const y = edge === 'bottom' ? e - k : e + k; if (at(x, y)) hits.push(y * C.W + x); }
      }
    } else if (edge === 'left' || edge === 'right') {
      for (let y = box.y0; y <= box.y1; y++) {
        let e = -1;
        if (edge === 'right') { for (let x = box.x1; x >= box.x0; x--) if (at(x, y)) { e = x; break; } }
        else for (let x = box.x0; x <= box.x1; x++) if (at(x, y)) { e = x; break; }
        if (e < 0) continue;
        for (let k = 0; k < w; k++) { const x = edge === 'right' ? e - k : e + k; if (at(x, y)) hits.push(y * C.W + x); }
      }
    } else if (edge === 'cuff') {
      for (let y = box.y1 - w + 1; y <= box.y1; y++) for (let x = box.x0; x <= box.x1; x++) if (at(x, y)) hits.push(y * C.W + x);
    } else throw new Error(`decor.v1: layer '${L.id}': trim edge must be bottom, top, left, right or cuff`);
    for (const i of hits) C.paint(i, mat, band, st);
  },
  belt(C, L, st) {
    const m = C.eff(L.parts ?? L.part), box = C.box(m); if (!box) return;
    const y0 = L.row ?? box.y0 + Math.round((L.y ?? 0.5) * (box.h - 1)), h = Math.max(1, L.h ?? 1);
    const mat = C.ramp(L.mat ?? 'leather', L), band = L.band ?? 1;
    let x0 = Infinity, x1 = -Infinity, n0 = 0;
    for (let y = y0; y < y0 + h; y++) for (let x = box.x0; x <= box.x1; x++) if (C.at(m, x, y)) { C.paint(y * C.W + x, mat, band, st); if (y === y0) n0++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    if (L.buckle === false || x1 < x0 || !facingOk(L.buckleWhen ?? 'front', C.env.facing)) return;
    const bw = Math.max(1, L.buckleW ?? (n0 >= 8 ? 2 : 1)), bx = Math.round((x0 + x1) / 2 - (bw - 1) / 2) + (L.buckleDx ?? 0), bm = C.ramp(L.buckleMat ?? 'metal', L);
    for (let y = y0; y < y0 + h; y++) for (let x = bx; x < bx + bw; x++) if (C.at(m, x, y)) C.paint(y * C.W + x, bm, L.buckleBand ?? 0, st);
  },
  strap(C, L, st) {
    const m = C.eff(L.parts ?? L.part), box = C.box(m); if (!box) return;
    const pt = v => {
      const f = { tl: [0, 0], tr: [1, 0], bl: [0, 1], br: [1, 1] }[v] ?? (Array.isArray(v) ? v : null);
      if (!f) throw new Error(`decor.v1: layer '${L.id}': strap from/to take tl, tr, bl, br or [fx, fy]`);
      return [Math.round(box.x0 + f[0] * (box.w - 1)), Math.round(box.y0 + f[1] * (box.h - 1))];
    };
    const [ax, ay] = pt(L.from ?? 'tl'), [bx, by] = pt(L.to ?? 'br'), w = Math.max(1, L.w ?? 1), mat = C.ramp(L.mat ?? 'leather', L);
    const dx = Math.abs(bx - ax), dy = Math.abs(by - ay), sx = ax < bx ? 1 : -1, sy = ay < by ? 1 : -1, wide = dx >= dy;
    let x = ax, y = ay, err = dx - dy, k = 0;
    for (;;) {
      const band = L.chain ? (k % 2 ? L.band2 ?? 2 : L.band ?? 1) : L.band ?? 1;
      for (let j = 0; j < w; j++) { const X = wide ? x : x + j, Y = wide ? y + j : y; if (C.at(m, X, Y)) C.paint(Y * C.W + X, mat, band, st); }
      if (x === bx && y === by) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
      k++;
    }
  },
  scales(C, L, st) {
    const step = Math.max(2, L.step ?? 2), margin = Math.max(0, L.margin ?? 1), density = L.density ?? 1, seed = hashStr(String(L.id));
    const px = Math.floor(rand(seed, 1, 0) * step), py = Math.floor(rand(seed, 0, 1) * step), half = step >> 1, marks = new Set();
    for (const name of list(L.parts ?? L.part)) {
      const m = C.eff(name), box = C.box(m); if (!box) continue;
      for (let y = box.y0; y <= box.y1; y++) {
        const ry = y - box.y0 - py; if (((ry % step) + step) % step) continue;
        const row = Math.floor(ry / step), off = ((row % 2) + 2) % 2 ? half : 0;
        for (let x = box.x0; x <= box.x1; x++) {
          const rx = x - box.x0 - px - off; if (((rx % step) + step) % step) continue;
          if (!C.at(m, x, y)) continue;
          let clear = true;
          for (let dy = -margin; dy <= margin && clear; dy++) for (let dx = -margin; dx <= margin; dx++) if (!C.at(m, x + dx, y + dy)) { clear = false; break; }
          if (!clear) continue;
          if (density < 1 && rand(seed, x - box.x0 + 7919, y - box.y0 + 104729) >= density) continue;
          marks.add(y * C.W + x);
        }
      }
    }
    const mat = C.ramp(L.mat, L);
    for (const i of marks) (mat || L.band != null) ? C.paint(i, mat, L.band ?? 'keep', st) : C.shift(i, L.shift ?? 1, st);
  },
  plates(C, L, st) {
    const m = C.eff(L.parts ?? L.part), box = C.box(m); if (!box) return;
    const axis = L.axis ?? (box.w >= box.h ? 'x' : 'y'), n = Math.max(2, L.n ?? 3), len = axis === 'x' ? box.w : box.h, start = axis === 'x' ? box.x0 : box.y0;
    const seams = [];
    for (let k = 1; k < n; k++) seams.push(start + Math.round((k * len) / n));
    const lit = axis === 'x' ? C.lx : C.ly, ridge = new Set();
    if (L.ridge !== false) {
      const ends = [start - 1, ...seams, start + len];
      for (let k = 0; k + 1 < ends.length; k++) { const a = ends[k] + 1, b = ends[k + 1] - 1; if (b >= a) ridge.add(lit > 0 ? b : a); }
    }
    const coord = i => (axis === 'x' ? i % C.W : (i / C.W) | 0), seamSet = new Set(seams), mat = C.ramp(L.mat, L), hitsS = [], hitsR = [];
    for (let i = 0; i < m.length; i++) {
      if (!m[i]) continue;
      const c = coord(i);
      if (seamSet.has(c)) hitsS.push(i);
      else if (ridge.has(c)) hitsR.push(i);
    }
    for (const i of hitsR) C.shift(i, -1, st);
    for (const i of hitsS) C.paint(i, mat, L.seamBand ?? 'ink', st);
  },
  tone(C, L, st) {
    const m = C.eff(L.parts ?? L.part), ramp = C.ramp(L.ramp, L), shift = L.shift ?? 0;
    for (let i = 0; i < m.length; i++) if (m[i]) C.paint(i, ramp, { shift }, st);
  },
};

// ------------------------------------------------------------------ exit report

const INSTANCES = [];
let hooked = false;
function hookExit() {
  if (hooked || typeof process === 'undefined' || !process.on) return;
  hooked = true;
  process.on('exit', () => {
    const out = [];
    for (const inst of INSTANCES) {
      if (!inst.cells) continue;
      const tag = `decor.v1 ${inst.label ?? '?'}`;
      if (STATS) for (const L of inst.layers) { const s = inst.stats.get(L.id); if (s.cells) out.push(`${tag}: layer ${L.id} (${L.op}) ${s.measured ? `${s.n} px changed in ${s.cells} cells` : 'not measured'}`); }
      for (const [name, ids] of inst.refs) if (!inst.seen.has(name)) out.push(`${tag}: warning: part '${name}' (layer ${[...ids].join(', ')}) matched nothing in any cell`);
      for (const L of inst.layers) { const s = inst.stats.get(L.id); if (s.cells && s.measured && s.n === 0) out.push(`${tag}: warning: layer ${L.id} (${L.op}) changed no pixel`); }
      for (const [k, n] of inst.pairs) if (n === 0) out.push(`${tag}: warning: innerLine ${k.replace('|', ' ')} gave 0 px (the draft already inks that seam, or the parts never touch)`);
    }
    if (out.length) process.stderr.write(out.join('\n') + '\n');
  });
}

// ------------------------------------------------------------------ decorate

/**
 * Decorate an approved shape module with a list of layers. Returns { render, anchors, meta, params } to re-export.
 * opts.meta is merged over the shape's meta (pass, notes).
 */
export function decorate(shape, LAYERS = [], opts = {}) {
  if (!shape || typeof shape.render !== 'function') throw new Error('decor.v1: decorate(shape, ...) needs the shape module (import * as shape)');
  const ids = new Set();
  for (const L of LAYERS) {
    if (!L || typeof L !== 'object') throw new Error('decor.v1: every layer is an object');
    if (L.id == null || L.id === '') throw new Error(`decor.v1: a ${L.op} layer has no id`);
    if (ids.has(L.id)) throw new Error(`decor.v1: layer id '${L.id}' is used twice`);
    ids.add(L.id);
    if (!OPS.has(L.op)) throw new Error(`decor.v1: layer '${L.id}': unknown op ${JSON.stringify(L.op)} (have ${[...OPS].join(', ')})`);
    if (L.op === 'reshade' && (!L.parts || typeof L.parts !== 'object' || Array.isArray(L.parts))) throw new Error(`decor.v1: layer '${L.id}': reshade takes parts: { name: mode }`);
    if (L.op === 'proc' && typeof L.layer !== 'string') throw new Error(`decor.v1: layer '${L.id}': proc takes layer: '<engine layer>'`);
  }
  const meta = { ...(shape.meta ?? {}), ...(opts.meta ?? {}) };
  const inst = {
    label: opts.meta?.brief ?? shape.meta?.brief ?? null, layers: LAYERS, cells: 0,
    stats: new Map(LAYERS.map(L => [L.id, { n: 0, cells: 0, measured: PIXEL_OPS.includes(L.op) || STATS }])),
    refs: new Map(), seen: new Set(), pairs: new Map(), kinds: new Set(),
    ref(name, L) { if (!L || name === '*') return; let s = this.refs.get(name); if (!s) this.refs.set(name, (s = new Set())); s.add(L.id); },
    pair(id, key, n) { const k = `${id}|${key}`; this.pairs.set(k, (this.pairs.get(k) ?? 0) + n); },
  };
  INSTANCES.push(inst);
  hookExit();

  function render(ctx) {
    const kind = ctx.brief?.kind, off = new Set(list(ctx.brief?.decorOff).map(String));
    inst.label ??= meta.brief ?? ctx.brief?.id ?? null;
    if (!inst.kinds.has(kind ?? '')) { for (const L of LAYERS) checkRamps(L, ctx.dir, kind); inst.kinds.add(kind ?? ''); }
    const active = LAYERS.filter(L => !off.has(String(L.id)) && facingOk(layerWhen(L), ctx.facing));
    inst.cells++;
    if (!active.length) return shape.render(ctx);
    for (const L of active) inst.stats.get(L.id).cells++;
    for (const L of active) if (L.op === 'rim') list(L.parts ?? L.part).forEach(n => inst.ref(n, L));
    for (const L of active) if (L.op === 'reshade') Object.keys(L.parts).forEach(n => inst.ref(n, L));
    for (const L of active) if (L.op === 'proc' && L.opts?.part != null) list(L.opts.part).forEach(n => inst.ref(n, L));

    const reshades = active.filter(L => L.op === 'reshade'), engines = active.filter(L => ENGINE_OPS.includes(L.op));
    const pixels = active.filter(L => PIXEL_OPS.includes(L.op));
    const engineNames = new Set(engines.flatMap(L => (L.op === 'rim' ? list(L.parts ?? L.part) : list(L.opts?.part))).map(String));
    let anchors = null;
    try { anchors = shape.anchors ? shape.anchors(ctx) : null; } catch { anchors = null; }
    const lib = ctx.lib, rawScene = lib.t2.scene, rawProc = lib.proc;

    const run = (s, p) => {
      const base = s.specs, prefix = [...reshades, ...engines];
      const renderWith = k => {
        const re = prefix.slice(0, k).filter(L => L.op === 'reshade'), en = prefix.slice(0, k).filter(L => L.op !== 'reshade');
        s.specs = editSpecs(base, re, engineNames);
        s.__decorBusy = true;
        try {
          if (!p && !en.length) return s.__decorOrig.call(s);
          const q = rawProc(s);
          if (p) { for (const [n, o] of p.layers ?? []) q.add(n, o); if (p.useDefaults === false && q.noDefaults) q.noDefaults(); }
          else if (q.noDefaults) q.noDefaults();
          for (const L of en) {
            if (L.op === 'rim') { const parts = leafNames(s.specs, L.parts ?? L.part); if (parts.length) q.add('rimLight', { part: parts, side: L.side ?? 'lit' }); }
            else { const o = { ...(L.opts ?? {}) }; if (o.part != null) o.part = leafNames(s.specs, o.part); if (o.part == null || o.part.length) q.add(L.layer, o); }
          }
          return q.render();
        } finally { s.__decorBusy = false; }
      };
      let g;
      if (STATS && prefix.length) {
        let prev = renderWith(0);
        for (let k = 1; k <= prefix.length; k++) {
          const cur = renderWith(k), st = inst.stats.get(prefix[k - 1].id);
          for (let y = 0; y < cur.h; y++) for (let x = 0; x < cur.w; x++) if (cur.get(x, y) !== prev.get(x, y)) st.n++;
          prev = cur;
        }
        g = prev;
      } else g = renderWith(prefix.length);
      if (!pixels.length) return g;

      const masks = partMasks(ctx, rawScene, s);
      for (const [k, v] of masks) if (!inst.seen.has(k) && v.some(b => b)) inst.seen.add(k);
      let an = anchors;
      if (an && meta.mirror === false && (ctx.facing === 'e' || ctx.facing === 'n')) {
        an = Object.fromEntries(Object.entries(an).map(([k, v]) => { const p2 = anchorPt(v); return [k, p2 ? [s.w - 1 - p2[0], p2[1]] : v]; }));
      }
      const env = { g, masks, dir: ctx.dir, kind, inst, anchors: an, facing: ctx.facing, layer: null };
      const C = makeCell(env);
      for (const L of pixels) {
        env.layer = L;
        const st = { n: 0 };
        PIXEL[L.op](C, L, st);
        inst.stats.get(L.id).n += st.n;
      }
      return g;
    };

    const wrapScene = s => {
      if (!s || typeof s.render !== 'function' || s.__decorOrig) return s;
      s.__decorOrig = s.render;
      s.render = function () { return s.__decorBusy ? s.__decorOrig.call(s) : run(s, null); };
      return s;
    };
    const lib2 = {
      ...lib,
      t2: { ...lib.t2, scene: (...a) => wrapScene(rawScene(...a)) },
      proc: src => {
        const p = rawProc(src);
        if (!src || !src.__decorOrig) return p;
        p.render = function () { return run(src, p); };
        return p;
      },
    };
    return shape.render({ ...ctx, lib: lib2 });
  }

  return { render, anchors: shape.anchors, meta, params: shape.params ?? {} };
}

// ------------------------------------------------------------------ colour checks (tools/art-decor/checks.mjs)

function rampOf(dir) { const m = new Map(); for (const [r, cs] of Object.entries(dir.pal ?? {})) for (const c of cs) if (!m.has(lc(c))) m.set(lc(c), r); return m; }

/** At most `max` clusters of accent and glow pixels (not the recolour ramp); pixels within `gap` px are one cluster. */
export function accentBudget(g, dir, o = {}) {
  const max = o.max ?? 1, gap = o.gap ?? 3, rec = o.recolour ?? null, of = rampOf(dir), pts = [];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const c = g.get(x, y); if (!c) continue;
    const r = of.get(lc(c)); if ((r === 'accent' || r === 'glow') && r !== rec) pts.push([x, y]);
  }
  const parent = pts.map((_, i) => i), find = i => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    if (Math.max(Math.abs(pts[i][0] - pts[j][0]), Math.abs(pts[i][1] - pts[j][1])) <= gap) parent[find(i)] = find(j);
  }
  const clusters = new Set(pts.map((_, i) => find(i))).size;
  return { ok: clusters <= max, clusters, max, pixels: pts.length };
}

/** The recolour ramp covers the largest area of the cell (ties pass). */
export function dominantRamp(g, dir, recolour) {
  const of = rampOf(dir), counts = {};
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const c = g.get(x, y); if (!c) continue; const r = of.get(lc(c)); if (r) counts[r] = (counts[r] ?? 0) + 1; }
  let top = null;
  for (const [r, n] of Object.entries(counts)) if (top == null || n > counts[top]) top = r;
  const ok = !recolour || top == null || (counts[recolour] ?? 0) >= counts[top];
  return { ok, top, counts };
}

export const __internals = { partMasks, walkLeaves, editSpecs, leafNames, facingOk, hashStr, rand };
