// base.v12: the same source as base.v11, recorded under Robert's choice (Robert chose Approve both, clear Mawkin's gate (2026-12-05) and Override the limit, ship all three (2026-12-05)).
// boss-the-gilded-wyrm base.v11 (x1, from base.v10) — the one decorated pass, wave 9 redo (2026-12-05).
// From the outline v10 (Robert's wave 9 card, 2026-12-03; own 5.5, blind 6.5) with the reviewers' outline notes fixed and
// the decoration added. Rig kept: bone lengths, the 96 x 128 frame, the ground anchor and the animation contract.
// Outline fixes:
// - S: the head comes forward and down toward the viewer on a thick neck that rises out of the chest and swings to the
//   viewer's left, so the wedge snout sits clear of the chest; both wings are spread out on either side.
// - N: a true rear 3/4 view (yaw 152): back, both wings, the plate row and the tail toward the camera, the head turned
//   away, up and beyond the shoulders.
// - Dorsal plates: a stepped sawtooth row of overlapping plates down the whole spine, drawn over the back.
// - Wings: a leading-edge arm bone to a gold wrist claw, finger struts and a scalloped membrane edge; the membrane
//   overlaps the back so no pinholes.
// - Attack: the contact frame reaches further (lunge, head and forelegs).
// Decoration: the hide on its recolour ramp (the largest area), curved shading from the upper-left light; membranes a
// step darker than the hide; horns, plates, belly scales and wing claws in gold, the lightest gold only as a glint on
// the horn and plate tips (decals); small amber eye; ground shadow.
export const meta = { brief: 'boss-the-gilded-wyrm', pass: 'x1', recolour: 'accent', notes: 'decorated: long low gilded dragon, head forward on a thick S neck, spread wings with gold wrist claws, gold sawtooth plate row, gold belly scales, glints on horns and plate tips, true front and rear 3/4 views, longer-reach strike' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'accent' },
  plate: { type: 'swap', options: ['gold', 'metal', 'stone'], default: 'gold' },
};

// this file's view yaw (degrees) per map facing: 0 faces the viewer, 90 faces screen right, 180 faces away.
const YAW = { s: -28, e: 36, n: 146, w: -36 };
const TILT = 0.42;
const SCALE = 1.6;
const VIEW = { s: 'front', e: 'side', n: 'rear', w: 'side' };

function pose(state, frame) {
  const legs = { FL: [0, 0], FR: [0, 0], BL: [0, 0], BR: [0, 0] };
  if (state === 'walk') {
    const p = (frame % 4) / 4 * Math.PI * 2;
    for (const [k, ph] of [['FL', 0], ['BR', 0], ['FR', Math.PI], ['BL', Math.PI]]) {
      legs[k] = [3 * Math.sin(p + ph), Math.max(0, 2.4 * Math.cos(p + ph))];
    }
    return { bob: [0, 1, 0, 1][frame % 4] * -0.8, lunge: 0, hf: [0, 0.6, 0, -0.6][frame % 4], hu: [0, -0.6, 0, -0.6][frame % 4], open: 0, tail: [0, 2, 0, -2][frame % 4], legs };
  }
  if (state === 'attack') {
    const A = [
      { lunge: -0.5, hf: -6, hu: 6, open: 0.3, tail: -3, reach: [-1, 1.5] },
      { lunge: 1, hf: 3, hu: -4, open: 0.7, tail: 3, reach: [2, 2.5] },
      { lunge: 2.6, hf: 8.5, hu: -12, open: 1, tail: 6, reach: [5, 1] },
      { lunge: 1, hf: 3, hu: -3, open: 0.3, tail: 3, reach: [1.5, 0] },
    ][frame % 4];
    legs.FL = A.reach; legs.FR = [A.reach[0] * 0.7, A.reach[1] * 0.5];
    return { bob: 0, legs, ...A };
  }
  return { bob: (frame % 2) * 0.6, lunge: 0, hf: 0, hu: (frame % 2) * 0.6, open: 0, tail: (frame % 2) * 1, legs };
}

// neck points [f, s, u, r], skull [f, s, u], snout drop, horn lift
const HEADS = {
  front: { nk: [[11, 0, 19, 7.8], [16, -1.5, 24, 6.8], [21, -3.5, 25.5, 6], [25.5, -5.5, 24, 5.4], [28.5, -6.5, 22, 5]], sk: [30.5, -6.5, 21.5], sd: -2.5 },
  side: { nk: [[12, 0, 19, 7.5], [18.5, 0, 20.5, 6.6], [23, 0, 25, 5.8], [26, 0, 30, 5.2], [29, 0, 34, 4.8]], sk: [32, 0, 36], sd: -1.5 },
  rear: { nk: [[11, 0, 19, 7.5], [16.5, 0, 22.5, 6.6], [20.5, 0, 26, 5.8], [23.5, 0, 28.5, 5.2], [26, 0, 30, 4.8]], sk: [28.5, 0, 31], sd: -1 },
};
const TAILS = {
  front: [[-18, 0, 15, 6.5], [-24, 2, 10, 5.6], [-26, 6, 5.5, 4.8], [-23, 12, 3, 4.1], [-16, 16, 2.4, 3.5], [-7, 19, 2.2, 2.9], [3, 20, 2.2, 2.4], [12, 19, 2.5, 1.9], [19, 16, 3.5, 1.4], [23, 12, 5.5, 0.9]],
  side: [[-18, 0, 15, 6.2], [-23.5, 0.5, 11, 5], [-28, 1, 7.5, 4.1], [-32, 1.5, 5.5, 3.4], [-35, 2, 5.5, 2.8], [-36.5, 2, 6.5, 2.2], [-39, 2, 8, 1.7], [-41, 1.5, 9.8, 1.2], [-42.5, 1, 11.5, 0.8]],
  rear: [[-18, 0, 15, 6.2], [-23.5, -1.5, 10.5, 5.2], [-27, -4.5, 6.5, 4.4], [-28.5, -9, 3.8, 3.7], [-27.5, -14, 2.6, 3.1], [-25, -18, 2.6, 2.5], [-21.5, -20.5, 3.4, 2], [-18, -21.5, 5, 1.5], [-15.5, -21.5, 7, 1]],
};
// wing spread across the body per view (folded on the side view, spread on the front and rear views)
const SPREAD = { front: 1.55, side: 1, rear: 1.8 };

function figure(facing, state, frame, K = SCALE) {
  const y = ((YAW[facing] ?? YAW.s) * Math.PI) / 180, sn = Math.sin(y), cs = Math.cos(y), vis = -Math.sign(sn) || 1;
  const front = cs > 0, view = VIEW[facing] ?? 'front', Q = pose(state, frame);
  const P = (f, s, u) => { const l = s * vis, d = f * cs - l * sn; return [(f * sn + l * cs) * K, (-u + TILT * d) * K]; };
  const Bd = (f, s, u) => P(f + Q.lunge, s, u + Q.bob);
  const parts = { view };
  parts.body = [[10.5, 16.5, 10, 10.5, 8.5], [0, 15.5, 10.5, 11, 8.5], [-10.5, 16, 10, 11, 8.5], [7, 20.5, 8, 8.5, 4.5]].map(([f, u, r, w, h]) => {
    const rx = Math.hypot(r * sn, w * cs), d = Math.hypot(r * cs, w * sn) * TILT;
    return { c: Bd(f, 0, u), rx: rx * K, ry: Math.hypot(h, d) * K };
  });
  // belly scales: a gold band under the body on the viewer's side
  parts.belly = { c: Bd(-1, 3.5, 9.4), rx: Math.hypot(13 * sn, 4 * cs) * K, ry: 2.3 * K };
  // the stepped sawtooth plate row: [f, spine u, height], from the tail root to the neck root, overlapping bases
  parts.plates = [[-25, 17.5, 3.5], [-18.5, 21.5, 5.5], [-12, 23.8, 7.5], [-5.5, 24.6, 8.5], [1, 24.6, 8], [7.5, 24, 6.5], [13.5, 22.5, 4.5]]
    .map(([f, u, h]) => ({ base: [Bd(f - 4.3, 0, u - 2.5), Bd(f + 4.3, 0, u - 2.5)], mid: Bd(f + 2.2, 0, u - 2.5), back: Bd(f + 1.2, 0, u + h * 0.35), tip: Bd(f - 2.4, 0, u + h) }));
  parts.legs = ['FL', 'FR', 'BL', 'BR'].map(k => {
    const hind = k[0] === 'B', side = k[1] === 'L' ? 1 : -1, [df, du] = Q.legs[k];
    const f0 = hind ? -11 : 11, top = Bd(f0, side * 7.5, 15);
    const mid = P(f0 + (hind ? 4.5 : -3.5) + df * 0.5 + Q.lunge * 0.7, side * 10.5, 7.5 + du * 0.5 + Q.bob * 0.5);
    const foot = P(f0 + (hind ? -0.5 : 1) + df + Q.lunge * (hind ? 0.3 : 0.6), side * 12, du + 0.8);
    const footC = P(f0 + (hind ? 1 : 2.5) + df + Q.lunge * (hind ? 0.3 : 0.6), side * 12.5, du + 1.1);
    const toes = [-1, 0, 1].map(t => P(f0 + (hind ? 3.4 : 5) + df + Q.lunge * (hind ? 0.3 : 0.6), side * 12.5 + t * 1.6, du + 0.6));
    return { k, hind, near: side > 0, top, mid, foot, footC, toes };
  });
  // wings: root at the shoulder, arm bone up to the wrist, claw above the wrist, membrane from the wrist back to the tip
  // over the hip and a scalloped trailing edge back to the root; struts from the wrist to the scallop points
  const sp = SPREAD[view];
  parts.wings = [1, -1].map(v => {
    const W = (f, s, u) => Bd(f, v * (8 + (s - 8) * sp), u);
    const root = W(12, 7, 21), wrist = W(9.5, 11, 43), tip = W(-24, 11, 23);
    const lo = view === 'side' ? 3.5 : 0;
    const scal = [W(-17, 11.5, 21 - lo), W(-9, 11.8, 21.5 - lo), W(-1, 11.5, 20 - lo), W(6, 10.5, 19.5 - lo)];
    const valleys = [W(-20, 11.2, 23.5 - lo), W(-13, 11.6, 24.5 - lo), W(-5, 11.6, 24 - lo), W(2.5, 11, 23 - lo)];
    const mem = [root, wrist, W(2, 11.2, 36.5), W(-9, 11.3, 31.5), tip];
    for (let i = 0; i < scal.length; i++) mem.push(valleys[i], scal[i]);
    mem.push(W(10, 9, 20));
    return { near: v > 0, root, wrist, tip, mem, struts: [scal[0], scal[2]],
      arm: [root, W(11.5, 9.5, 33), wrist],
      claw: [W(8.4, 11, 42.5), W(10.5, 11, 49.5), W(11.5, 11, 43.5)] };
  });
  const sw = Q.tail;
  parts.tail = TAILS[view].map(([f, s, u, r], i, a) => {
    const k = i / (a.length - 1), ss = view === 'side' ? s - sw * k * 0.8 : s + sw * k;
    return { p: Bd(f, ss, u), r: r * K, s };
  });
  const HD = HEADS[view], hf = Q.hf, hu = Q.hu * (view === 'side' ? 1 : 0.5), H = (f, s, u, k = 1) => Bd(f + hf * k, s, u + hu * k);
  parts.neck = HD.nk.map(([f, s, u, r], i, a) => ({ p: H(f, s, u, i / (a.length - 1)), r: r * K, under: H(f + r * 0.4, s, u - r * 0.55, i / (a.length - 1)) }));
  const op = Q.open, [F, hs, hy] = HD.sk, sd = HD.sd;
  parts.skull = { c: H(F, hs, hy), rx: 5.2 * K, ry: 4.2 * K };
  parts.snout = { a: H(F + 0.5, hs, hy + 0.3), b: H(F + 10, hs, hy + sd), r: 4.2 * K, r1: 2.5 * K };
  parts.jaw = { a: H(F - 0.5, hs, hy - 3), b: H(F + 9 - op * 1.5, hs, hy - 3.5 + sd - op * 5.5), r: 2.8 * K, r1: 1.5 * K };
  parts.horns = [1, -1].map(j => ({ far: j < 0, a: H(F - 1.5, hs + j * 2.6, hy + 3), m: H(F - 4.5, hs + j * (view === 'side' ? 3 : 4.2), hy + 7.5), b: H(F - 9.5, hs + j * (view === 'side' ? 3.6 : 5), hy + 12) }));
  parts.brow = H(F + 2, hs + 3, hy + 2.6);
  parts.eye = H(F + 3, hs + 3, hy + 1.2);
  parts.nostril = H(F + 9, hs + 1.5, hy + sd + 0.8);
  parts.mouth = H(F + 8.5, hs, hy - 2.5);
  parts.ground = Bd(0, 0, 0);
  return { parts, K, front };
}

function extent(fig) {
  const { parts: p, K } = fig, xs = [], ys = [];
  const add = (q, r = 0, ry = r) => { xs.push(q[0] - r, q[0] + r); ys.push(q[1] - ry, q[1] + ry); };
  for (const b of p.body) add(b.c, b.rx, b.ry);
  for (const l of p.legs) { add(l.top, 4 * K); add(l.mid, 3 * K); add(l.footC, 3 * K, 1.4 * K); for (const t of l.toes) add(t, 1); }
  for (const t of p.tail) add(t.p, t.r);
  for (const n of p.neck) add(n.p, n.r);
  for (const w of p.wings) { for (const q of w.mem) add(q, 1); for (const q of w.claw) add(q, 1); }
  for (const pl of p.plates) add(pl.tip, 1);
  add(p.skull.c, p.skull.rx, p.skull.ry); add(p.snout.b, p.snout.r1); add(p.jaw.b, p.jaw.r1);
  for (const h of p.horns) add(h.b, 1);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

let FIT = null;
function reach(facing, K) {
  let x0 = Infinity, x1 = -Infinity;
  for (const [st, n] of [['idle', 2], ['walk', 4], ['attack', 4]]) for (let i = 0; i < n; i++) {
    const e = extent(figure(facing, st, i, K)); x0 = Math.min(x0, e.x0); x1 = Math.max(x1, e.x1);
  }
  return [x0, x1];
}
function fitScale(w) {
  if (FIT === null) {
    const widest = Math.max(...['s', 'n', 'e'].map(f => { const [a, b] = reach(f, 1); return b - a; }));
    FIT = Math.min(SCALE, (w - 6) / widest);
  }
  return FIT;
}
function shift(ctx) {
  const [w, h] = ctx.size, facing = ctx.facing, K = fitScale(w);
  const [x0, x1] = reach(facing, K);
  const low = Math.max(...[0, 1].map(i => extent(figure(facing, 'idle', i, K)).y1));
  return [Math.round(w / 2 - (x0 + x1) / 2), Math.round(h - 1 - low) + (facing === 's' ? 1 : 0), K];
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size);
  const hide = pal[prm.hide], gold = pal[prm.plate] ?? pal.gold;
  const [dx, dy, KK] = shift(ctx), fig = figure(ctx.facing, ctx.state, ctx.frame ?? 0, KK), { parts: p, K, front } = fig;
  const rear = p.view === 'rear';
  const T = q => [q[0] + dx, q[1] + dy];
  const flat = (b = 1) => ({ shade: 'flat', band: b });
  const round = (r = 4) => ({ shade: 'normal', round: r, gain: 1 });
  const kids = [];
  const G = (name, children) => kids.push({ type: 'group', name, underlay: true, children });

  const leg = l => {
    const sh = l.near ? round(3.5) : flat(2);
    G('leg', [{ type: 'union', name: l.hind ? 'hind-leg' : 'fore-leg', mat: hide, ...sh, shapes: [
      { type: 'capsule', a: l.top, b: l.mid, r: (l.hind ? 5.8 : 4.8) * K, r1: 2.8 * K },
      { type: 'capsule', a: l.mid, b: l.foot, r: 2.7 * K, r1: 1.8 * K },
      { type: 'ellipse', cx: l.footC[0], cy: l.footC[1], rx: 3 * K, ry: 1.3 * K },
    ] }]);
    G('claws', l.toes.map(t => ({ type: 'capsule', name: 'toe-claw', a: [t[0], t[1] - 0.6 * K], b: [t[0] + (l.hind ? 0.4 : 0.8) * K * Math.sign(t[0] - l.footC[0] || 1), t[1] + 0.4 * K], r: 0.55 * K, r1: 0.4 * K, mat: hide, ...flat(2) })));
  };
  const wing = wg => G('wing', [
    { type: 'poly', name: 'membrane', pts: wg.mem, mat: hide, ...flat(2) },
    ...wg.struts.map(q => ({ type: 'capsule', name: 'strut', a: [wg.wrist[0] * 0.75 + q[0] * 0.25, wg.wrist[1] * 0.75 + q[1] * 0.25], b: q, r: 0.5 * K, r1: 0.35 * K, mat: hide, ...flat(1) })),
    { type: 'capsule', name: 'wing-arm', a: wg.arm[0], b: wg.arm[1], r: 2.2 * K, r1: 1.5 * K, mat: hide, ...flat(wg.near ? 1 : 2) },
    { type: 'capsule', name: 'wing-arm', a: wg.arm[1], b: wg.arm[2], r: 1.5 * K, r1: 1.1 * K, mat: hide, ...flat(wg.near ? 1 : 2) },
    { type: 'capsule', name: 'wing-finger', a: wg.wrist, b: wg.tip, r: 0.9 * K, r1: 0.5 * K, mat: hide, ...flat(1) },
    { type: 'poly', name: 'wing-claw', pts: wg.claw, mat: gold, ...flat(1) },
  ]);
  const tailSeg = (i0, i1) => { const segs = [];
    for (let i = Math.max(0, i0); i < i1 && i < p.tail.length - 1; i++) segs.push({ type: 'capsule', a: p.tail[i].p, b: p.tail[i + 1].p, r: p.tail[i].r, r1: p.tail[i + 1].r });
    if (segs.length) G('tail', [{ type: 'union', name: 'tail', mat: hide, ...round(4), shapes: segs }]); };
  const body = () => {
    G('body', [{ type: 'union', name: 'torso', mat: hide, ...round(7), shapes: p.body.map(b => ({ type: 'ellipse', cx: b.c[0], cy: b.c[1], rx: b.rx, ry: b.ry })) }]);
    if (!rear) G('belly', [{ type: 'ellipse', name: 'belly', cx: p.belly.c[0], cy: p.belly.c[1], rx: p.belly.rx, ry: p.belly.ry, mat: gold, ...flat(1) }]);
  };
  const plates = () => { for (const q of p.plates) G('plate', [
    { type: 'poly', name: 'plate', pts: [q.base[0], q.mid, q.tip], mat: gold, ...flat(1) },
    { type: 'poly', name: 'plate', pts: [q.mid, q.base[1], q.back, q.tip], mat: gold, ...flat(2) },
  ]); };
  const horns = far => { const hs = p.horns.filter(h => h.far === far); if (hs.length) G('crown', hs.flatMap(h => [
    { type: 'capsule', name: 'horn', a: h.a, b: h.m, r: 1.8 * K, r1: 1.15 * K, mat: gold, ...flat(far ? 2 : 1) },
    { type: 'capsule', name: 'horn', a: h.m, b: h.b, r: 1.15 * K, r1: 0.4 * K, mat: gold, ...flat(far ? 2 : 1) }])); };
  const neck = () => {
    G('neck', [{ type: 'union', name: 'neck', mat: hide, ...round(5), shapes: p.neck.slice(0, -1).map((n, i) => ({ type: 'capsule', a: n.p, b: p.neck[i + 1].p, r: n.r, r1: p.neck[i + 1].r })) }]);
    if (!rear) kids.push({ type: 'group', name: 'throat', children: p.neck.slice(0, -1).map((n, i) => ({ type: 'capsule', name: 'throat', a: n.under, b: p.neck[i + 1].under, r: n.r * 0.32, r1: p.neck[i + 1].r * 0.32, mat: gold, ...flat(1) })) });
  };
  const head = () => {
    const jaw = { type: 'capsule', name: 'jaw', a: p.jaw.a, b: p.jaw.b, r: p.jaw.r, r1: p.jaw.r1, mat: hide, ...flat(2) };
    const skull = { type: 'ellipse', cx: p.skull.c[0], cy: p.skull.c[1], rx: p.skull.rx, ry: p.skull.ry };
    const snout = { type: 'capsule', a: p.snout.a, b: p.snout.b, r: p.snout.r, r1: p.snout.r1 };
    G('jaw', [jaw]);
    G('head', [{ type: 'union', name: 'skull', mat: hide, ...round(4), shapes: [skull, snout] }]);
  };
  const far = p.legs.filter(l => !l.near), near = p.legs.filter(l => l.near);
  const split = p.tail.findIndex(t => t.s >= 10);
  if (!rear) {
    wing(p.wings[1]); far.forEach(leg);
    if (split < 0) tailSeg(0, p.tail.length); else tailSeg(0, split);
    body(); if (p.view !== 'side') plates(); wing(p.wings[0]); if (p.view === 'side') plates(); near.forEach(leg);
    if (split >= 0) tailSeg(split - 1, p.tail.length);
    horns(true); neck(); head(); horns(false);
  } else {
    neck(); head(); horns(true); horns(false);
    far.forEach(leg); wing(p.wings[1]); body(); plates(); wing(p.wings[0]); near.forEach(leg); tailSeg(0, p.tail.length);
  }
  s.add({ type: 'group', name: 'wyrm', translate: [dx, dy], children: kids });
  if (front) {
    const e = T(p.eye).map(Math.round), b = T(p.brow).map(Math.round), n = T(p.nostril).map(Math.round);
    s.add({ type: 'rect', name: 'brow', x: b[0] - 1, y: b[1], w: 3, h: 1, color: 'outline' });
    s.add({ type: 'rect', name: 'eye', x: e[0], y: e[1], w: 1, h: 1, color: 'gold.1' });
    s.add({ type: 'rect', name: 'nostril', x: n[0], y: n[1], w: 1, h: 1, color: 'outline' });
  }
  let pr = ctx.lib.proc(s);
  // glints: the lightest gold on the plate tips and the horn tips (upper-left of each tip)
  const glint = (q, oy = 1) => { const t = T(q); return { type: 'rect', x: Math.round(t[0]) - 1, y: Math.round(t[1]) + oy, w: 2, h: 2 }; };
  pr = pr.add('decal', { name: 'plate-glint', part: 'plate', mat: prm.plate, band: 0, shape: p.plates.slice(1, 6).map(q => { const a = T(q.tip), b = T(q.base[0]), c = T(q.mid), x = Math.round(a[0] * 0.6 + (b[0] + c[0]) * 0.2), y = Math.round(a[1] * 0.6 + (b[1] + c[1]) * 0.2); return { type: 'rect', x, y: y - 1, w: 1, h: 2 }; }) });
  if (!rear) pr = pr.add('decal', { name: 'horn-glint', part: 'horn', mat: prm.plate, band: 0, shape: p.horns.filter(h => !h.far).map(h => glint(h.m, -1)) });
  // scale rows: short dark gold bars across the gold throat and belly band
  if (!rear) {
    const pts = p.neck.map(n => T(n.under)), ys = pts.map(q => q[1]), xs = pts.map(q => q[0]), r = p.neck[0].r * 0.4, lines = [];
    const x0 = Math.round(Math.min(...xs) - r), x1 = Math.round(Math.max(...xs) + r);
    for (let y = Math.round(Math.min(...ys) - r) + 2; y < Math.max(...ys) + r; y += 3) lines.push({ type: 'rect', x: x0, y, w: x1 - x0, h: 1 });
    pr = pr.add('decal', { name: 'throat-scales', part: 'throat', mat: prm.plate, band: 2, shape: lines });
  }
  return closePinholes(pr.add('groundShadow', {}).render(), ctx.dir.outline);
}

// close pinholes: any small pocket of background fully enclosed by the figure (up to 24 px) is inked with the outline
function closePinholes(g, ink) {
  const { w, h } = g, solid = (x, y) => g.alpha(x, y) === 255, seen = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (solid(x, y) || seen[y * w + x]) continue;
    const q = [[x, y]], comp = []; let open = false; seen[y * w + x] = 1;
    while (q.length) {
      const [a, b] = q.pop(); comp.push([a, b]);
      if (a === 0 || b === 0 || a === w - 1 || b === h - 1) open = true;
      for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
        if (c < 0 || d < 0 || c >= w || d >= h || seen[d * w + c] || solid(c, d)) continue;
        seen[d * w + c] = 1; q.push([c, d]);
      }
    }
    if (!open && comp.length <= 24) for (const [a, b] of comp) { g.clear(a, b); g.set(a, b, ink); }
  }
  return g;
}

export const anchors = ctx => {
  const [dx, dy, K] = shift(ctx), { parts: p } = figure(ctx.facing, ctx.state, ctx.frame ?? 0, K);
  const m = q => [Math.round(q[0] + dx), Math.round(q[1] + dy)];
  const ground = m(p.ground); ground[1] = ctx.size[1] - 1;
  return { ground, head: m(p.skull.c), eye: m(p.eye), mouth: m(p.mouth), hand: m(p.mouth) };
};
