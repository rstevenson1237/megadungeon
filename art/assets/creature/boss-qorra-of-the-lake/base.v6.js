// base.v6: the same source as base.v5, recorded under Robert's choice (Robert chose Approve both, clear the gate on the wave 8 final card (2026-12-02)).
// boss-qorra-of-the-lake base.v5 (x1, from base.v4, the shape Robert approved on 2026-12-02) — the one DECORATED pass of
// the wave 8 redo, with the reviewers' outline notes on v4 fixed first (own 7, blind 6):
// - front (s) / back (n): the neck is an S-bend leaning off the coil's axis (the head sits 7 px off it, opposite the
//   tail), tapering from 19 px at the coil to 8.5 px under the head (the head is ~2.5x the throat), no longer a pillar;
//   the coil is an OFF-CENTRE SPIRAL: each turn climbs across its near half and lies flat behind, and the turns drift
//   away from the tail as they rise, so the near bands cross over the ones below instead of stacking as even rings;
// - side (e/w): the thin three-hump body wave is gone; the same spiral, 2.25 turns, sits on the floor behind the neck,
//   so every facing shows the same big coil mass; the tail leaves it at the back with its paddle;
// - attack: the front rears higher on the first frame and strikes further out and lower (larger head) on the third;
//   from behind the head visibly rears up (f1), then the neck arches and hooks the head down beside it, low over the
//   coil (f3).
// Kept: rig, frame, ground anchor, animation contract, the barbels, the dorsal sail and fin crown, the side views' arched
// neck. Decoration: cylinder / sphere light from the upper left, AO where coils overlap, the head's shadow on the neck;
// banded belly plates (cloth, lit half pale, far half mid, grooved) on the throat and segmented cloth plates on the
// undersides of the near coil bands (the scale texture, kept to grooves: no ticks, no speckle); a dark dorsal stripe
// down the neck from behind; fin rays on crown, cheek fins and paddle; brow, nostrils, gills.
// The one bright accent is the eyes: a cold lake glow (pale blue in a dark socket, one bright glint), no red.
//
// --- base.v4 header ---
// boss-qorra-of-the-lake base.v4 (u2, from base.v3) — SHAPE DRAFT (shape gate) for Robert's art redo, wave 8: he
// rejected the base.v3 outline. The front (s) and back (n) views redrawn: one wide, low coil of 2.25 stacked rings round
// the neck base, a tapered neck under a wider head with spiked cheek fins, the fin crown, barbels; a slight 3/4 turn; the
// front attack rears then lunges toward the viewer; 83 px tall in idle/s. Side views as v3.
// (base.v1..v3: a serpent boss of the family-s-cap on the shared serpent rig, body in grass (recoloured), fins in cloth,
// a swan S-neck, a long eel head with hinged jaw, fin crown, dorsal sail, catfish barbels and a tail paddle.)
import { smooth } from '../../../lib/beast.v1.js';

export const meta = { brief: 'boss-qorra-of-the-lake', pass: 'x1', recolour: 'grass', notes: 'decorated; S-bend tapered neck, off-centre spiral coil in every facing, larger attack arc' };

export const params = {
  girth: { type: 'range', min: 0.85, max: 1.15, default: 1 },
};

const TAU = Math.PI * 2;

// side views, state frames: head forward / up from the neck base (px at 96 wide), side sway, jaw opening
const HEAD = {
  idle: [[11, 60, 0, 0.1], [11, 59, 0.6, 0.15]],
  walk: [[12, 58, 2, 0.1], [13, 57, 0, 0.1], [12, 58, -2, 0.1], [13, 57, 0, 0.1]],
  attack: [[-5, 69, 0, 0.35], [0, 56, 0, 0.75], [3, 42, 0, 1], [1, 55, 0, 0.3]],
};

// front / back views: head offset from the coil axis (px, away from the tail), head centre row, head scale, jaw
// opening, neck arch (px the neck bows up before hooking down into the skull, from behind as the head dives away)
const FRONT = {
  idle: [[-7, 62, 1.55, 0.1, 0], [-7, 61, 1.55, 0.15, 0]],
  walk: [[-9, 62, 1.55, 0.1, 0], [-7, 61, 1.55, 0.1, 0], [-5, 62, 1.55, 0.1, 0], [-7, 61, 1.55, 0.1, 0]],
  attack: [[-4, 45, 1.45, 0.35, 0], [-6, 64, 1.7, 0.75, 0], [-9, 81, 2.05, 1, 0], [-7, 68, 1.65, 0.3, 0]],
};
const BACK = {
  idle: FRONT.idle,
  walk: FRONT.walk,
  attack: [[-3, 40, 1.6, 0, 0], [0, 55, 1.5, 0, 6], [6, 80, 1.2, 0, 12], [3, 68, 1.4, 0, 7]],
};

// the coil: a spiral of `turns` turns from the tail end (outer, on the floor) up and in to the neck base. Each turn
// climbs across its near half (eased) and lies level behind; the centre drifts away from the tail (-m) as it rises.
function spiral(X, { cx, bottom, m, R0, R1, rise, turns, drift, w0, w1, ph }) {
  const A = turns * TAU, cw = t => w0 + (w1 - w0) * t;
  const lev = a => { const k = Math.floor(a / TAU), r = a - k * TAU; return (k + (r < Math.PI ? 0.5 - 0.5 * Math.cos(r) : 1)) / turns; };
  const raw = a => {
    const t = a / A, rx = R0 + (R1 - R0) * t, ry = rx * 0.32, dx = X(3) * ph * (1 - 2 * t);
    return [cx + m * (rx * Math.cos(a) - drift * t) + dx, -rise * lev(a) + ry * Math.sin(a)];
  };
  // put the lowest edge on the pivot row
  let low = -1e9;
  for (let i = 0; i <= 200; i++) { const a = A * i / 200, p = raw(a); low = Math.max(low, p[1] + cw(a / A) / 2); }
  const at = a => { const p = raw(a); return [p[0], p[1] + bottom - low]; };
  const seg = (a0, a1) => { const pts = [], n = Math.max(3, Math.ceil((a1 - a0) / 0.2)); for (let i = 0; i <= n; i++) pts.push(at(a0 + (a1 - a0) * i / n)); return { pts, w: cw(a0 / A), w1: cw(a1 / A), a0, a1 }; };
  const backs = [], fronts = [];
  for (let kk = 0; kk < Math.ceil(turns); kk++) {
    const f0 = Math.max(0, TAU * kk - (kk ? 0.25 : 0)), f1 = Math.min(A, TAU * kk + Math.PI + 0.25);
    if (f1 > f0) fronts.push(seg(f0, f1));
    const b0 = TAU * kk + Math.PI, b1 = Math.min(A, b0 + Math.PI);
    if (b1 > b0) backs.push(seg(b0, b1));
  }
  // the tail tip: out from the coil's outer end and curling up, waving in the walk
  const t0 = at(0), tw = X(2) * ph;
  const tail = [[0, 0], [6, 2], [11, 1.5], [15 + tw, -3], [15 + tw, -8], [12 + tw, -11]].map(([x, y]) => [t0[0] + m * X(x), t0[1] + X(y)]);
  const tipFin = [[10.5 + tw, -9], [9 + tw, -15], [12 + tw, -19], [15 + tw, -18], [17 + tw, -13], [15.5 + tw, -8]].map(([x, y]) => [t0[0] + m * X(x), t0[1] + X(y)]);
  const finRays = [[[13 + tw, -10], [10.5 + tw, -15]], [[14 + tw, -10], [13 + tw, -17.5]], [[15 + tw, -10], [15.5 + tw, -15]]].map(r => r.map(([x, y]) => [t0[0] + m * X(x), t0[1] + X(y)]));
  return { A, at, cw, backs, fronts, tail, tipFin, finRays, top: at(A) };
}

function frontLayout(ctx, base) {
  const { w, h, X, view } = base, back = view === 'back', m = back ? -1 : 1, cx = w / 2;
  const list = (back ? BACK : FRONT)[ctx.state] ?? FRONT.idle, fi = (ctx.logical ?? ctx.frame) % list.length;
  const [ho, hy, k, open, lift] = list[fi];
  const walking = ctx.state === 'walk', ph = walking ? Math.sin(ctx.t * TAU) : 0, g = ctx.params?.girth ?? 1;
  const C = spiral(X, { cx, bottom: h - 1, m, R0: X(22), R1: X(10), rise: X(19), turns: 2.25, drift: X(6), w0: X(12.5) * g, w1: X(10) * g, ph });
  const top = C.top, sway = ph * X(1.5);
  const head = [cx + m * X(ho) + sway, hy];
  // the neck ends under the jaw; from behind, while the head dives away, at the back of the skull under an arch
  const throat = lift ? [head[0] - m * X(3), hy - 3.5 * k] : [head[0], hy + 4.5 * k];
  const neck = [], a0 = [top[0], top[1] - 3];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    if (lift) {
      const c = [(a0[0] + throat[0]) / 2, Math.min(a0[1], throat[1]) - X(lift) * 2];
      neck.push([(1 - t) ** 2 * a0[0] + 2 * t * (1 - t) * c[0] + t * t * throat[0], (1 - t) ** 2 * a0[1] + 2 * t * (1 - t) * c[1] + t * t * throat[1]]);
    } else {
      // the S: out toward the tail side low, back over toward the head side high, fading under the head
      const s = m * X(5) * Math.sin(TAU * t) * (1 - t * 0.5);
      neck.push([a0[0] + (throat[0] - a0[0]) * t + s, a0[1] + (throat[1] - a0[1]) * t]);
    }
  }
  const H = (x, y) => [head[0] + x * k, head[1] + y * k];
  const mouth = back ? null : H(0, 5 + 2 * open).map(Math.round);
  const eyes = back ? [] : [H(-2.8, 0.3), H(2.8, 0.3)];
  return { m, cx, k, open, lift, C, head, throat, neck, H, mouth, eyes, NWb: X(19) * g, NWt: X(8.5) * g };
}

function layout(ctx) {
  const [w, h] = ctx.size, X = v => (v * w) / 96, G = h - 2;
  const rig = ctx.lib.rigs.body('serpent', ctx, { height: Math.round(X(24)), ground: G, proportions: { seg: 0.3 } });
  const P = rig.pose(ctx.state, ctx.t), { sx, front } = rig;
  const view = front > 0.5 ? 'front' : front < -0.5 ? 'back' : 'side', dsg = Math.sign(sx) || 1;
  const list = HEAD[ctx.state] ?? HEAD.idle, fi = (ctx.logical ?? ctx.frame) % list.length, [Fh0, Uh0, sway, open] = list[fi];
  const Fh = Fh0 - 4, Uh = Uh0 * 1.12;
  const g = ctx.params?.girth ?? 1, W0 = X(15) * g, NW0 = X(16) * g, NW1 = X(10) * g;
  const HS = 1.55, H3 = (f, s = 0, u = 0) => P.at('seg2', 0, X(Fh + f * HS), X(sway + s * HS), X(Uh + u * HS));
  const head = H3(0, 0, 0);
  // the neck: an S from the neck base on the floor (bowing back mid-way) up into the back of the skull
  const neck = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, fw = Fh * t * t - 7 * Math.sin(Math.PI * t) * (1 - 0.3 * t) - 4 * t * (1 - t), sd = sway * Math.sin(Math.PI * t) + 4 * Math.sin(Math.PI * 2 * t) * (1 - 0.5 * t);
    neck.push(P.at('seg2', 0, X(fw), X(sd), W0 / 2 + (X(Uh) - W0 / 2) * t));
  }
  // the body: the same spiral coil as the front views, on the floor round the neck base (anchored on the idle pose),
  // its tail leaving at the back
  const ph = ctx.state === 'walk' ? Math.sin(ctx.t * TAU) : 0;
  const nb = rig.pose('idle', 0).at('seg2', 0, 0, 0, 0);
  const C = view === 'side' ? spiral(X, { cx: nb[0] - dsg * X(3), bottom: h - 1, m: -dsg, R0: X(20), R1: X(9), rise: X(25), turns: 2.25, drift: X(4), w0: X(13) * g, w1: X(10.5) * g, ph }) : null;
  const mouth = view === 'back' ? null : (view === 'front' ? H3(4, 0, -5 - 2 * open) : H3(12, 0, -1 - 2 * open)).map(Math.round);
  const eyes = view === 'back' ? [] : view === 'front' ? [H3(1, -3.5, 0.5), H3(1, 3.5, 0.5)] : [H3(4.5, 0, 2)];
  const L = { HS, w, h, X, G, rig, P, sx, front, view, dsg, Fh, Uh, sway, open, W0, NW0, NW1, H3, head, neck, C, mouth, eyes };
  if (view !== 'side') { const F = frontLayout(ctx, L); Object.assign(L, { F, C: F.C, head: F.head, mouth: F.mouth, eyes: F.eyes, open: F.open }); }
  return L;
}

// a thin band from a to b (fin rays, plate grooves, brows), as a decal poly
const bar = (a, b, w0, w1 = w0) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, px = -dy / n, py = dx / n;
  return { type: 'poly', pts: [[a[0] + px * w0 / 2, a[1] + py * w0 / 2], [b[0] + px * w1 / 2, b[1] + py * w1 / 2], [b[0] - px * w1 / 2, b[1] - py * w1 / 2], [a[0] - px * w0 / 2, a[1] - py * w0 / 2]] };
};

// a coil band, a tail and paddle, from the spiral
const ring = (s, r, skin) => s.add({ type: 'tube', name: 'coil', underlay: true, mat: skin, shade: 'cyl', axis: 'x', pts: r.pts, w: r.w, w1: r.w1 });
const tailParts = (s, C, X, skin, fin) => {
  s.add({ type: 'tube', name: 'tail', underlay: true, mat: skin, shade: 'cyl', pts: C.tail, w: X(12), w1: X(2.5) });
  s.add({ type: 'poly', name: 'tail-fin', underlay: true, mat: fin, shade: 'flat', band: 1, pts: C.tipFin });
};
// the cold lake glow: a dark socket, a pale blue eye, one bright glint toward the light
const eye = (s, x, y, glintLeft = true) => {
  s.add({ type: 'rect', name: 'socket', x: x - 1, y: y - 1, w: 4, h: 3, color: 'cloth.2' });
  s.add({ type: 'rect', name: 'eye', x, y, w: 2, h: 1, color: 'cloth.0' });
  s.add({ type: 'rect', name: 'eye', x: glintLeft ? x : x + 1, y, w: 1, h: 1, color: 'metal.0' });
};

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx);
  const { HS, X, view, dsg, open, H3, head, neck, NW0, NW1, C } = L, skin = pal.grass, fin = pal.cloth;
  const add = n => s.add(n);
  const neck3d = () => add({ type: 'tube', name: 'neck', underlay: true, mat: skin, shade: 'cyl', pts: neck, w: NW0, w1: NW1 });
  // dorsal sail: a sawtooth web down the back of the neck, drawn under the neck so only its teeth show (profile)
  const sail = () => {
    const base = [], teeth = [];
    for (let i = 2; i <= 8; i++) {
      const t = i / 10, n = neck[i], r = (NW0 + (NW1 - NW0) * t) / 2;
      const back = dsg * (r + X(i % 2 ? 2 : 5));
      base.push([n[0], n[1]]);
      teeth.push([n[0] - back, n[1] - X(i % 2 ? 0 : 2)]);
    }
    add({ type: 'poly', name: 'sail', underlay: true, mat: fin, shade: 'flat', band: 1, pts: [...base, ...teeth.reverse()] });
  };
  // the fin crown: a fan of seven webbed spines swept back along the neck
  const crownP = (th, k) => { const r = X(14) * (0.65 + 0.35 * Math.cos(th)) * k / X(1) / HS; return H3(-3 - r * (1 + 0.6 * Math.sin(th)), 0, 1.5 + Math.cos(th) * r); };
  const crown = () => {
    const pts = [H3(-2, -4, -3)];
    for (let i = 0; i <= 6; i++) {
      const th = (-90 + 30 * i) * Math.PI / 180;
      pts.push(crownP(th, 1));
      if (i < 6) pts.push(crownP(th + 15 * Math.PI / 180, 0.55));
    }
    pts.push(H3(-2, 4, -3));
    add({ type: 'poly', name: 'crown', underlay: true, mat: fin, shade: 'flat', band: 1, pts });
  };
  // catfish barbels drooping from the snout's sides
  const barbel = k => add({ type: 'tube', name: 'barbel', underlay: true, mat: skin, shade: 'flat', band: 1, w: X(2.2), w1: X(1.2),
    pts: [H3(10, 3 * k, -1), H3(9, 4 * k, -5), H3(6, 4.5 * k, -9), H3(3.5, 4 * k, -12)] });
  const P2 = pts => pts.map(([f, u]) => [head[0] + dsg * X(f * HS), head[1] - X(u * HS)]);
  const skull = () => {
    // hinged lower jaw, opened downward by `open`
    const a = open * 30 * Math.PI / 180, hg = [-3, -1.5];
    const jaw = [[-5, -1], [0, -1], [10, -1.2], [11, -2.4], [8, -4], [0, -4.4], [-4, -3.4]].map(([f, u]) => {
      const df = f - hg[0], du = u - hg[1];
      return [hg[0] + df * Math.cos(a) + du * Math.sin(a), hg[1] - df * Math.sin(a) + du * Math.cos(a)];
    });
    add({ type: 'path', name: 'jaw', underlay: true, mat: skin, shade: 'sphere', d: smooth(P2(jaw)) });
    if (open > 0.5) for (const f of [9.5, 6]) add({ type: 'poly', name: 'fang', mat: fin, shade: 'flat', band: 0, pts: P2([[f - 0.9, -0.6], [f + 0.9, -0.6], [f, -3.6]]) });
    add({ type: 'path', name: 'head', underlay: true, mat: skin, shade: 'sphere', d: smooth(P2([[-6, 2], [-4, 5], [0, 5.6], [4, 4.6], [8, 2.8], [11.5, 1.6], [13, 0], [11, -1.2], [4, -1.6], [-3, -2.6], [-6.5, -1]])) });
  };
  if (view !== 'side') frontBack(s, L, pal);
  else {
    for (const r of C.backs) ring(s, r, skin);
    tailParts(s, C, X, skin, fin);
    sail(); neck3d();
    for (const r of C.fronts) ring(s, r, skin);
    barbel(-dsg); crown(); skull(); barbel(dsg);
    const e = L.eyes[0];
    eye(s, Math.round(e[0]) - (dsg > 0 ? 0 : 1), Math.round(e[1]), dsg < 0);
  }
  return decorate(ctx, ctx.lib.proc(s), L, crownP).add('groundShadow', {}).render();
}

// the front (s) and back (n) views: spiral coil, S-bent tapered neck, wide head (screen space, see frontLayout)
function frontBack(s, L, pal) {
  const F = L.F, { k, H, head, open, C } = F, skin = pal.grass, fin = pal.cloth, back = L.view === 'back';
  const add = n => s.add(n);
  const sym = (half, name, mat, shade = 'sphere') => add({ type: 'path', name, underlay: true, mat, shade,
    d: smooth([...half, ...half.slice().reverse().map(([x, y]) => [-x, y])].map(([x, y]) => H(x, y))) });
  const cheeks = () => { for (const sd of [-1, 1]) add({ type: 'poly', name: 'cheek-fin', underlay: true, mat: fin, shade: 'flat', band: 1,
    pts: [[5.6, 0.2], [9.8, -1.2], [8.6, 1.4], [10.4, 3.2], [7.8, 3.6], [8.4, 5.6], [4.8, 4.4]].map(([x, y]) => H(sd * x, y)) }); };
  const crown = () => {
    const pts = [], R = back ? 11.5 : 9.5, spread = back ? 95 : 55, cy = -2;
    pts.push(H(-4.5, cy + (back ? 1 : 3)));
    for (let i = 0; i <= 6; i++) {
      const th = (-spread + (2 * spread / 6) * i) * Math.PI / 180, th2 = th + (spread / 6) * Math.PI / 180;
      pts.push(H(Math.sin(th) * R, cy - Math.cos(th) * R));
      if (i < 6) pts.push(H(Math.sin(th2) * R * 0.6, cy - Math.cos(th2) * R * 0.6));
    }
    pts.push(H(4.5, cy + (back ? 1 : 3)));
    add({ type: 'poly', name: 'crown', underlay: true, mat: fin, shade: 'flat', band: 1, pts });
  };
  const neck = () => add({ type: 'tube', name: 'neck', underlay: true, mat: skin, shade: 'cyl', pts: F.neck, w: F.NWb, w1: F.NWt });
  for (const r of C.backs) ring(s, r, skin);
  tailParts(s, C, L.X, skin, fin);
  for (const r of C.fronts) ring(s, r, skin);
  if (back) {
    const skullBack = () => { cheeks(); sym([[0, -4.6], [4.2, -4.4], [6.6, -1.6], [6.6, 1.8], [4.6, 4.4], [2.2, 5.8], [0, 6]], 'head', skin); crown(); };
    // diving away, the arched neck hooks over and down into the back of the skull
    neck(); skullBack();
  } else {
    neck();
    crown();
    cheeks();
    const dj = open * 3.5;
    sym([[0, 2.5 + dj], [3.8, 3 + dj], [3.2, 6.2 + dj], [0, 7.8 + dj]], 'jaw', skin);
    sym([[0, -4.2], [3.6, -4.6], [6, -2.6], [7, 0.2], [6.2, 2.6], [4.2, 4.4], [2.6, 6], [0, 6.4]], 'head', skin);
    if (open > 0.5) {
      add({ type: 'ellipse', name: 'maw', color: 'outline', cx: head[0], cy: head[1] + (5.4 + dj * 0.4) * k, rx: 2.8 * k, ry: (0.8 + dj * 0.35) * k });
      for (const sd of [-1, 1]) add({ type: 'poly', name: 'fang', mat: fin, shade: 'flat', band: 0, pts: [H(1.9 * sd - 0.7, 5), H(1.9 * sd + 0.7, 5), H(1.9 * sd, 7.4)] });
    }
    for (const sd of [-1, 1]) add({ type: 'tube', name: 'barbel', underlay: true, mat: skin, shade: 'flat', band: 1, w: L.X(2.2), w1: L.X(1.2),
      pts: [H(2.6 * sd, 4.4), H(5 * sd, 8), H(5.6 * sd, 12), H(4.6 * sd, 15)] });
    for (const e of F.eyes) eye(s, Math.round(e[0]) - 1, Math.round(e[1]), true);
  }
}

// S2: light, plates, texture and marks, all inside the approved line
function decorate(ctx, pr, L, crownP) {
  const { X, view, dsg, C } = L, side = view === 'side', back = view === 'back';
  const groups = new Map();
  const mark = (part, mat, band, shape) => { const key = `${part}|${mat}|${band}`; if (!groups.has(key)) groups.set(key, { part, mat, band, shape: [] }); groups.get(key).shape.push(...[].concat(shape)); };
  pr.add('ao', { part: ['coil', 'neck', 'tail'] }).add('castShadow', { part: ['head', 'jaw'], dist: 2 });
  // the near coil bands: belly plates along each band's underside, quiet scale ticks on its lit top
  for (const r of C.fronts) {
    const n = r.pts.length;
    for (let i = 0; i < n - 1; i++) {
      const t = i / (n - 1), wd = r.w + (r.w1 - r.w) * t, [x0, y0] = r.pts[i], [x1, y1] = r.pts[i + 1];
      const lo = wd / 2 - X(3);
      mark('coil', 'cloth', 'keep', bar([x0, y0 + lo], [x1, y1 + lo], X(3)));
      if (i % 2 === 1) mark('coil', 'grass', 2, bar([x0, y0 + lo - X(1.5)], [x0, y0 + lo + X(1.5)], 1));
    }
  }
  // the neck: belly plates down the throat (the side toward the viewer), a dark dorsal stripe facing north
  const nk = side ? L.neck : L.F.neck, nw0 = side ? L.NW0 : L.F.NWb, nw1 = side ? L.NW1 : L.F.NWt;
  const nr = t => (nw0 + (nw1 - nw0) * t) / 2, N = nk.length - 1;
  // (a neck hidden behind the head, as in the front strike, gets no plates)
  const shown = Math.hypot(nk[N][0] - nk[0][0], nk[N][1] - nk[0][1]) > X(16);
  // only the stretch of neck that shows: above the coil's top band, clear of the head
  const topY = C.top[1] - X(5), hd = L.head, kk = side ? 0 : L.F.k;
  const vis = i => { const [x, y] = nk[i]; return y < topY && (side ? Math.hypot(x - hd[0], y - hd[1]) > X(11) : y > hd[1] + (back ? 6.5 : 9) * kk); };
  if (!shown) { /* no neck marks */ } else if (back) {
    const st = [];
    for (let i = 1; i < N - 1; i++) if (vis(i) && vis(i + 1)) st.push(bar(nk[i], nk[i + 1], X(2), X(1.6)));
    if (st.length) mark('neck', 'grass', 2, st);
  } else {
    // in profile the plates face the head's side of the neck, from the front its middle
    const off = side ? dsg * 0.45 : 0, bw = side ? 0.5 : 0.56, left = [], right = [];
    for (let i = 1; i <= N - 1; i++) {
      if (!vis(i)) continue;
      const [x, y] = nk[i], r = nr(i / N), [ax, ay] = nk[i - 1], [bx, by] = nk[i + 1];
      const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, px = -dy / l, py = dx / l;
      left.push([x + px * r * (off - bw / 2), y + py * r * (off - bw / 2)]);
      right.push([x + px * r * (off + bw / 2), y + py * r * (off + bw / 2)]);
    }
    // the plates catch the upper-left light: pale on the lit half, mid on the far half
    const mid = left.map((a, i) => [(a[0] + right[i][0]) / 2, (a[1] + right[i][1]) / 2]);
    const litFirst = side ? dsg < 0 : true;
    if (left.length > 1) {
      mark('neck', 'cloth', 0, { type: 'poly', pts: litFirst ? [...left, ...mid.slice().reverse()] : [...mid, ...right.slice().reverse()] });
    mark('neck', 'cloth', 1, { type: 'poly', pts: litFirst ? [...mid, ...right.slice().reverse()] : [...left, ...mid.slice().reverse()] });
    const grooves = [];
    for (let i = 1; i < left.length; i++) grooves.push(bar(left[i], right[i], 1));
    mark('neck', 'grass', 2, grooves);
    }
  }
  // fin rays: the paddle, the crown's spines, the cheek fins from the front (the sail is all teeth)
  mark('tail-fin', 'cloth', 2, C.finRays.map(([a, b]) => bar(a, b, X(1.2), X(1))));
  if (side) {
    const rays = [];
    for (let i = 0; i <= 6; i++) { const th = (-90 + 30 * i) * Math.PI / 180; rays.push(bar(crownP(th, 0.3), crownP(th, 0.88), X(1.5), X(1.1))); }
    mark('crown', 'cloth', 2, rays);
    const { H3 } = L;
    mark('head', 'grass', 2, [
      { type: 'poly', pts: [H3(2, 0, 3.4), H3(7.5, 0, 3.4), H3(6.5, 0, 2.6), H3(3, 0, 2.8)] },
      { type: 'rect', x: Math.round(H3(11, 0, 0.6)[0]) - (dsg > 0 ? 1 : 0), y: Math.round(H3(11, 0, 0.6)[1]), w: 2, h: 1 },
      bar(H3(-3.4, 0, 3), H3(-4.2, 0, -0.8), X(1)), bar(H3(-5, 0, 2.2), H3(-5.6, 0, -0.6), X(1)),
    ]);
  } else {
    const { H } = L.F, R = back ? 11.5 : 9.5, spread = back ? 95 : 55, rays = [];
    for (let i = 0; i <= 6; i++) { const th = (-spread + (2 * spread / 6) * i) * Math.PI / 180; rays.push(bar(H(Math.sin(th) * R * (back ? 0.4 : 0.62), -2 - Math.cos(th) * R * (back ? 0.4 : 0.62)), H(Math.sin(th) * R * 0.88, -2 - Math.cos(th) * R * 0.88), X(1.4), X(1))); }
    mark('crown', 'cloth', 2, rays);
    mark('cheek-fin', 'cloth', 2, [-1, 1].flatMap(sd => [bar(H(6 * sd, 1.8), H(9.2 * sd, -0.6), X(1.1)), bar(H(6 * sd, 2.8), H(9.4 * sd, 3), X(1.1))]));
    if (!back) mark('head', 'grass', 2, [
      bar(H(-5.4, -1.6), H(-1.8, -0.8), X(1.4), X(1)), bar(H(5.4, -1.6), H(1.8, -0.8), X(1.4), X(1)),
      { type: 'rect', x: Math.round(H(-1.4, 3)[0]) - 1, y: Math.round(H(0, 3)[1]), w: 1, h: 1 },
      { type: 'rect', x: Math.round(H(1.4, 3)[0]), y: Math.round(H(0, 3)[1]), w: 1, h: 1 },
    ]);
  }
  for (const g of groups.values()) pr = pr.add('decal', { name: `${g.part}-${g.mat}-${g.band}`, part: g.part, mat: g.mat, band: g.band, shape: g.shape });
  return pr;
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.head.map(Math.round) };
  delete a.tail;
  if (L.mouth) a.mouth = L.mouth;
  a.hand = a.mouth ?? a.head;
  L.eyes.forEach((e, i) => { a[i ? 'eye2' : 'eye'] = e.map(Math.round); });
  return a;
};
