// family-y-cap base.v5 (u1, from base.v4, the version the user saw) — ONE change (Robert's note, art redo wave 5):
// redrawn on the shared quadruped rig (`ctx.lib.rigs.body('quadruped')`) at the brief's 1.6 m, as a SHAPE DRAFT
// (silhouette and form only: flat leather bands, no proc layers, no finish, no decals). A heavy cave bear on all fours in
// every state: a short deep barrel on four thick pillar legs, a tall shoulder hump over the forelegs (the highest point,
// so the bear reads apart from the wolf's raised head and the lizard's low splay), the head carried low in front of
// the hump with a blunt snout and two round ears, a stub tail. The attack is the rig's lunge with the head thrust
// forward and the jaw opened. Same 32 x 40 frame and ground anchor as v4; the fur stays the recoloured leather ramp.
export const meta = { brief: 'family-y-cap', pass: 'u1', notes: 'shape draft on the quadruped rig: heavy barrel, pillar legs, tall shoulder hump, low head with snout and round ears, stub tail; leather ramp is the body', mirror: false, recolour: 'leather' };

const GROUND = 3; // px above the frame's bottom: the paws stand on row 37, where v4's lowest pixels were (the shape gate's pivot is row 39)
const SCALE = 0.8; // on all fours the bear stands ~1.1 m at the hump (its 1.6 m is the reared height); keeps the profile inside 32 px

function layout(ctx) {
  const [w, h] = ctx.size, X = v => (v * w * SCALE) / 32, ground = h - GROUND;
  const opts = { height: X(21), ground, proportions: { spine: 0.74, neck: 0.2, head: 0.3, tail: 0.14, leg_up: 0.17, leg_lo: 0.15, barrel: 0.6, legSep: 0.22, hindAt: 0.06, foreAt: 0.86 } };
  const rig = ctx.lib.rigs.body('quadruped', ctx, opts);
  const P0 = rig.pose(ctx.state, ctx.t);
  // the bear carries its head low and forward: the neck bends down from the shoulders, the head levels out
  const P = rig.pose(ctx.state, ctx.t, { angles: { neck: P0.angles.neck - 72, head: P0.angles.head + 58, tail: P0.angles.tail + 40 } });
  const { sx, front, side } = rig, headR = X(3.6), showFace = front > -0.3;
  const skull = P.at('head', 0.35), muzzle = P.at('head', 1, X(0.6), 0, -X(0.4));
  const open = ctx.state === 'attack' && ctx.t > 0.4 && ctx.t < 0.85;
  return { w, h, X, rig, P, sx, front, side, headR, showFace, skull, muzzle, open, ground };
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), c = pal.leather;
  const { X, rig, P, sx, front, side, headR, showFace, skull, muzzle, open } = L;
  const barrel = rig.lengths.spine, deep = X(7);
  const flat = (band) => ({ mat: c, shade: 'flat', band });
  const pieces = [];
  // four thick pillar legs; the far pair a band darker so the near pair reads in front
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const far = P.depth(`leg${e}_up`) < 0, r = X(e[0] === 'F' ? 2.3 : 2.5), foot = P.end(`leg${e}_lo`);
    pieces.push({ z: P.depth(`leg${e}_up`), g: { type: 'group', name: 'legs', underlay: true, children: [
      { type: 'capsule', name: 'leg', a: P.start(`leg${e}_up`), b: P.end(`leg${e}_up`), r: r * 1.15, r1: r, ...flat(far ? 2 : 1) },
      { type: 'capsule', name: 'leg', a: P.end(`leg${e}_up`), b: foot, r, r1: r * 0.9, ...flat(far ? 2 : 1) },
      { type: 'ellipse', name: 'paw', cx: foot[0] + sx * X(0.8), cy: foot[1] - X(0.3), rx: X(2.3) * (0.6 + 0.4 * side) + X(0.6) * (1 - side), ry: X(1.1), ...flat(far ? 2 : 1) },
    ] } });
  }
  pieces.push({ z: P.depth('tail') - 0.01, g: { type: 'group', name: 'tail', underlay: true, children: [
    { type: 'capsule', name: 'tail', a: P.start('tail'), b: P.end('tail'), r: X(1.4), r1: X(1), ...flat(1) },
  ] } });
  // the barrel: a deep, short trunk; the rump rounded at the back, the chest deep at the front
  const rump = P.at('spine', 0.12, 0, 0, X(0.4)), chest = P.at('spine', 0.85, 0, 0, -X(0.2)), mid = P.at('spine', 0.5);
  const long = barrel / 2 + X(1);
  const rx = X(8.6) * (1 - side) + long * side, ry = deep;
  // the shoulder hump: a tall mound over the forelegs, the bear's highest point in every facing
  const hump = P.at('spine', 0.72, 0, 0, deep + X(1.6));
  pieces.push({ z: 0, g: { type: 'group', name: 'body', underlay: true, children: [
    { type: 'ellipse', name: 'rump', cx: rump[0], cy: rump[1], rx: X(8) * (1 - side) + X(5.4) * side, ry: deep * 0.95, ...flat(1) },
    { type: 'ellipse', name: 'torso', cx: mid[0], cy: mid[1], rx, ry, ...flat(1) },
    { type: 'ellipse', name: 'chest', cx: chest[0], cy: chest[1], rx: X(8.6) * (1 - side) + X(5.6) * side, ry: deep * 1.05, ...flat(1) },
    { type: 'ellipse', name: 'hump', cx: hump[0], cy: hump[1], rx: X(7) * (1 - side) + X(4.6) * side, ry: X(4), ...flat(1) },
    { type: 'ellipse', name: 'belly', cx: mid[0], cy: mid[1] + ry * 0.62, rx: rx * 0.72, ry: ry * 0.32, ...flat(2) },
  ] } });
  // the head: broad skull low before the hump, a blunt snout, two round ears on top
  const head = [];
  for (const k of [-1, 1]) {
    const e = P.at('head', 0.1, -X(0.6), k * headR * 0.75, headR * 1.25);
    head.push({ type: 'circle', name: 'ear', cx: e[0], cy: e[1], r: X(2), ...flat(1) });
  }
  head.push({ type: 'circle', name: 'skull', cx: skull[0], cy: skull[1], r: headR, ...flat(1) });
  if (showFace || side > 0.5) {
    const sr = side > 0.5 ? [X(2.6), X(1.8)] : [X(2.1), X(1.6)];
    const mz = side > 0.5 ? muzzle : P.at('head', 0.75, 0, 0, -headR * 0.4);
    head.push({ type: 'ellipse', name: 'snout', cx: mz[0], cy: mz[1], rx: sr[0], ry: sr[1], ...flat(0) });
    if (open) {
      const j = side > 0.5 ? P.at('head', 0.9, 0, 0, -headR * 0.9) : P.at('head', 0.7, 0, 0, -headR * 1.05);
      head.push({ type: 'ellipse', name: 'jaw', cx: j[0], cy: j[1] + X(1), rx: sr[0] * 0.85, ry: X(1.1), ...flat(2) });
    }
  }
  const hz = Math.max(P.depth('head'), P.depth('neck')) + 0.02;
  pieces.push({ z: front > -0.3 ? Math.max(hz, 0.5) : Math.min(hz, -0.5), g: { type: 'group', name: 'head', underlay: true, children: [
    { type: 'capsule', name: 'neck', a: P.start('neck'), b: P.end('neck'), r: X(3.4), r1: X(3), ...flat(1) },
    ...head,
  ] } });
  for (const p of pieces.sort((a, b) => a.z - b.z)) s.add(p.g);
  return s.render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.skull.map(Math.round), hand: L.muzzle.map(Math.round) };
  delete a.tail;
  return a;
};
