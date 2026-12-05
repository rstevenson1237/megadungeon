// boss-the-gilded-wyrm base.v10 (u, from base.v9) — SHAPE DRAFT, the one outline retry for Robert's redo list, wave 9
// (2026-12-03). v9 scored 5 / 5: at 1x it read as a humped ram / camel / sauropod (tall domed back in the middle third,
// goat horns, thin straight neck, small head, no readable wings; S a hunched blob, N a copy of E; 71 px against 82).
// One thing changes: the silhouette, redrawn LONG AND LOW as a dragon. Flat materials, no proc layers but the ground
// shadow, no decals, no finish. Kept from v9: the tail in view in every facing, the E head held forward, the E attack
// (rear up, then a long low lunge with the jaw open, the tail lashing).
// - Body: three broad masses laid long (chest, waist, haunch), the back line about 10 px lower than v9, on four short
//   bent legs splayed wide (elbows back, knees forward, tapering shins, broad feet).
// - Neck: thick, flowing out of the shoulders in an S (forward and low, up, then forward) into a heavy wedge head with a
//   long snout and a jaw; the horns sweep back but the snout leads.
// - Wings: folded along the back as clear wing shapes: the wrist claw a point above the shoulder, the folded membrane
//   edge (scalloped) trailing back to the hip, so the back reads as wings, not a shell.
// - Dorsal plates: a stepped sawtooth row of flat triangles down the spine (big areas for gold later).
// - Facings: S a true front 3/4 (head forward and down toward the viewer below the shoulder line, both wings on either
//   side, forelegs splayed, the tail curling round the feet); E a 3/4 side view, the tail trailing out behind; N a true
//   rear 3/4 (back, wings and hips toward the viewer, the tail trailing toward the viewer, the head and neck beyond and
//   above the shoulders); W is the renderer's mirror of E.
// The figure is drawn in this file's own view (a yaw per facing and an iso-like downward tilt), at one scale in every
// facing (fitted so the widest facing's reach, the E attack included, stays off the edge columns: about 74 px tall),
// centred on the reach of all its frames, its lowest point on the pivot row.
export const meta = { brief: 'boss-the-gilded-wyrm', pass: 'u', recolour: 'accent', notes: 'shape draft (wave 9 retry): long low dragon on four short splayed legs, thick S neck into a wedge head with a long snout, folded wings with wrist claws over the shoulders, sawtooth dorsal plates, tail in view in every facing, true front and rear 3/4 views, snapping long-reach attack' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'accent' },
  plate: { type: 'swap', options: ['gold', 'metal', 'stone'], default: 'gold' },
};

// this file's view yaw (degrees) per map facing: 0 faces the viewer, 90 faces screen right, 180 faces away. S and E
// are front 3/4 views (left, right), N a rear 3/4 view (right); W is the renderer's mirror of E.
const YAW = { s: -30, e: 42, n: 128, w: -42 };
// how far depth (nearness to the viewer) drops on screen
const TILT = 0.42;
// px per body unit, the same in every facing (capped so the widest facing's reach fits the frame)
const SCALE = 1.5;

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
      { lunge: -0.5, hf: -6, hu: 6, open: 0.3, tail: -3 },
      { lunge: 0.5, hf: 2, hu: -4, open: 0.7, tail: 3 },
      { lunge: 1, hf: 5, hu: -12, open: 1, tail: 6 },
      { lunge: 0.5, hf: 2, hu: -3, open: 0.3, tail: 3 },
    ][frame % 4];
    return { bob: 0, legs, ...A };
  }
  return { bob: (frame % 2) * 0.6, lunge: 0, hf: 0, hu: (frame % 2) * 0.6, open: 0, tail: (frame % 2) * 1, legs };
}

// the neck and head per view: neck points [f, u, r], head height, skull f, snout drop
const HEADS = {
  front: { nk: [[13, 19, 7.5], [18.5, 19.5, 6.6], [22.5, 22, 5.8], [25.5, 25, 5.2], [28, 26.5, 4.8]], hy: 28, hf: 29.5, sd: -2.5 },
  side: { nk: [[13, 19, 7.5], [19.5, 20, 6.6], [24, 24.5, 5.8], [27, 30, 5.2], [30, 34, 4.8]], hy: 36, hf: 33, sd: -1.5 },
  rear: { nk: [[13, 19, 7.5], [18.5, 19.5, 6.6], [22.5, 22.5, 5.8], [25.5, 26, 5.2], [28, 28, 4.8]], hy: 29.5, hf: 30.5, sd: -1.5 },
};
// the tail per view [f, s, u, r]: curled round the feet (front), trailing out and hooking up (side), swept round
// toward the viewer (rear)
const TAILS = {
  front: [[-18, 0, 15, 6.5], [-24, 2, 10, 5.6], [-26, 6, 5.5, 4.8], [-23, 12, 3, 4.1], [-16, 16, 2.4, 3.5], [-7, 19, 2.2, 2.9], [3, 20, 2.2, 2.4], [12, 19, 2.5, 1.9], [19, 16, 3.5, 1.4], [23, 12, 5.5, 0.9]],
  side: [[-18, 0, 15, 6.2], [-24, 0.5, 11, 5], [-29, 1, 7.5, 4.1], [-34, 1.5, 5, 3.4], [-38.5, 2, 4, 2.8], [-42, 2, 4.5, 2.2], [-44, 2, 6.5, 1.7], [-44.5, 1.5, 9, 1.2], [-43.5, 1, 11, 0.8]],
  rear: [[-18, 0, 15, 5.5], [-23.5, -0.5, 11.5, 4.5], [-28, -1, 8.5, 3.7], [-31.5, -1, 6.5, 3], [-34, 0, 6, 2.4], [-35.5, 2, 7, 1.9], [-35.5, 4, 9, 1.5], [-34.5, 5, 11, 1.1], [-33, 5, 13, 0.7]],
};
const VIEW = { s: 'front', e: 'side', n: 'rear', w: 'rear' };

// the figure in body units (one unit = K px): f forward, s to the viewer's side, u up
function figure(facing, state, frame, K = SCALE) {
  const y = ((YAW[facing] ?? YAW.s) * Math.PI) / 180, sn = Math.sin(y), cs = Math.cos(y), vis = -Math.sign(sn) || 1;
  const front = cs > 0, view = VIEW[facing] ?? 'front', Q = pose(state, frame);
  const P = (f, s, u) => { const l = s * vis, d = f * cs - l * sn; return [(f * sn + l * cs) * K, (-u + TILT * d) * K]; };
  const Bd = (f, s, u) => P(f + Q.lunge, s, u + Q.bob);
  const parts = {};
  // body masses: [f, u, r (along), w (across), h (up)]
  parts.body = [[10.5, 16.5, 10, 10.5, 8.5], [0, 15.5, 10.5, 11, 8.5], [-10.5, 16, 10, 11, 8.5]].map(([f, u, r, w, h]) => {
    const rx = Math.hypot(r * sn, w * cs), d = Math.hypot(r * cs, w * sn) * TILT;
    return { c: Bd(f, 0, u), rx: rx * K, ry: Math.hypot(h, d) * K };
  });
  parts.belly = { c: Bd(0, 0, 10), rx: Math.hypot(13 * sn, 6 * cs) * K, ry: 3 * K };
  // the stepped sawtooth dorsal plates: [f, spine u, height]
  parts.plates = [[-24, 19, 3], [-18, 22.5, 4.5], [-11.5, 24, 5.5], [-4.5, 24.2, 6], [2.5, 24.2, 5.5], [9, 23.5, 4.5], [14.5, 22, 3]]
    .map(([f, u, h]) => [Bd(f - 3, 0, u - 1.5), Bd(f + 2.8, 0, u - 1.5), Bd(f + 1.4, 0, u + 0.5), Bd(f - 2, 0, u + h)]);
  // legs: shoulder/hip, elbow/knee, foot (splayed wide)
  parts.legs = ['FL', 'FR', 'BL', 'BR'].map(k => {
    const hind = k[0] === 'B', side = k[1] === 'L' ? 1 : -1, [df, du] = Q.legs[k];
    const f0 = hind ? -11 : 11, top = Bd(f0, side * 7.5, 15);
    const mid = P(f0 + (hind ? 4.5 : -3.5) + df * 0.5 + Q.lunge * 0.7, side * 10.5, 7.5 + du * 0.5 + Q.bob * 0.5);
    const foot = P(f0 + (hind ? -0.5 : 1) + df + Q.lunge * 0.4, side * 12, du + 0.8);
    return { k, hind, near: side > 0, top, mid, foot, footC: P(f0 + (hind ? 1 : 2.5) + df + Q.lunge * 0.4, side * 12.5, du + 1.1) };
  });
  // folded wings: shoulder root, wrist (high over the shoulder), leading edge to the tip over the hip, scalloped
  // trailing edge back; the wrist claw a gold point above
  parts.wings = [1, -1].map(v => {
    const W = (f, s, u) => Bd(f, v * s, u);
    return { near: v > 0,
      pts: [W(13, 8.5, 22), W(10, 10.5, 43), W(2, 11, 36), W(-9, 11, 31), W(-23, 10.5, 23), W(-17, 11.5, 21.5), W(-12, 12, 23.5), W(-6, 12, 20.5), W(-0.5, 12, 22.5), W(5, 11.5, 19.5), W(8.5, 10.5, 21)],
      claw: [W(11.5, 10.5, 42), W(12.5, 10.5, 50), W(8.5, 10.5, 43)] };
  });
  const sw = Q.tail;
  parts.tail = TAILS[view].map(([f, s, u, r], i, a) => {
    const k = i / (a.length - 1), ss = view === 'side' ? s - sw * k * 0.8 : s + sw * k;
    return { p: Bd(f, ss, u), r: r * K, s };
  });
  // the neck: a thick S out of the shoulders — forward and low, up, then forward into the head
  const HD = HEADS[view], hf = Q.hf, hu = Q.hu * (view === 'side' ? 1 : 0.5), H = (f, s, u, k = 1) => Bd(f + hf * k, s, u + hu * k);
  parts.neck = HD.nk.map(([f, u, r], i, a) => ({ p: H(f, 0, u, i / (a.length - 1)), r: r * K }));
  // the wedge head: skull, long snout, jaw (opens on the strike), horns swept back
  const op = Q.open, hy = HD.hy, sd = HD.sd, F = HD.hf;
  parts.skull = { c: H(F, 0, hy), rx: 5.2 * K, ry: 4.2 * K };
  parts.snout = { a: H(F + 0.5, 0, hy + 0.3), b: H(F + 10, 0, hy + sd), r: 4.2 * K, r1: 2.5 * K };
  parts.jaw = { a: H(F - 0.5, 0, hy - 3), b: H(F + 9 - op * 1.5, 0, hy - 3.5 + sd - op * 5.5), r: 2.8 * K, r1: 1.5 * K };
  parts.horns = [1, -1].map(j => ({ far: j < 0, a: H(F - 1.5, j * 2.6, hy + 3), m: H(F - 6, j * 4, hy + 6), b: H(F - 12, j * 5, hy + 8) }));
  parts.eye = H(F + 3, 3, hy + 1.2);
  parts.mouth = H(F + 8.5, 0, hy - 2.5);
  parts.ground = Bd(0, 0, 0);
  return { parts, K, front };
}

// screen points of a figure, for fitting it inside the frame
function extent(fig) {
  const { parts: p, K } = fig, xs = [], ys = [];
  const add = (q, r = 0, ry = r) => { xs.push(q[0] - r, q[0] + r); ys.push(q[1] - ry, q[1] + ry); };
  for (const b of p.body) add(b.c, b.rx, b.ry);
  for (const l of p.legs) { add(l.top, 4 * K); add(l.mid, 3 * K); add(l.footC, 3 * K, 1.4 * K); }
  for (const t of p.tail) add(t.p, t.r);
  for (const n of p.neck) add(n.p, n.r);
  for (const w of p.wings) { for (const q of w.pts) add(q, 1); for (const q of w.claw) add(q, 1); }
  for (const pl of p.plates) for (const q of pl) add(q, 1);
  add(p.skull.c, p.skull.rx, p.skull.ry); add(p.snout.b, p.snout.r1); add(p.jaw.b, p.jaw.r1);
  for (const h of p.horns) add(h.b, 1);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

// one scale for every facing: SCALE, or less if the widest facing's reach (all frames) would not fit the frame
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
    FIT = Math.min(SCALE, (w - 5) / widest);
  }
  return FIT;
}

// the frame shift for a facing: centred on the union of every frame's reach, the idle's lowest point on the pivot row
function shift(ctx) {
  const [w, h] = ctx.size, facing = ctx.facing, K = fitScale(w);
  const [x0, x1] = reach(facing, K);
  const low = Math.max(...[0, 1].map(i => extent(figure(facing, 'idle', i, K)).y1));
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
    { type: 'capsule', name: l.hind ? 'thigh' : 'upper-leg', a: l.top, b: l.mid, r: (l.hind ? 5.8 : 4.8) * K, r1: 2.8 * K, mat: hide, ...flat(l.near ? 1 : 2) },
    { type: 'capsule', name: 'shin', a: l.mid, b: l.foot, r: 2.7 * K, r1: 1.8 * K, mat: hide, ...flat(l.near ? 1 : 2) },
    { type: 'ellipse', name: 'foot', cx: l.footC[0], cy: l.footC[1], rx: 3 * K, ry: 1.3 * K, mat: hide, ...flat(l.near ? 1 : 2) },
  ]);
  const wing = wg => G('wing', [
    { type: 'poly', name: 'wing', pts: wg.pts, mat: pal.leather, ...flat(wg.near ? 1 : 2) },
    { type: 'poly', name: 'wing-claw', pts: wg.claw, mat: gold, ...flat(1) },
  ]);
  const tailSeg = (i0, i1) => { const segs = [];
    for (let i = Math.max(0, i0); i < i1 && i < p.tail.length - 1; i++) segs.push({ type: 'capsule', name: 'tail', a: p.tail[i].p, b: p.tail[i + 1].p, r: p.tail[i].r, r1: p.tail[i + 1].r, mat: hide, ...flat(1) });
    if (segs.length) G('tail', segs); };
  const body = () => G('body', [
    ...p.body.map(b => ({ type: 'ellipse', name: 'torso', cx: b.c[0], cy: b.c[1], rx: b.rx, ry: b.ry, mat: hide, ...flat(1) })),
    { type: 'ellipse', name: 'belly', cx: p.belly.c[0], cy: p.belly.c[1], rx: p.belly.rx, ry: p.belly.ry, mat: pal.skin, ...flat(1) },
  ]);
  const plates = () => G('plates', p.plates.map(q => ({ type: 'poly', name: 'plate', pts: q, mat: gold, ...flat(1) })));
  const horns = far => { const hs = p.horns.filter(h => h.far === far); if (hs.length) G('crown', hs.flatMap(h => [
    { type: 'capsule', name: 'horn', a: h.a, b: h.m, r: 1.7 * K, r1: 1.1 * K, mat: gold, ...flat(far ? 2 : 1) },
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
  const split = p.tail.findIndex(t => t.s >= 10);
  if (front && split < 0) {
    tailSeg(0, p.tail.length); wing(p.wings[1]); far.forEach(leg);
    plates(); body(); wing(p.wings[0]); near.forEach(leg);
    horns(true); neck(); head(); horns(false);
  } else if (front) {
    wing(p.wings[1]); far.forEach(leg); tailSeg(0, split);
    plates(); body(); wing(p.wings[0]); near.forEach(leg); tailSeg(split - 1, p.tail.length);
    horns(true); neck(); head(); horns(false);
  } else {
    horns(true); head(); horns(false); neck();
    far.forEach(leg); wing(p.wings[1]); plates(); body(); wing(p.wings[0]); near.forEach(leg); tailSeg(0, p.tail.length);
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
