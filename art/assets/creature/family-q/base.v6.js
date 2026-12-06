// family-q base.v6 (x1, from base.v5) — the decorated pass of Robert's wave-5 redo. Two things, as the packet asks:
// 1) The outline, which Robert chose to fix in this pass (blind 5: "reads as a goat or sitting deer, upright and
//    compact, no long muzzle; S/E are a fluffy blob with no snout or legs"). Same quadruped rig, frame, ground anchor
//    (16, 36), anchors (ground, head, hand) and animation contract, but re-proportioned into a long, low-backed dog:
//    a spine half as long again, shorter legs that leave a clear gap under the belly, the neck carried forward at about
//    40 degrees instead of near-vertical, the head level and slightly raised with a long forward muzzle wedge, two
//    pricked ears, and a brush tail held out behind and drooping, so every diagonal facing shows head, legs and tail.
// 2) Decoration: grass stays the recolour ramp and the main body area (mid step); shaded masses (normal on the body,
//    cyl on the legs and tail), a darker saddle along the back and a light muzzle and belly as decals on their
//    parts, a dark nose and one glinting eye, material noise on the coat and a ground shadow.
// base.v5 (u1) — shape draft, tall wolf on the quadruped rig. base.v4 (x1) — lean wolf. base.v3 (r3) — wedge head.
export const meta = { brief: 'family-q', pass: 'x1', notes: 'long low dog body, level head and muzzle, brush tail; fur shading, dark saddle, light muzzle', mirror: false, recolour: 'grass' };

const GROUND = 36, TILT = 0.5;
const FACE = { s: 'sw', w: 'nw', n: 'ne', e: 'se' };
const PROP = { spine: 1.6, neck: 0.42, head: 0.62, tail: 0.75, leg_up: 0.3, leg_lo: 0.3, barrel: 0.5, legSep: 0.2, hindAt: 0.08, foreAt: 0.9 };

function layout(ctx) {
  const [w] = ctx.size, H = 10;
  const rig = ctx.lib.rigs.body('quadruped', ctx, { height: H, proportions: PROP, facing: FACE[ctx.facing] ?? 'sw', tilt: TILT, ground: GROUND });
  // neck forward and up (absolute ~130), head level to slightly raised (~95), tail out behind and drooping (~300)
  const tr = (keys, t) => ctx.lib.anim.track(keys, t, { ease: 'inOut' }), t = ctx.t, TAU = Math.PI * 2;
  // facing away (n, w) the iso tilt already lifts the far end, so the neck is carried lower there to keep the head level
  const ang = {}, NK = rig.front < 0 ? 12 : 40, HD = rig.front < 0 ? -12 : -35;
  if (ctx.state === 'walk') {
    ang.neck = NK + 3 * Math.sin((t + 0.25) * TAU); ang.head = HD - 3 * Math.sin((t + 0.25) * TAU); ang.tail = 212 + 8 * Math.sin((t + 0.1) * TAU);
  } else if (ctx.state === 'attack') {
    const k = tr([[0, 0], [0.3, -0.5], [0.55, 1], [0.85, 0.2], [1, 0]], t);
    ang.neck = NK - 16 * Math.max(0, k) + 8 * Math.min(0, k); ang.head = HD + 12 * Math.max(0, k); ang.tail = 205 - 10 * k;
  } else {
    const b = t < 0.5 ? 0 : 1;
    ang.neck = NK - 3 * b; ang.head = HD + 3 * b; ang.tail = 212 + 6 * b;
  }
  const P = rig.pose(ctx.state, ctx.t, { angles: ang });
  return { w, H, rig, P };
}

export function render(ctx) {
  const { pal } = ctx.dir, [w, h] = ctx.size, s = ctx.lib.t2.scene(w, h), { rig, P } = layout(ctx), c = pal.grass;
  const pieces = [], add = (z, g) => pieces.push({ z, g });
  // ---- four legs: the far pair a band darker; a haunch on the hind legs, a slim shank, a small paw
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const up = `leg${e}_up`, lo = `leg${e}_lo`, fore = e[0] === 'F', d = P.depth(up);
    const far = d < P.depth(`leg${e[0]}${e[1] === 'L' ? 'R' : 'L'}_up`);
    const z = P.depth('spine') + (far ? -20 : 20) + d * 0.01;
    const a = P.start(up), k = P.end(up), f = P.end(lo);
    const legMat = c;
    add(z, { type: 'group', name: 'legs', underlay: true, children: [
      { type: 'capsule', name: 'leg', a, b: k, r: fore ? 1.2 : 1.6, r1: 0.9, mat: legMat, shade: far ? 'flat' : 'cyl', band: 1 },
      { type: 'capsule', name: 'leg', a: k, b: f, r: 0.8, r1: 0.7, mat: legMat, shade: far ? 'flat' : 'cyl', band: 1 },
      { type: 'ellipse', name: 'paw', cx: f[0], cy: f[1] - 0.3, rx: 1.2, ry: 0.7, mat: legMat, shade: 'flat', band: far ? 2 : 1 },
    ] });
  }
  // ---- the brush tail: thick and bushy at the middle, out behind the rump and drooping
  const t0 = P.start('tail'), t1 = P.at('tail', 0.5), t2 = P.end('tail');
  add(P.depth('tail') - 0.01, { type: 'group', name: 'tail', underlay: true, children: [
    { type: 'tube', name: 'tail', pts: [t0, t1, t2], w: 2.2, w1: 1.4, mat: c, shade: 'cyl' },
    { type: 'ellipse', name: 'tail', cx: t1[0], cy: t1[1], rx: 1.6, ry: 1.4, mat: c, shade: 'normal', gain: 0.6 },
  ] });
  // ---- the body: a long low barrel, deep at the chest, tucked at the waist, rounded at the rump
  const chest = P.at('spine', 0.84, 0, 0, -0.4), rump = P.at('spine', 0.1, 0, 0, 0.2), waist = P.at('spine', 0.48, 0, 0, 0.5);
  add(P.depth('spine'), { type: 'group', name: 'body', underlay: true, children: [
    { type: 'capsule', name: 'body', a: rump, b: waist, r: 2.4, r1: 2.0, mat: c, shade: 'normal', gain: 0.6 },
    { type: 'capsule', name: 'body', a: waist, b: chest, r: 2.0, r1: 2.9, mat: c, shade: 'normal', gain: 0.6 },
    { type: 'circle', name: 'body', cx: rump[0], cy: rump[1], r: 2.5, mat: c, shade: 'normal', gain: 0.6 },
    { type: 'circle', name: 'body', cx: chest[0], cy: chest[1], r: 2.9, mat: c, shade: 'normal', gain: 0.6 },
  ] });
  // ---- the neck: forward and up from the chest, a thick ruff
  const n0 = P.at('neck', 0), n1 = P.end('neck');
  add(P.depth('neck') + 0.005, { type: 'group', name: 'neck', underlay: true, children: [
    { type: 'capsule', name: 'neck', a: n0, b: n1, r: 2.4, r1: 1.7, mat: c, shade: 'normal', gain: 0.6 },
  ] });
  // ---- the head, level: a skull, a long tapering muzzle wedge, two pricked ears
  const head0 = P.start('head'), skull = P.at('head', 0.15), snout = P.at('head', 0.55), nose = P.end('head');
  const earL = P.at('head', 0.05, 0, -0.9, 1.3), earR = P.at('head', 0.05, 0, 0.9, 1.3);
  const ear = (b, side) => {
    const tip = [b[0] + side * 0.3, b[1] - 3];
    return { type: 'poly', name: 'ear', pts: [[b[0] - 1, b[1] + 0.5], tip, [b[0] + 1, b[1] + 0.5]], mat: c, shade: 'flat', band: 1 };
  };
  add(P.depth('head') + 0.01, { type: 'group', name: 'head', underlay: true, children: [
    ear(earL, -1), ear(earR, 1),
    { type: 'circle', name: 'skull', cx: skull[0], cy: skull[1], r: 2.0, mat: c, shade: 'sphere' },
    { type: 'capsule', name: 'muzzle', a: head0, b: nose, r: 1.5, r1: 0.7, mat: c, shade: 'normal', gain: 0.6 },
  ] });
  for (const p of pieces.sort((a, b) => a.z - b.z)) s.add(p.g);

  // ---- face details: a dark nose tip and one glinting eye (both only where the head faces the viewer's side)
  const nz = nose.map(Math.round);
  s.add({ type: 'rect', name: 'nosetip', x: nz[0] - (rig.sx < 0 ? 0 : 1), y: nz[1] - 1, w: 1, h: 1, color: 'outline' });
  if (rig.front > -0.5) {
    const eye = P.at('head', 0.28, 0, 0, 0.6).map(Math.round);
    s.add({ type: 'rect', name: 'eye', x: eye[0], y: eye[1], w: 1, h: 1, color: 'accent.1' });
  }

  // ---- markings as decals on their parts: a dark saddle along the back, a light muzzle and belly
  const back = [P.at('spine', 0.1, 0, 0, 1.6), P.at('spine', 0.5, 0, 0, 1.8), P.at('spine', 0.85, 0, 0, 2.2)];
  const saddle = { type: 'poly', pts: [
    [back[0][0], back[0][1] - 2.4], [back[1][0], back[1][1] - 2.2], [back[2][0], back[2][1] - 2.6],
    [back[2][0], back[2][1] - 0.4], [back[1][0], back[1][1] - 0.6], [back[0][0], back[0][1] - 0.4]] };
  const belly = P.at('spine', 0.5, 0, 0, -2.3);
  return ctx.lib.proc(s)
    .add('materialNoise', { part: 'body', amount: 0.08 })
    .add('decal', { name: 'saddle', part: 'body', mat: 'grass', band: 2, shape: saddle })
    .add('decal', { name: 'muzzle', part: 'muzzle', mat: 'grass', band: 0, shape: { type: 'circle', cx: snout[0], cy: snout[1] + 0.8, r: 1.3 } })
    .add('decal', { name: 'belly', part: 'body', mat: 'grass', band: 0, opacity: 0.5, shape: { type: 'ellipse', cx: belly[0], cy: belly[1], rx: 3, ry: 0.8 } })
    .add('groundShadow', {})
    .render();
}

export const anchors = ctx => {
  const { rig, P } = layout(ctx), r = v => v.map(Math.round);
  return { ground: rig.anchors(P).ground, head: r(P.at('head', 0.2)), hand: r(P.end('head')) };
};
