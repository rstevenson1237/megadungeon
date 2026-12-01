// base.v5: the same source as base.v4, recorded under Robert's choice (Robert chose Approve 7, list Eshkal on the wave 7 card (2026-12-01)).
// boss-hrolf-the-hammerlord base.v4 (x1, from base.v3) — the ONE decoration pass on the shape Robert approved (base.v3,
// 2026-12-01 02:28 UTC, "fix notes in detail"). Outline fixes from the v3 notes (own 6.5, blind 6.5), rig, frame,
// ground anchor and animation contract kept:
// - the hammer rides over the shoulder angled up and out in every facing (S and N no longer hold it level at head
//   height), its head beside the crown, never over it;
// - the hammer head is a chunky iron block with banded ends and flared striking faces, the haft end showing through
//   its top under an iron cap and a socket collar beneath (no flat T-slab, no axe read from behind);
// - longer legs (leg 0.26 + 0.26 of the rig height, spine 0.24) under a shorter kilt, and a longer, higher walk stride;
// - the torso sides curve: a rounder barrel chest and a softer waist.
// Decoration: fur texture on mantle, beard and hair, a stitched anvil sigil on the cloak's back, kilt strips, bracer
// bands, belt rivets and an iron buckle, iron braid rings, a rim light on the iron, overlap occlusion, the ground
// shadow, and the one bright accent: glowing runes on the hammer's two striking faces (glow ramp).
// boss-hrolf-the-hammerlord base.v3 (u1, from base.v2) — SHAPE DRAFT for the owner's redo (Robert, 2026-11-30, wave 7:
// "Boxy body, flat cloak slab from behind, small"). Silhouette and form only: flat materials (primitive shading only), no
// proc layers but the ground shadow, no decals, no finish. The one change is the shape:
// - not small: the figure is drawn 12 % bigger (94 px measured, +1 % on the brief's 93 px; v2's 90 px included the
//   raised hammer), with a wider stance, broader shoulders and a bigger hammer head, so his width is well over half his
//   height; the hammer rests lower and leans per facing so it stays inside the frame in every cell;
// - not boxy: a V-shaped barrel chest swelling under a round fur mantle and pinched at a broad belt, a hunched spine
//   with the head pushed forward on a thick neck, domed iron pauldrons over both shoulders, a kilt flaring to pointed
//   iron-banded tassets, knees bent and wide, and the four facings are true iso 3/4 turns (s = front to the lower left,
//   e = front to the lower right, n = back to the upper right, w = back to the upper left), not flat front/back/profile;
// - no flat cloak slab: from behind the cloak hangs from a shaggy collar, narrows at the waist, flares and swings to a
//   deeply cut, uneven hem at the calves with the legs and boots showing beneath, two hair braids hang over it and the
//   hammer rides the shoulder above it.
// Planned for the decoration pass (not drawn here): the bright accent, glowing runes on the hammer's striking faces.
// Feet stay on the pivot row (127), so the ground anchor is unchanged.
// --- v2 / v1 design (kept) ---
// Hrolf the Hammerlord, a unique brute boss of the giant family (family-g-cap, glyph G, colour rust, tags giant, the
// dwarven hold), 5.8 m in the 96 x 128 frame, on the shared biped rig. A colossal war hammer resting on his right
// shoulder, swung one-handed in a wide arc over the shoulder and down to the ground ahead (held contact frame); a low
// iron crown with blunt points; a grey pelt mantle; a long beard forked in two braids. Body ramp: leather (recolour).
export const meta = { brief: 'boss-hrolf-the-hammerlord', pass: 'x1', notes: 'decorated: hammer over the shoulder with a block head and glowing runes, longer legs and stride, curved torso, fur, sigil, rivets', recolour: 'leather', mirror: false };

const HM = 5.8, S = 1.12;
// the game's four map directions are the screen diagonals: draw each facing as its iso 3/4 turn
const TURN = { s: 'sw', e: 'se', n: 'ne', w: 'nw' };

const ATTACK = [
  { hand: [-4, -30], ang: -125, lean: 0.55 }, // anticipation: wound back over the right shoulder
  { hand: [4, -25], ang: 40, lean: 0.1 },    // swing: overhead, tipping forward
  { hand: [3, 0], ang: 118, lean: -0.6 },     // contact (held): smashed down to the ground ahead
  { hand: [3, 2], ang: 124, lean: -0.5 },     // recovery: head resting on the ground
];

// per facing, the hammer's sideways lean where the arc would leave the frame (the 3/4 turn swings it toward an edge)
// the hammer's rest direction per facing [forward, side, up]: over the right shoulder, angled up and out
const HREST = { s: [-0.3, 0.75, 0.7], n: [-0.3, 0.75, 0.7], w: [-0.35, 0.4, 0.75], e: [-0.35, 0.4, 0.75] };
const LEAN = { s: { 1: -0.7 }, w: { 0: -0.8, 1: -0.6 }, n: { 1: -0.5, 2: -0.55, 3: -0.7 }, e: { 0: -0.8 } };

function layout(ctx) {
  const [w, h] = ctx.size, metre = ctx.dir.scale.metre ?? 16, k = (S * HM * metre) / 61, X = v => v * k;
  const ground = h - 1;
  const rig = ctx.lib.rigs.body('biped', ctx, {
    facing: TURN[ctx.facing] ?? ctx.facing,
    ground, height: Math.round(HM * metre * 0.84 * S),
    proportions: { hip: 0.02, spine: 0.24, neck: 0.05, head: 0.14, leg_up: 0.26, leg_lo: 0.26, arm_up: 0.2, arm_lo: 0.19, shoulder: 1.0, legSep: 0.14, armSep: 0.29 },
  });
  const P0 = rig.pose(ctx.state, ctx.t), A = P0.angles, atk = ctx.state === 'attack', f = (ctx.logical ?? ctx.frame) % 4;
  const ik = {};
  if (ctx.state === 'walk') {
    // a longer, higher stride than the rig's default (H 0.11 / 0.03), so the legs visibly travel under the cloak
    const H = rig.height, leg = H * 0.52, stride = H * 0.145, lift = H * 0.06, TAU = Math.PI * 2;
    for (const [sd, off] of [['L', 0], ['R', 0.5]]) {
      const a = (ctx.t + off) * TAU;
      ik[`leg${sd}_lo`] = { target: [stride * Math.sin(a), leg - lift * Math.max(0, Math.cos(a))], bend: 1 };
    }
  }
  let hdir = null;
  if (atk) {
    const a = ATTACK[f];
    ik.armR_lo = { target: [X(a.hand[0]), X(a.hand[1])], bend: 1 };
    hdir = a;
  } else {
    const bob = ctx.state === 'walk' ? Math.sin(ctx.t * Math.PI * 2) * X(0.8) : 0;
    ik.armR_lo = { target: [X(5), X(-10) + bob], bend: -1 };
  }
  const P = rig.pose(ctx.state, ctx.t, { angles: {
    spine: (A.spine ?? 0) - 10, neck: (A.neck ?? 0) + 14, head: (A.head ?? 0) - 6,
    armL_up: (A.armL_up ?? 180) + (atk ? 24 : 14), armL_lo: (A.armL_lo ?? 0) + (atk ? 40 : 30),
  }, ik });
  const { sx, front, side } = rig, profile = side > 0.9;
  const hd0 = P.start('head'), hd1 = P.end('head'), headLen = Math.hypot(hd1[0] - hd0[0], hd1[1] - hd0[1]);
  const rC = headLen * 0.62, cran = P.at('head', 0.6), hand = P.end('armR_lo');
  return { w, h, X, k, rig, P, sx, front, side, profile, ground, headLen, rC, cran, hand, hdir, atk, f };
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx);
  const { X, P, sx, front, profile, rC, cran } = L;
  const hide = pal.leather, skin = pal.skin, fur = pal.hair, iron = pal.metal;
  const at = (n, u, f = 0, sd = 0, up = 0) => P.at(n, u, X(f), X(sd), X(up));
  const pts = list => list.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`);
  const poly = list => { const q = pts(list); return `M${q[0]} ${q.slice(1).map(v => `L${v}`).join(' ')} Z`; };
  const wob = ctx.state === 'walk' ? Math.sin(ctx.t * Math.PI * 2) : ctx.state === 'attack' ? -0.6 : 0;
  const half = (ws, wd) => Math.hypot(X(ws) * front, X(wd) * sx);
  const backView = front < -0.3;
  const runes = [];

  // ---- the heavy cloak: hung from a shaggy collar, narrowing at the waist, flaring and swinging to a deeply cut hem
  const cloak = () => {
    const sway = wob * 1.6 + (ctx.state === 'walk' ? 0 : 0.6), hemUp = backView ? -20 : -13; // from the front the hem ends behind the thighs: no tufts at the feet
    // the hem: points of uneven length across the back, each cut deep between them
    const hem = [[1, 1.5], [0.82, 5.5], [0.66, -1.5], [0.48, 4], [0.3, 0], [0.12, 6.5], [-0.06, -1], [-0.24, 3.5], [-0.42, -2], [-0.6, 5], [-0.78, 0.5], [-1, 3]];
    const fl = backView ? 15.5 : 13;
    const list = [
      at('spine', 1.02, -3.5, 10.5), at('spine', 0.78, -4.5, 11.5), at('spine', 0.42, -5, 9.2), at('spine', 0.14, -5.5, 10.6),
      ...hem.map(([c, dip], i) => at('spine', 0, -5 - 7 * (1 - Math.abs(c)) - sway * (1 - c) * 0.9 - (i % 2 ? 1.2 : 0),
        c * fl + sway * 0.8, hemUp - dip + Math.abs(c) * 3)),
      at('spine', 0.14, -5.5, -10.6), at('spine', 0.42, -5, -9.2), at('spine', 0.78, -4.5, -11.5), at('spine', 1.02, -3.5, -10.5),
    ];
    s.add({ type: 'path', name: 'cloak', underlay: true, mat: hide, shade: 'normal', round: X(1.5), d: poly(list) });
    if (backView) {
      // a deep fold down the cloak: a darker inner panel splits the back into two lobes
      const fold = [at('spine', 0.7, -5.2, 1.2), at('spine', 0.3, -6.2, 2.5), at('spine', 0, -9, 3.5 + sway * 0.5, hemUp - 1), at('spine', 0, -9, -0.5 + sway * 0.5, hemUp + 2), at('spine', 0.3, -6.2, -0.8)];
      s.add({ type: 'path', name: 'cloak-fold', mat: hide, shade: 'flat', color: 'leather.2', d: poly(fold) });
    }
  };

  // ---- legs: thick tapered thighs, a bent knee, wrapped calves, heavy boots
  const legs = names => names.forEach(n => {
    const lo = n.replace('_up', '_lo'), sg = n[3] === 'R' ? 1 : -1;
    const hipP = P.start(n), knee = P.at(n, 1, X(1.2), X(sg * 1.4)), ank = P.end(lo), toe = P.at(lo, 1, X(4.8), X(sg * 1.2), X(0.6));
    s.add({ type: 'group', name: 'leg', underlay: true, shade: 'cyl', children: [
      { type: 'capsule', name: 'thigh', a: hipP, b: knee, r: X(4.0), r1: X(2.8), mat: skin },
      { type: 'capsule', name: 'shin', a: knee, b: ank, r: X(3.1), r1: X(2.0), mat: hide },
      { type: 'circle', name: 'knee', cx: knee[0], cy: knee[1], r: X(2.9), mat: iron, shade: 'sphere' },
      { type: 'capsule', name: 'boot', a: [ank[0], ank[1] - X(1.4)], b: toe, r: X(2.9), r1: X(2.0), mat: hide, shade: 'sphere' },
    ] });
  });

  // ---- arms: a bulging bare upper arm under a domed iron pauldron, an elbow, an iron bracer, a big fist
  const arm = c => {
    const sh = P.start(`arm${c}_up`), el = P.end(`arm${c}_up`), hd = P.end(`arm${c}_lo`);
    const fa = P.at(`arm${c}_lo`, 0.3), fb = P.at(`arm${c}_lo`, 0.8), pd = P.at(`arm${c}_up`, 0.12, 0, 0, X(1.2));
    s.add({ type: 'group', name: 'arm', underlay: true, shade: 'cyl', children: [
      { type: 'capsule', name: 'upper-arm', a: sh, b: el, r: X(3.5), r1: X(2.5), mat: skin },
      { type: 'capsule', name: 'forearm', a: el, b: hd, r: X(2.6), r1: X(2.2), mat: skin },
      { type: 'circle', name: 'elbow', cx: el[0], cy: el[1], r: X(2.4), mat: skin, shade: 'sphere' },
      { type: 'capsule', name: 'bracer', a: fa, b: fb, r: X(3.0), r1: X(2.6), mat: iron },
      { type: 'circle', name: 'fist', cx: hd[0], cy: hd[1], r: X(2.9), mat: skin, shade: 'sphere' },
    ] });
    s.add({ type: 'ellipse', name: 'pauldron', underlay: true, cx: pd[0], cy: pd[1], rx: X(4.3), ry: X(3.4), mat: iron, shade: 'sphere' });
  };

  // ---- the colossal war hammer: a long haft from the fist, a flared iron head across its top
  const hammer = () => {
    let dir;
    if (L.atk) {
      const r = L.hdir.ang * Math.PI / 180;
      // from behind, the blow lands beside him (to his right), so the arc and the head stay in view
      const lean = LEAN[ctx.facing]?.[L.f] ?? (backView && L.f >= 2 ? 0.8 : L.hdir.lean);
      dir = [Math.sin(r), lean, Math.cos(r)];
    } else dir = HREST[ctx.facing]; // over the shoulder, angled up and out, the head beside the crown
    { const m = Math.hypot(...dir); dir = dir.map(v => v / m); }
    const off = u => P.at('armR_lo', 1, X(dir[0] * u), X(dir[1] * u), X(dir[2] * u));
    const len = L.atk ? 16 : 14, butt = off(-5), top = off(len);
    const dx = top[0] - butt[0], dy = top[1] - butt[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l], nn = [-d[1], d[0]];
    const hp = (t, c) => [top[0] + d[0] * X(t) + nn[0] * X(c), top[1] + d[1] * X(t) + nn[1] * X(c)];
    const quad = (t0, t1, c0, c1) => poly([hp(t0, c0), hp(t0, c1), hp(t1, c1), hp(t1, c0)]);
    // a chunky block head (10 along the haft, 15 across), iron bands near both ends, flared striking faces
    const HT = 5, HC = 6.8, FC = 9.4, FT = 6.0;
    s.add({ type: 'group', name: 'hammer', underlay: true, children: [
      { type: 'capsule', name: 'haft', a: butt, b: hp(HT + 2.2, 0), r: X(1.5), mat: hide, shade: 'cyl' },
      { type: 'circle', name: 'haft-cap', cx: hp(HT + 2.2, 0)[0], cy: hp(HT + 2.2, 0)[1], r: X(1.7), mat: iron, shade: 'sphere' },
      { type: 'circle', name: 'pommel', cx: butt[0], cy: butt[1], r: X(2.0), mat: iron, shade: 'sphere' },
      { type: 'path', name: 'hammer-head', mat: iron, shade: 'bevel', d: quad(-HT, HT, -HC, HC) },
      { type: 'path', name: 'hammer-collar', mat: iron, shade: 'flat', band: 2, d: quad(-HT - 1.6, -HT, -2.6, 2.6) },
      { type: 'path', name: 'hammer-band', mat: iron, shade: 'flat', band: 2, d: quad(-HT, HT, 3.8, 5.0) },
      { type: 'path', name: 'hammer-band', mat: iron, shade: 'flat', band: 2, d: quad(-HT, HT, -5.0, -3.8) },
      { type: 'path', name: 'hammer-face', mat: iron, shade: 'flat', band: 1, d: quad(-FT, FT, HC - 0.2, FC) },
      { type: 'path', name: 'hammer-face', mat: iron, shade: 'flat', band: 1, d: quad(-FT, FT, -FC, -HC + 0.2) },
    ] });
    // the runes on both striking faces: a stroke along each face with three bright marks (the one bright accent)
    for (const sg of [1, -1]) {
      const c0 = sg * (HC + 0.5), c1 = sg * (FC - 0.5);
      runes.push({ t: 'stroke', d: quad(-4.6, 4.6, Math.min(c0, c1), Math.max(c0, c1)) });
      for (const tt of [-2.9, 0, 2.9]) runes.push({ t: 'mark', d: quad(tt - 0.65, tt + 0.65, Math.min(c0, c1), Math.max(c0, c1)) });
    }
  };

  // ---- the torso: a V-shaped barrel chest under the mantle, pinched at the broad belt, a kilt flaring to pointed tassets
  const torso = () => {
    const sp = u => at('spine', u, 1.4);
    // curved sides: a soft waist swelling to a round barrel chest, rolling in to the shoulders
    const W = [[0.0, 9.8, 8], [0.1, 9.4, 7.8], [0.24, 10.8, 9], [0.4, 13, 10.4], [0.58, 15, 11.4], [0.74, 15.8, 11.2], [0.88, 14.8, 9.6], [1.02, 9, 6]];
    const R = W.map(([u, ws, wd]) => { const c = sp(u); return [c[0] + half(ws, wd), c[1]]; });
    const Lf = W.map(([u, ws, wd]) => { const c = sp(u); return [c[0] - half(ws, wd), c[1]]; });
    // the belly pushes forward: a bulge on the side the body faces
    const belly = at('spine', 0.34, 5.6);
    s.add({ type: 'path', name: 'tunic', underlay: true, mat: hide, shade: 'normal', round: X(3), d: smooth([...R, ...Lf.reverse()]) });
    if (!backView) s.add({ type: 'ellipse', name: 'belly', cx: belly[0], cy: belly[1], rx: half(8, 6), ry: X(5.2), mat: hide, shade: 'sphere' });
    // the kilt: flared below the belt to pointed tassets of uneven length above the knee
    const kc = at('spine', 0, 1.2), kw = half(10, 8), hw = half(18.5, 13), hy = kc[1] + X(7), sw = wob * X(0.8);
    const tips = [[1, 1.5], [0.72, 3.2], [0.5, 0], [0.22, 3.6], [-0.04, 0.4], [-0.3, 3.4], [-0.56, 0], [-0.8, 2.8], [-1, 1]];
    const hemPts = tips.map(([c, dy], i) => [kc[0] + hw * c + sw, hy + X(dy) - (i % 2 ? 0 : X(1.4))]);
    s.add({ type: 'path', name: 'kilt', underlay: true, mat: hide, shade: 'normal', round: X(0.8), d: poly([
      [kc[0] - kw, kc[1] - X(1.5)], [kc[0] + kw, kc[1] - X(1.5)], ...hemPts]) });
    // the broad belt follows the round of the waist: a band that dips toward the side he faces
    const ring = (up, sc) => Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12 - 0.5);
      return at('spine', 0.06, 1.4 + Math.cos(a) * 8.6 * sc * (backView ? -1 : 1), Math.sin(a) * 11.6 * sc, up); });
    const top = ring(2.1, 1), bot = ring(-2.1, 1.03);
    s.add({ type: 'path', name: 'belt', underlay: true, mat: pal.leather, shade: 'cyl', d: poly([...top, ...bot.reverse()]) });
  };

  // ---- the fur mantle: a shaggy round collar hunched over both shoulders, ragged at its lower edge
  const mantle = () => {
    const c = at('spine', 0.96, 0.4), ws = half(15, 11);
    const lo = [], n = 9;
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = c[0] + ws * 0.98 * (1 - 2 * u), y = c[1] + X(0.6) + X(3.5) * Math.abs(1 - 2 * u) * (backView ? 0.6 : 1) + (i % 2 ? X(1.8) : 0) + (backView ? X(3) : 0);
      lo.push([x, y]);
    }
    s.add({ type: 'path', name: 'mantle', underlay: true, mat: pal.stone, shade: 'normal', round: X(2), d: poly([
      [c[0] - ws * 0.45, c[1] - X(4.2)], [c[0] - ws * 0.15, c[1] - X(5.4)], [c[0] + ws * 0.15, c[1] - X(4.6)], [c[0] + ws * 0.45, c[1] - X(4.8)],
      [c[0] + ws * 0.8, c[1] - X(2)], [c[0] + ws * 1.06, c[1] + X(2.6)],
      ...lo, [c[0] - ws * 1.06, c[1] + X(2.6)], [c[0] - ws * 0.8, c[1] - X(2)]]) });
  };

  // ---- the head: egg head pushed forward on a thick neck, heavy brow, a long beard forked in two braids, a low crown
  const head = () => {
    const nk0 = P.start('neck'), nk1 = P.end('neck');
    s.add({ type: 'capsule', name: 'neck', underlay: true, a: nk0, b: nk1, r: X(3.2), r1: X(2.6), mat: skin, shade: 'cyl' });
    const jaw = at('head', 0.15, 1.6, 0), jr = half(3.2, 2.8);
    s.add({ type: 'group', name: 'skull', underlay: true, mat: skin, children: [
      { type: 'ellipse', name: 'jaw', cx: jaw[0], cy: jaw[1], rx: Math.max(X(2.6), jr), ry: X(2.6), shade: 'sphere' },
      { type: 'ellipse', name: 'cranium', cx: cran[0], cy: cran[1], rx: rC * 0.95, ry: rC, shade: 'sphere' },
    ] });
    if (!backView) {
      const b0 = at('head', -0.15, 3), bw = half(3.6, 2.8), fwd = 4.2;
      for (const sg of [-1, 1]) {
        const tip = at('spine', 0.56, fwd + 1.6, sg * 2.6), mid = at('spine', 0.8, fwd + 1.2, sg * 2.4);
        s.add({ type: 'capsule', name: 'braid', underlay: true, a: mid, b: tip, r: X(1.7), r1: X(1.1), mat: fur, shade: 'cyl' });
        { const q = [mid[0] + (tip[0] - mid[0]) * 0.72, mid[1] + (tip[1] - mid[1]) * 0.72]; s.add({ type: 'ellipse', name: 'braid-ring', underlay: true, cx: q[0], cy: q[1], rx: X(1.6), ry: X(1.0), mat: iron, shade: 'cyl' }); }
      }
      const bm = at('spine', 0.82, fwd + 1);
      s.add({ type: 'path', name: 'beard', underlay: true, mat: fur, shade: 'normal', round: X(1.5), d: smooth([
        [b0[0] - bw - X(0.6), b0[1] - X(1.8)], [b0[0], b0[1] + X(0.2)], [b0[0] + bw + X(0.6), b0[1] - X(1.8)], [bm[0] + bw, bm[1]],
        [bm[0], bm[1] + X(2.2)], [bm[0] - bw, bm[1]]]) });
      const brow = at('head', 0.5, rC / L.k * 0.85, 0);
      s.add({ type: 'ellipse', name: 'brow', cx: brow[0], cy: brow[1], rx: half(3.4, 1.6), ry: X(1.1), mat: skin, shade: 'flat' });
      const nose = at('head', 0.28, rC / L.k * 1.05, 0);
      s.add({ type: 'circle', name: 'nose', cx: nose[0], cy: nose[1], r: X(1.0), mat: skin, shade: 'flat' });
    } else {
      // from behind: hair over the nape and two long braids hanging down the cloak
      const hb = at('head', 0.35, -0.8);
      s.add({ type: 'ellipse', name: 'back-hair', underlay: true, cx: hb[0], cy: hb[1], rx: rC * 0.92, ry: rC * 0.75, mat: fur, shade: 'normal' });
      for (const sg of [-1, 1]) {
        const a = at('head', 0.1, -2, sg * 2), b = at('spine', 0.55, -6.2, sg * 3.2 + wob * 0.4);
        s.add({ type: 'capsule', name: 'braid', underlay: true, a, b, r: X(1.5), r1: X(1.0), mat: fur, shade: 'cyl' });
        { const q = [a[0] + (b[0] - a[0]) * 0.8, a[1] + (b[1] - a[1]) * 0.8]; s.add({ type: 'ellipse', name: 'braid-ring', underlay: true, cx: q[0], cy: q[1], rx: X(1.6), ry: X(1.0), mat: iron, shade: 'cyl' }); }
      }
    }
    // the crown: a low iron band round the brow with five blunt points, the middle tallest
    const cw = rC * 1.0, by = cran[1] - rC * 0.72, bh = X(2.6), hts = [2.6, 3.6, 5, 3.6, 2.6].map(X);
    const xs = [-1, -0.5, 0, 0.5, 1].map(f => cran[0] + f * cw * (profile ? 0.75 : 0.85));
    const crown = [[cran[0] - cw, by + bh]];
    xs.forEach((x, i) => {
      if (i) { const g = (xs[i - 1] + x) / 2; crown.push([g, by + X(0.3)]); }
      crown.push([x - X(0.7), by - hts[i] + X(0.6)], [x, by - hts[i]], [x + X(0.7), by - hts[i] + X(0.6)]);
    });
    crown.push([cran[0] + cw, by + bh]);
    s.add({ type: 'path', name: 'crown', underlay: true, mat: iron, shade: 'bevel', d: poly(crown) });
  };

  // ---- draw order, far to near
  const legNames = P.far(['legL_up', 'legR_up']), armNames = P.far(['armL_up', 'armR_up']).map(n => n[3]);
  const hammerFar = P.depth('armR_lo') < P.depth('spine');
  if (!backView) cloak();
  if (hammerFar) hammer();
  if (armNames[0] === 'R' || backView) arm(armNames[0]);
  legs(legNames);
  torso();
  if (backView) cloak();
  if (armNames[0] !== 'R' && !backView) arm(armNames[0]);
  mantle();
  head();
  if (!hammerFar) hammer();
  arm(armNames[1]);
  void sx;

  // ---- decoration (S2): textures, small marks, the glowing runes
  const pr = ctx.lib.proc(s)
    .add('materialNoise', { part: ['mantle', 'beard', 'back-hair'], amount: 0.34, scale: 1.6, octaves: 2 })
    .add('pattern', { part: 'kilt', type: 'stripes', axis: 'y', period: 4, step: 1 })
    .add('pattern', { part: 'bracer', type: 'stripes', axis: 'x', period: 3, step: 1 })
    .add('pattern', { part: 'belt', type: 'rivets', period: 4, offset: 1, step: -1 })
    .add('ao', { part: ['tunic', 'kilt', 'cloak', 'belly', 'upper-arm', 'thigh', 'neck'] })
    .add('rimLight', { part: ['crown', 'hammer-head', 'hammer-face', 'pauldron'] });
  if (!backView) {
    // deep-set eyes in the shadow of the brow
    const e = [-1, 1].map(sg => at('head', 0.4, rC / L.k * 0.92, sg * 1.5));
    pr.add('decal', { name: 'eyes', part: ['cranium', 'jaw', 'skull', 'brow', 'nose'], mat: 'skin', band: 2, shape: e.map(q => ({ type: 'rect', x: q[0] - X(0.6), y: q[1] - X(0.35), w: X(1.2), h: X(0.7) })) });
    const b = at('spine', 0.06, 10.2);
    pr.add('decal', { name: 'buckle', part: 'belt', mat: 'metal', band: 0, shape: { type: 'rect', x: b[0] - X(1.7), y: b[1] - X(1.7), w: X(3.4), h: X(3.4) } });
  } else {
    // a stitched anvil, the hold's sign, high on the cloak's back
    const c = at('spine', 0.3, -5.6, ctx.facing === 'n' ? 4.6 : -4.6), A = [[-4.4, -2.2], [3.4, -2.2], [3.4, -0.6], [1.4, 0.2], [1.4, 1.4], [2.8, 2.6], [-2.8, 2.6], [-1.4, 1.4], [-1.4, 0.2], [-2.6, -0.6], [-4.4, -1.4]];
    pr.add('decal', { name: 'sigil', part: ['cloak', 'cloak-fold'], mat: 'leather', band: 0, shape: { type: 'poly', pts: A.map(([x, y]) => [c[0] + X(x * 0.8), c[1] + X(y * 0.8)]) } });
  }
  pr.add('decal', { name: 'runes', part: 'hammer-face', mat: 'glow', band: 1, shape: runes.filter(r => r.t === 'stroke').map(r => ({ type: 'path', d: r.d })) });
  pr.add('decal', { name: 'runes-bright', part: 'hammer-face', mat: 'glow', band: 0, shape: runes.filter(r => r.t === 'mark').map(r => ({ type: 'path', d: r.d })) });
  return pr.add('groundShadow', {}).render();
}

const smooth = list => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = list.length;
  let d = `M${m(list[n - 1], list[0]).join(' ')}`;
  for (let i = 0; i < n; i++) d += ` Q${list[i].join(' ')} ${m(list[i], list[(i + 1) % n]).join(' ')}`;
  return d + ' Z';
};

export const anchors = ctx => {
  const L = layout(ctx), a = L.rig.anchors(L.P);
  a.head = [Math.round(L.cran[0]), Math.round(L.cran[1])];
  delete a.ground;
  return a;
};
