// family-q base.v5 (u1, from base.v4) — SHAPE DRAFT for Robert's art redo (wave 5): "wolves and hounds: redraw on the
// quadruped rig with the head and legs raised, apart from the lizard". Rebuilt on the shared quadruped rig
// (ctx.lib.rigs.body('quadruped')) instead of beast.v1's creature frame: long straight legs that lift the body high off
// the ground (a lizard is low and splayed; this stands tall), a deep chest and tucked waist, the neck raised steeply
// and the head carried high and level with a long muzzle and two pricked ears, a brush tail hanging down behind.
// Silhouette and form only: flat materials, no proc layers, no finish. One ramp (grass, the recolour ramp) for the
// whole body; the far legs a band darker so the four legs read. Same frame and anchors (ground, head, hand) as base.v4, but the
// ground anchor moves from (16, 34) to (16, 36) so the feet meet the placeholder pivot (row 39; shape-pivot failed at 34). Game facings map to the iso diagonals: s heads down-left, w up-left, n up-right,
// e down-right (rig facings sw, nw, ne, se, with the 2:1 tilt).
// base.v4 (x1) — lean wolf on beast.v1's creature rig. base.v3 (r3) — wedge head, ruff. base.v2 — head raised.
// base.v1 (r1) — wolves, boars and hounds (glyph q, 1.0 m at the head).
export const meta = { brief: 'family-q', pass: 'u1', notes: 'shape draft: tall wolf on the quadruped rig, head and legs raised', mirror: false, recolour: 'grass' };

const GROUND = 36, TILT = 0.5;
const FACE = { s: 'sw', w: 'nw', n: 'ne', e: 'se' };
const PROP = { spine: 1.15, neck: 0.5, head: 0.48, tail: 0.62, leg_up: 0.3, leg_lo: 0.3, barrel: 0.5, legSep: 0.17, hindAt: 0.06, foreAt: 0.94 };

function layout(ctx) {
  const [w] = ctx.size, H = 9.5;
  const rig = ctx.lib.rigs.body('quadruped', ctx, { height: H, proportions: PROP, facing: FACE[ctx.facing] ?? 'sw', tilt: TILT, ground: GROUND });
  // raise the neck and carry the head level; the tail hangs down behind. Same motion as the rig's own clips, offset.
  const tr = (keys, t) => ctx.lib.anim.track(keys, t, { ease: 'inOut' }), t = ctx.t, TAU = Math.PI * 2;
  const ang = {};
  if (ctx.state === 'walk') {
    ang.neck = 76 + 3 * Math.sin((t + 0.25) * TAU); ang.head = -88 - 4 * Math.sin((t + 0.25) * TAU); ang.tail = 228 + 8 * Math.sin((t + 0.1) * TAU);
  } else if (ctx.state === 'attack') {
    const k = tr([[0, 0], [0.3, -0.5], [0.55, 1], [0.85, 0.2], [1, 0]], t);
    ang.neck = 76 - 34 * Math.max(0, k) + 6 * Math.min(0, k); ang.head = -88 + 24 * Math.max(0, k); ang.tail = 222 - 10 * k;
  } else {
    const b = t < 0.5 ? 0 : 1;
    ang.neck = 76 - 3 * b; ang.head = -88 + 3 * b; ang.tail = 228 + 6 * b;
  }
  const P = rig.pose(ctx.state, ctx.t, { angles: ang });
  return { w, H, rig, P };
}

export function render(ctx) {
  const { pal } = ctx.dir, [w, h] = ctx.size, s = ctx.lib.t2.scene(w, h), { H, rig, P } = layout(ctx), c = pal.grass;
  const pieces = [], add = (z, g) => pieces.push({ z, g });
  const X = v => (v * H) / 10;
  // ---- four long straight legs, the far pair a band darker; thigh and forearm thick, the shank thin
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const up = `leg${e}_up`, lo = `leg${e}_lo`, fore = e[0] === 'F', d = P.depth(up);
    const far = d < P.depth(`leg${e[0]}${e[1] === 'L' ? 'R' : 'L'}_up`), band = far ? 2 : 1;
    // the far pair behind the body, the near pair over it
    const z = P.depth('spine') + (far ? -20 : 20) + d * 0.01;
    const a = P.start(up), k = P.end(up), f = P.end(lo);
    add(z, { type: 'group', name: 'legs', underlay: true, children: [
      { type: 'capsule', name: 'leg', a, b: k, r: X(fore ? 1.3 : 1.7), r1: X(1), mat: c, shade: 'flat', band },
      { type: 'capsule', name: 'leg', a: k, b: f, r: X(1), r1: X(0.8), mat: c, shade: 'flat', band },
      { type: 'ellipse', name: 'paw', cx: f[0], cy: f[1] - 0.3, rx: X(1.3), ry: X(0.8), mat: c, shade: 'flat', band },
    ] });
  }
  // ---- the brush tail: thick at the root, hanging down behind the rump
  const t0 = P.start('tail'), t1 = P.at('tail', 0.55), t2 = P.end('tail');
  add(P.depth('tail') - 0.01, { type: 'group', name: 'tail', underlay: true, children: [
    { type: 'tube', name: 'tail', pts: [t0, t1, t2], w: X(2.2), w1: X(1.6), mat: c, shade: 'flat', band: 1 },
  ] });
  // ---- the body: a deep chest, a tucked waist and a rump, one mass along the spine, raised high on the legs
  const chest = P.at('spine', 0.82, 0, 0, -X(0.6)), rump = P.at('spine', 0.1, 0, 0, X(0.3)), waist = P.at('spine', 0.45, 0, 0, X(0.4));
  add(P.depth('spine'), { type: 'group', name: 'body', underlay: true, children: [
    { type: 'capsule', name: 'body', a: rump, b: waist, r: X(2.6), r1: X(2.2), mat: c, shade: 'flat', band: 1 },
    { type: 'capsule', name: 'body', a: waist, b: chest, r: X(2.2), r1: X(3.2), mat: c, shade: 'flat', band: 1 },
    { type: 'circle', name: 'body', cx: rump[0], cy: rump[1], r: X(2.7), mat: c, shade: 'flat', band: 1 },
    { type: 'circle', name: 'body', cx: chest[0], cy: chest[1], r: X(3.2), mat: c, shade: 'flat', band: 1 },
  ] });
  // ---- the neck: raised steeply from the chest to the head
  const n0 = P.at('neck', 0), n1 = P.end('neck');
  const head0 = P.start('head'), skull = P.at('head', 0.2), nose = P.end('head');
  const hz = P.depth('head') + 0.01;
  add(P.depth('neck') + 0.005, { type: 'group', name: 'neck', underlay: true, children: [
    { type: 'capsule', name: 'neck', a: n0, b: n1, r: X(2.4), r1: X(1.7), mat: c, shade: 'flat', band: 1 },
  ] });
  // ---- the head carried high and level: a skull, a long tapering muzzle, two pricked ears
  const earL = P.at('head', 0.05, 0, -X(1), X(1.4)), earR = P.at('head', 0.05, 0, X(1), X(1.4));
  const ear = (b, side) => {
    const tip = [b[0] + side * 0.3, b[1] - X(3.2)];
    return { type: 'poly', name: 'ear', pts: [[b[0] - X(1.1), b[1] + 0.5], tip, [b[0] + X(1.1), b[1] + 0.5]], mat: c, shade: 'flat', band: 1 };
  };
  add(hz, { type: 'group', name: 'head', underlay: true, children: [
    ear(earL, -1), ear(earR, 1),
    { type: 'circle', name: 'skull', cx: skull[0], cy: skull[1], r: X(2.2), mat: c, shade: 'flat', band: 1 },
    { type: 'capsule', name: 'muzzle', a: head0, b: nose, r: X(1.6), r1: X(0.8), mat: c, shade: 'flat', band: 1 },
  ] });
  for (const p of pieces.sort((a, b) => a.z - b.z)) s.add(p.g);
  return s.render();
}

export const anchors = ctx => {
  const { rig, P } = layout(ctx), r = v => v.map(Math.round);
  return { ground: rig.anchors(P).ground, head: r(P.at('head', 0.2)), hand: r(P.end('head')) };
};
