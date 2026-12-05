// family-h-cap base.v5 (u1, from base.v4, the version Robert saw) — SHAPE DRAFT for Robert's art redo, wave 6
// ("hydras: Redraw on the large rig with separate necks. Shape gate first."). The one change: the hydra is redrawn on
// the shared large rig (`ctx.lib.rigs.body('large')`, the brief's `body: large`) instead of beast.v1's ground frame,
// at the brief's 3 m (48 px), with its feet on the pivot row. On it: a low heavy trunk on four thick bent legs, a long
// tapering tail, and five SEPARATE necks of equal weight laid out in the body's own 3D frame (forward, side, up) so
// every facing projects the same beast: they leave the shoulders side by side, bow outward and rise into a crown of
// five heads at alternating heights (outer and centre high, inner low), each head looking out the way its neck leans,
// with open sky between the necks. The rig is turned to the iso diagonals (s/w/n/e -> sw/nw/ne/se) for a 3/4 view. Unlike Old Mawkin (one great head, two side
// necks and a stump) no head dominates. Flat materials (one grass band, ink between parts), no proc layers, no finish.
// The ground anchor moves down from row 70 (beast.v1, ground 10) to the rig's ground row 77.
// (v4 header) three necks fanned in S-arcs, bent clawed legs, flat body with a lit rim — on art/lib/beast.v1.js.
export const meta = { brief: 'family-h-cap', pass: 'u1', notes: 'shape draft: hydra on the large rig, five separate necks fanning into a crown of heads, low trunk, thick legs, long tail — 3 m', mirror: false, recolour: 'grass' };

// rig height in frame units: the necks and heads rise well above the rig's own head line, so the rig is drawn short
const RIG_H = 24;

// five necks in the body frame [forward, side, up] from the shoulders: root, bend, tip; equal weight, fanned apart
const NECKS = [
  { root: [1, -5, 0], bend: [2, -20, 7], tip: [4, -18, 15], ph: 0.0 },
  { root: [2, -2.5, 1], bend: [3, -14, 7], tip: [5, -11, 11], ph: 0.4 },
  { root: [3, 0, 1.5], bend: [3, 0, 13], tip: [6, 0, 20], ph: 0.8 },
  { root: [2, 2.5, 1], bend: [3, 14, 7], tip: [5, 11, 12], ph: 0.2 },
  { root: [1, 5, 0], bend: [2, 20, 6], tip: [4, 18, 14], ph: 0.6 },
];
// the game's iso facings are map directions (s = screen down-left, w = up-left, n = up-right, e = down-right): the rig
// is turned to the matching diagonal, so the s/w and n/e facings show a 3/4 turn
const RIG_FACING = { s: 'sw', w: 'nw', n: 'ne', e: 'se' };

function layout(ctx) {
  const [w, h] = ctx.size, U = v => (v * Math.min(w, h)) / 64, ground = Math.round(h * 0.96);
  const rig = ctx.lib.rigs.body('large', ctx, { facing: RIG_FACING[ctx.facing] ?? ctx.facing, height: U(RIG_H), ground, proportions: { spine: 0.75, tail: 0.8, leg_up: 0.14, leg_lo: 0.13, neck: 0.45 } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, ctx.t), bodyH = U(16), top = bodyH * 0.4;
  // every neck follows the rig's own neck: its sway, the walk's bob and the strike, weighted by how far out along the neck
  const rest = rig.pose('idle', 0), h0 = rest.end('neck'), h1 = P.end('neck'), dv = [(h1[0] - h0[0]) * 0.45, (h1[1] - h0[1]) * 0.6]; // the strike reaches 0.45 across (0.6 down) of the rig's neck travel: five necks stay inside the frame
  const at = (o, k = 1, wob = [0, 0]) => { const q = P.at('spine', 0.78, U(o[0]), U(o[1]), top + U(o[2])); return [q[0] + dv[0] * k + wob[0], q[1] + dv[1] * k + wob[1]]; };
  const fi = ctx.logical ?? ctx.frame ?? 0;
  const necks = NECKS.map((n, i) => {
    // idle: the heads weave out of step; walk: each bobs on its own phase; attack: all strike together (the rig's dv)
    const a = (ctx.state === 'idle' ? fi * 0.5 : ctx.state === 'walk' ? ctx.t : 0) + n.ph;
    const wob = ctx.state === 'attack' ? [0, 0] : [Math.sin(a * Math.PI * 2) * U(1), Math.cos(a * Math.PI * 2) * U(0.6)];
    // the neck is a smooth curve out of the shoulder, bowing out through the bend, that rises behind the head and
    // hooks forward and down into the skull (a swan curve, not a rod)
    // seen from the front the crown is lifted clear of the trunk (the iso tilt would sink it into the body's outline)
    const lift = Math.max(0, front) * 5, nb = [n.bend[0], n.bend[1], n.bend[2] + lift * 0.6], nt = [n.tip[0], n.tip[1], n.tip[2] + lift];
    const pr = [nt[0] - 1, nt[1] * 1.05, nt[2] + 2];
    const root = at(n.root, 0), bend = at(nb, 0.45, [wob[0] * 0.5, wob[1] * 0.5]), pre = at(pr, 0.9, wob), tip = at(nt, 1, wob);
    const curve = [];
    for (let j = 0; j <= 8; j++) { const t = j / 8; curve.push([(1 - t) ** 2 * root[0] + 2 * t * (1 - t) * bend[0] + t * t * pre[0], (1 - t) ** 2 * root[1] + 2 * t * (1 - t) * bend[1] + t * t * pre[1]]); }
    curve.push(tip);
    return { ...n, i, root, bend, curve, tip, z: P.at('spine', 0.78, U(n.tip[0]), U(n.tip[1]), 0)[1] };
  });
  const showFace = front > -0.3, hs = U(3.5);
  const head = necks[2].tip;
  return { w, h, U, rig, P, sx, front, side, ground, bodyH, top, at, necks, showFace, hs, head };
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), c = pal.grass;
  const { U, rig, P: pose, sx, side, front, bodyH, hs } = L, r = U(3.6);
  const flat = { mat: c, shade: 'flat', band: 1 };
  const limb = (n, k = 1, k1 = k) => ({ type: 'capsule', a: pose.start(n), b: pose.end(n), r: r * k, r1: r * k1, ...flat });
  const pieces = [];
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const ft = pose.end(`leg${e}_lo`), dir = sx || -1;
    pieces.push({ z: pose.depth(`leg${e}_up`), g: { type: 'group', name: 'legs', underlay: true, children: [
      limb(`leg${e}_up`, 1, 0.8), limb(`leg${e}_lo`, 0.8, 0.65),
      // a broad clawed foot flat on the ground, toes toward the heading
      { type: 'ellipse', cx: ft[0] + dir * U(1) * (0.3 + side * 0.7), cy: ft[1] - U(0.5), rx: U(3) * (0.7 + side * 0.3), ry: U(1.4), ...flat },
    ] } });
  }
  pieces.push({ z: pose.depth('tail') - 0.01, g: { type: 'group', name: 'tail', underlay: true, children: [
    { type: 'capsule', name: 'tail', a: pose.start('tail'), b: pose.at('tail', 0.55), r: U(3.4), r1: U(2.2), ...flat },
    { type: 'capsule', name: 'tail', a: pose.at('tail', 0.55), b: pose.end('tail'), r: U(2.2), r1: U(0.7), ...flat },
  ] } });
  // the trunk: a low heavy barrel, high at the shoulders where the necks leave it, falling to the hips
  const mid = pose.at('spine', 0.5), sh = pose.at('spine', 0.82, 0, 0, U(1.5)), hp = pose.at('spine', 0.15);
  const rx = U(14) * (1 - side) + (rig.lengths.spine / 2 + U(4)) * side, ry = bodyH / 2;
  pieces.push({ z: 0, g: { type: 'group', name: 'body', underlay: true, children: [
    { type: 'union', name: 'torso', ...flat, shapes: [
      { type: 'ellipse', cx: mid[0], cy: mid[1], rx, ry },
      { type: 'ellipse', cx: sh[0], cy: sh[1], rx: U(9.5) * (1 - side * 0.3), ry: U(8) },
      { type: 'ellipse', cx: hp[0], cy: hp[1], rx: U(8.5) * (1 - side * 0.3), ry: U(7) },
    ] },
  ] } });
  // five separate necks, each its own inked group with its own head; sorted so the near side covers the far
  const back = front < -0.3, gape = ctx.state === 'attack' ? [0.3, 0.6, 1, 0.3][(ctx.logical ?? ctx.frame ?? 0) % 4] : 0.1;
  for (const n of L.necks) {
    // each head looks out the way its neck leans (a crown of heads facing every way); the middle one along the heading
    const { root, bend, tip } = n, hx = pose.at('spine', 1)[0] - pose.at('spine', 0)[0], lean = tip[0] - root[0];
    const snoutDir = Math.abs(lean) > U(4) ? Math.sign(lean) : (Math.abs(hx) > 0.5 ? Math.sign(hx) : (sx || -1));
    // the snout is as long as the heading is turned across the screen: short in a 3/4 front, full in profile
    const sl = 0.6 + 1.6 * side * side;
    const head = back
      // from behind: the back of the skull, its snout tapering away along the heading
      ? [
        { type: 'poly', pts: [[tip[0], tip[1] - hs * 0.6], [tip[0] + snoutDir * hs * (sl * 0.8 + 0.2), tip[1] - hs * 0.9], [tip[0], tip[1] + hs * 0.4]], ...flat },
        { type: 'ellipse', cx: tip[0], cy: tip[1], rx: hs * 0.95, ry: hs * 0.75, ...flat },
      ]
      : [
        // a 3/4 front head: the skull, its blunt snout turned down toward the viewer and out the way the neck leans,
        // the lower jaw dropped under it (open wide on the strike)
        { type: 'ellipse', cx: tip[0], cy: tip[1], rx: hs, ry: hs * 0.8, ...flat },
        { type: 'poly', pts: [[tip[0] - snoutDir * hs * 0.5, tip[1] - hs * 0.2], [tip[0] + snoutDir * hs * (0.6 + sl * 0.6), tip[1] + hs * 0.7], [tip[0] - snoutDir * hs * 0.2, tip[1] + hs * 0.9]], ...flat },
        { type: 'poly', pts: [[tip[0] - snoutDir * hs * 0.3, tip[1] + hs * 0.8], [tip[0] + snoutDir * hs * (0.4 + sl * 0.5), tip[1] + hs * (1.1 + gape)], [tip[0] - snoutDir * hs * 0.3, tip[1] + hs * (1.2 + gape * 0.6)]], ...flat },
      ];
    pieces.push({ z: pose.depth('head') + 0.02 + n.z * 0.01 - (back ? 0.5 : 0), g: { type: 'group', name: `neck${n.i}`, underlay: true, children: [
      { type: 'tube', pts: n.curve, w: U(3), w1: U(1.8), ...flat },
      ...head,
    ] } });
  }
  for (const p of pieces.sort((a, b) => a.z - b.z)) s.add(p.g);
  return ctx.lib.proc(s).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.head.map(Math.round) };
  delete a.tail;
  a.hand = a.head;
  return a;
};
