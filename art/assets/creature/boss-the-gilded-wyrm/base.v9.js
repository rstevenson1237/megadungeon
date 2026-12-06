// boss-the-gilded-wyrm base.v9 (u, from base.v8) — SHAPE DRAFT redraw for Robert's redo list, wave 9 (2026-12-03):
// "no tail in the S and E facings, a periscope head on a vertical stalk neck, an attack that only bobs; a bigger
// footprint". One thing changes: the silhouette, redrawn as a long-bodied wyrm, wide and low. Flat materials, no proc
// layers but the ground shadow, no decals, no finish.
// - Body: a heavy three-mass body (deep chest, waist, round haunch) on four short bent legs (elbows back, knees
//   forward, tapering shins, broad feet), laid along the iso diagonal so the footprint is wide.
// - Tail: long and tapering, sweeping round into view in EVERY facing — in the front facings (S, E) it curls out on
//   the viewer's side and forward round the feet; in the back facings (N, W) it trails out toward the viewer and hooks.
// - Neck: an S that reaches forward (dips ahead of the chest, rises, then carries the head forward), never a stalk;
//   a broad horned head held forward, level with or just above the shoulders.
// - Wings: small, folded tight along the back, so the body and the hoard-gold read.
// - Gold areas planned big and smooth (gold ramp, flat for now): the horn crown, a row of dorsal plates, the wing claws.
//   The hide (recolour: accent) stays the largest area.
// - Attack: the head draws back and up on the wind-up, then snaps forward and down in a long reach with the jaw open;
//   the body lunges and the tail lashes.
// The figure is drawn in this file's own view (a yaw per facing and a slight downward tilt; W is the renderer's mirror
// of E), at one scale in every facing, centred on the reach of all its frames, feet on the pivot row.
export const meta = { brief: 'boss-the-gilded-wyrm', pass: 'u', recolour: 'accent', notes: 'shape draft (wave 9): long low wyrm on four short bent legs, tail in view in every facing, forward S neck with a broad horned head, small folded wings, gold horns and dorsal plates, snapping long-reach attack' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'accent' },
  plate: { type: 'swap', options: ['gold', 'metal', 'stone'], default: 'gold' },
};

// this file's view yaw (degrees) per map facing: S a front view turned to the left, E a three-quarter side view, N a
// side view turned a little away (the back and the tail toward the viewer); W is the renderer's mirror of E. TILT is how far depth drops on screen.
const YAW = { s: -28, e: 56, n: 114, w: -56 };
const TILT = 0.28;
// px per body unit, the same in every facing
const SCALE = 1.33;

// pose per state and frame: body bob and lunge, head offset (forward, up), jaw opening, tail swing, leg offsets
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
      { lunge: -0.5, hf: -6, hu: 6, open: 0.25, tail: -4 },
      { lunge: 0.5, hf: 3, hu: -6, open: 0.7, tail: 3 },
      { lunge: 1, hf: 5, hu: -15, open: 1, tail: 8 },
      { lunge: 0.5, hf: 2, hu: -4, open: 0.3, tail: 3 },
    ][frame % 4];
    return { bob: 0, legs, ...A };
  }
  return { bob: (frame % 2) * 0.7, lunge: 0, hf: 0, hu: (frame % 2) * 0.7, open: 0, tail: (frame % 2) * 1, legs };
}

// the figure in body units (one unit = K px): f forward, s to the viewer's side, u up
function figure(facing, state, frame, K = SCALE) {
  const y = ((YAW[facing] ?? YAW.s) * Math.PI) / 180, sn = Math.sin(y), cs = Math.cos(y), vis = -Math.sign(sn) || 1;
  const front = cs > 0, Q = pose(state, frame);
  // a body point to screen (before the frame shift): s is toward the viewer's side, depth = nearness to the viewer
  const P = (f, s, u) => { const l = s * vis, d = f * cs - l * sn; return [(f * sn + l * cs) * K, (-u + TILT * d) * K]; };
  const Bd = (f, s, u) => P(f + Q.lunge, s, u + Q.bob);
  const parts = {};
  // body masses: [f, u, r]
  parts.body = [[11, 22, 11.5], [0, 21, 10.5], [-12, 21.5, 10]].map(([f, u, r]) => ({ c: Bd(f, 0, u), r: r * K }));
  parts.belly = { c: Bd(1, 0, 14), rx: 9 * K, ry: 4 * K };
  // dorsal plates along the spine
  parts.plates = [-17, -10, -3, 4, 11].map((f, i) => ({ c: Bd(f, 0, 31 + [2, 4, 5, 4, 2.5][i]), rx: [2.4, 2.9, 3.2, 3, 2.6][i] * K, ry: [2.6, 3.6, 4.2, 3.6, 2.8][i] * K }));
  // legs: shoulder/hip, elbow/knee, foot
  parts.legs = ['FL', 'FR', 'BL', 'BR'].map(k => {
    const hind = k[0] === 'B', side = (k[1] === 'L' ? 1 : -1) * 8, [df, du] = Q.legs[k];
    const f0 = hind ? -12 : 11, top = Bd(f0, side * 0.8, 19);
    const foot = P(f0 + (hind ? -1 : 1) + df + Q.lunge * 0.4, side * 1.05, du);
    const mid = P(f0 + (hind ? 4.5 : -3.5) + df * 0.5 + Q.lunge * 0.7, side * 1.2, 9 + du * 0.5 + Q.bob * 0.5);
    return { k, hind, near: side > 0, top, mid, foot, footC: P(f0 + (hind ? 0.5 : 2.5) + df + Q.lunge * 0.4, side * 1.05, du + 1.2) };
  });
  // folded wings: shoulder root, wrist peak, tip over the haunch, lower edge
  parts.wings = [1, -1].map(v => ({ near: v > 0, pts: [Bd(9, v * 6, 29), Bd(5, v * 7, 39), Bd(-4, v * 7.5, 36), Bd(-17, v * 7, 31), Bd(-9, v * 7.5, 30), Bd(-3, v * 7.5, 27.5), Bd(4, v * 7, 27)],
    claw: Bd(5, v * 7, 39) }));
  // the tail: [f, s, u, r]
  const sw = Q.tail;
  const tl = front
    ? [[-15, 0, 21, 7], [-20, 1.5, 15, 6], [-22, 5, 9, 5], [-21, 10, 5, 4.2], [-16, 14, 3, 3.5], [-8, 17 + sw * 0.3, 2.5, 2.9], [0, 18 + sw * 0.6, 2.5, 2.3], [7, 17 + sw, 3, 1.8], [12, 14.5 + sw, 4.5, 1.3], [14, 12 + sw, 7, 0.9]]
    : [[-15, 0, 21, 6], [-20, 1.5, 15, 5], [-24, 4, 9, 4.2], [-26, 9, 6, 3.5], [-26, 14 + sw * 0.3, 5, 2.9], [-24, 19 + sw * 0.6, 6, 2.3], [-21, 22 + sw, 8.5, 1.7], [-18, 22.5 + sw, 11, 1.2], [-15, 21 + sw, 13, 0.9]];
  parts.tail = tl.map(([f, s, u, r]) => ({ p: Bd(f, s, u), r: r * K, s }));
  // the neck: an S reaching forward from the chest — dips ahead, rises, carries the head forward
  const hf = Q.hf, hu = Q.hu, H = (f, s, u, k = 1) => Bd(f + hf * k, s, u + hu * k);
  parts.neck = [{ p: Bd(15, 0, 25), r: 6.5 }, { p: H(21, 0, 23.5, 0.3), r: 5.6 }, { p: H(24.5, 0, 30, 0.6), r: 4.8 }, { p: H(27, 0, 35.5, 0.85), r: 4.4 }].map(n => ({ ...n, r: n.r * K }));
  // the broad head: skull, snout, jaw (opens on the strike), horn crown swept back and up
  const op = Q.open;
  parts.skull = { c: H(30, 0, 37), rx: 6 * K, ry: 5 * K };
  parts.snout = { a: H(31, 0, 37), b: H(38.5, 0, 35), r: 4.2 * K, r1: 2.6 * K };
  parts.jaw = { a: H(30, 0, 33.5), b: H(37.5 - op * 1.5, 0, 32.5 - op * 6), r: 2.8 * K, r1: 1.6 * K };
  parts.horns = [[1, 1], [-1, 1], [0.5, 0.7], [-0.5, 0.7]].map(([j, t]) => ({ far: j < 0, a: H(28.5, j * 3, 39.5), m: H(25 - 2.5 * t, j * 4.5, 43 + 2.5 * t), b: H(18 - 5 * t, j * 5.5, 45.5 + 3.5 * t) }));
  parts.eye = H(33, 3, 38.5);
  parts.mouth = H(37, 0, 32);
  parts.ground = Bd(0, 0, 0);
  return { parts, K, front };
}

// screen points of a figure, for fitting it inside the frame
function extent(fig) {
  const { parts: p, K } = fig, xs = [], ys = [];
  const add = (q, r = 0, ry = r) => { xs.push(q[0] - r, q[0] + r); ys.push(q[1] - ry, q[1] + ry); };
  for (const b of p.body) add(b.c, b.r);
  for (const l of p.legs) { add(l.top, 4 * K); add(l.mid, 3 * K); add(l.footC, 3 * K, 1.4 * K); }
  for (const t of p.tail) add(t.p, t.r);
  for (const n of p.neck) add(n.p, n.r);
  for (const w of p.wings) for (const q of w.pts) add(q, 1);
  for (const pl of p.plates) add(pl.c, pl.rx, pl.ry);
  add(p.skull.c, p.skull.rx, p.skull.ry); add(p.snout.b, p.snout.r1); add(p.jaw.b, p.jaw.r1);
  for (const h of p.horns) add(h.b, 1);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

// the frame shift for a facing: centred on the union of every frame's reach, feet of the idle rest on the pivot row
function shift(ctx) {
  const [w, h] = ctx.size, facing = ctx.facing;
  const reach = k => { let x0 = Infinity, x1 = -Infinity;
    for (const [st, n] of [['idle', 2], ['walk', 4], ['attack', 4]]) for (let i = 0; i < n; i++) {
      const e = extent(figure(facing, st, i, k)); x0 = Math.min(x0, e.x0); x1 = Math.max(x1, e.x1);
    }
    return [x0, x1]; };
  const K = SCALE, [x0, x1] = reach(K);
  const rest = figure(facing, 'idle', 0, K);
  const low = Math.max(...rest.parts.legs.map(l => l.footC[1] + 1.2 * K));
  return [Math.round(w / 2 - (x0 + x1) / 2), Math.round(h - 1 - low), K];
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size);
  const hide = pal[prm.hide], gold = pal[prm.plate] ?? pal.gold;
  const [dx, dy, KK] = shift(ctx), fig = figure(ctx.facing, ctx.state, ctx.frame ?? 0, KK), { parts: p, K, front } = fig;
  const flat = (b = 1) => ({ shade: 'flat', band: b });
  const kids = [];
  const G = (name, children) => kids.push({ type: 'group', name, underlay: true, children });

  const leg = l => G('leg', [
    { type: 'capsule', name: l.hind ? 'thigh' : 'upper-leg', a: l.top, b: l.mid, r: (l.hind ? 5.6 : 4.6) * K, r1: 2.8 * K, mat: hide, ...flat(l.near ? 1 : 2) },
    { type: 'capsule', name: 'shin', a: l.mid, b: l.foot, r: 2.6 * K, r1: 1.7 * K, mat: hide, ...flat(l.near ? 1 : 2) },
    { type: 'ellipse', name: 'foot', cx: l.footC[0], cy: l.footC[1], rx: 3 * K, ry: 1.3 * K, mat: hide, ...flat(l.near ? 1 : 2) },
  ]);
  const wing = wg => G('wing', [
    { type: 'poly', name: 'wing', pts: wg.pts, mat: pal.leather, ...flat(wg.near ? 1 : 2) },
    { type: 'circle', name: 'wing-claw', cx: wg.claw[0], cy: wg.claw[1], r: 1.4 * K, mat: gold, ...flat(1) },
  ]);
  const tailSeg = (i0, i1) => { const segs = [];
    for (let i = i0; i < i1 && i < p.tail.length - 1; i++) segs.push({ type: 'capsule', name: 'tail', a: p.tail[i].p, b: p.tail[i + 1].p, r: p.tail[i].r, r1: p.tail[i + 1].r, mat: hide, ...flat(1) });
    if (segs.length) G('tail', segs); };
  const body = () => {
    G('body', [
      ...p.body.map(b => ({ type: 'ellipse', name: 'torso', cx: b.c[0], cy: b.c[1], rx: b.r * 1.05, ry: b.r * 0.92, mat: hide, ...flat(1) })),
      { type: 'ellipse', name: 'belly', cx: p.belly.c[0], cy: p.belly.c[1], rx: p.belly.rx, ry: p.belly.ry, mat: pal.skin, ...flat(1) },
    ]);
    G('plates', p.plates.map(q => ({ type: 'ellipse', name: 'plate', cx: q.c[0], cy: q.c[1], rx: q.rx, ry: q.ry, mat: gold, ...flat(1) })));
  };
  const horns = far => { const hs = p.horns.filter(h => h.far === far); if (hs.length) G('crown', hs.flatMap(h => [
    { type: 'capsule', name: 'horn', a: h.a, b: h.m, r: 1.6 * K, r1: 1.1 * K, mat: gold, ...flat(far ? 2 : 1) },
    { type: 'capsule', name: 'horn', a: h.m, b: h.b, r: 1.1 * K, r1: 0.4 * K, mat: gold, ...flat(far ? 2 : 1) }])); };
  const neck = () => G('neck', p.neck.slice(0, -1).map((n, i) => ({ type: 'capsule', name: 'neck', a: n.p, b: p.neck[i + 1].p, r: n.r, r1: p.neck[i + 1].r, mat: hide, ...flat(1) })));
  const head = () => {
    G('jaw', [{ type: 'capsule', name: 'jaw', a: p.jaw.a, b: p.jaw.b, r: p.jaw.r, r1: p.jaw.r1, mat: hide, ...flat(2) }]);
    G('head', [
      { type: 'ellipse', name: 'skull', cx: p.skull.c[0], cy: p.skull.c[1], rx: p.skull.rx, ry: p.skull.ry, mat: hide, ...flat(1) },
      { type: 'capsule', name: 'snout', a: p.snout.a, b: p.snout.b, r: p.snout.r, r1: p.snout.r1, mat: hide, ...flat(1) },
    ]);
  };
  const far = p.legs.filter(l => !l.near), near = p.legs.filter(l => l.near);
  // the tail's split: the part behind the body, and the sweep on the viewer's side in front of it
  const split = p.tail.findIndex(t => t.s >= 10);
  if (front) {
    horns(true); far.forEach(leg); wing(p.wings[1]); tailSeg(0, split);
    body(); wing(p.wings[0]); near.forEach(leg); tailSeg(split - 1, p.tail.length);
    neck(); horns(false); head();
  } else {
    horns(true); head(); horns(false); neck();
    far.forEach(leg); wing(p.wings[1]); body(); wing(p.wings[0]); near.forEach(leg); tailSeg(0, p.tail.length);
  }
  s.add({ type: 'group', name: 'wyrm', translate: [dx, dy], children: kids });
  if (front) {
    const e = p.eye.map(Math.round);
    s.add({ type: 'rect', name: 'eye', x: e[0] + dx, y: e[1] + dy, w: 1, h: 1, color: 'glow.0' });
  }
  return ctx.lib.proc(s).add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const [dx, dy, K] = shift(ctx), { parts: p } = figure(ctx.facing, ctx.state, ctx.frame ?? 0, K);
  const m = q => [Math.round(q[0] + dx), Math.round(q[1] + dy)];
  const ground = m(p.ground); ground[1] = ctx.size[1] - 1;
  return { ground, head: m(p.skull.c), eye: m(p.eye), mouth: m(p.mouth), hand: m(p.mouth) };
};
