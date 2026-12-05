// base.v7: the same source as base.v6, recorded under Robert's choice (2026-11-30 20:08 UTC: Robert chose 'Approve all 8' on the wave 6 card: ship base.v6).
// family-h-cap base.v6 (x1, from base.v5, the shape Robert approved on 2026-11-27) — the ONE DECORATED PASS, with the
// outline fix Robert asked for in this pass. Reviewer note (blind 4, own 5): "thin stalk necks with knob heads on a
// round blob read as a plant, fungus or bouquet". Changed:
// - form: the five necks are thick serpent necks (4 px at the shoulder, 3 px under the head) bent in an S (a sine offset
//   across the shoulder-to-head line on top of v5's outward bow), each ending in a WEDGE head (a broad skull tapering to a
//   blunt snout) with its jaws OPEN (wider on the strike); the trunk sits lower and heavier (wider shoulders and hips)
//   on the same four thick legs with the same long tail; the crown is a little lower and tighter so the 3 m height gate
//   holds and the dragon (4 m) stays taller. Rig, frame, ground anchor (row 77) and the animation contract unchanged.
// - decoration: the grass ramp (recolour) stays the whole hide, hand-shaded in the direction's three bands from the
//   up-left light: a lit cap on the back, mid flanks, a darker plated belly with seams; scale rows on the flanks; the tail
//   droops and sweeps low (it jutted straight out like a horn); each head has a lit brow, a darker lower jaw, a dark red mouth
//   (accent) with two pale fangs and a glowing eye (front views); pale claws on the feet; banded tail; procedural ao, a
//   lit-side rim light on the trunk and tail and a ground shadow (no material noise, no rim on the thin necks and legs: both left stray pixels).
// (v5 header) shape draft on the large rig: five separate necks laid out in the body's 3D frame, low trunk, thick legs,
// long tail, 3 m; the rig turned to the iso diagonals (s/w/n/e -> sw/nw/ne/se).
export const meta = { brief: 'family-h-cap', pass: 'x1', notes: 'decorated hydra: five thick S-curved serpent necks with open-jawed wedge heads on a heavy low four-legged trunk with a tail, grass hide hand-shaded, plated belly, scale rows, banded drooping tail, ao + rim light + ground shadow — 3 m', mirror: false, recolour: 'grass' };

// rig height in frame units: the necks and heads rise well above the rig's own head line, so the rig is drawn short
const RIG_H = 23;

// five necks in the body frame [forward, side, up] from the shoulders: root, bend, tip; equal weight, fanned apart.
// `sw` is the S-curve's swing (frame units) across the root-to-head line; its sign alternates so neighbours curl apart.
const NECKS = [
  { root: [1, -6, 0], bend: [2, -19, 6], tip: [4, -17, 14], ph: 0.0, sw: 2.2 },
  { root: [2, -3, 1], bend: [3, -12, 7], tip: [5, -9, 11], ph: 0.4, sw: -1.8 },
  { root: [3, 0, 1.5], bend: [4, 0, 12], tip: [6, 0, 18], ph: 0.8, sw: 2.0 },
  { root: [2, 3, 1], bend: [3, 12, 7], tip: [5, 9, 12], ph: 0.2, sw: 1.8 },
  { root: [1, 6, 0], bend: [2, 19, 6], tip: [4, 17, 13], ph: 0.6, sw: -2.2 },
];
const RIG_FACING = { s: 'sw', w: 'nw', n: 'ne', e: 'se' };

function layout(ctx) {
  const [w, h] = ctx.size, U = v => (v * Math.min(w, h)) / 64, ground = Math.round(h * 0.96);
  const rig = ctx.lib.rigs.body('large', ctx, { facing: RIG_FACING[ctx.facing] ?? ctx.facing, height: U(RIG_H), ground, proportions: { spine: 0.75, tail: 0.8, leg_up: 0.14, leg_lo: 0.13, neck: 0.45 } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, ctx.t), bodyH = U(16), top = bodyH * 0.38;
  const rest = rig.pose('idle', 0), h0 = rest.end('neck'), h1 = P.end('neck'), dv = [(h1[0] - h0[0]) * 0.45, (h1[1] - h0[1]) * 0.6];
  const at = (o, k = 1, wob = [0, 0]) => { const q = P.at('spine', 0.78, U(o[0]), U(o[1]), top + U(o[2])); return [q[0] + dv[0] * k + wob[0], q[1] + dv[1] * k + wob[1]]; };
  const fi = ctx.logical ?? ctx.frame ?? 0;
  const necks = NECKS.map((n, i) => {
    const a = (ctx.state === 'idle' ? fi * 0.5 : ctx.state === 'walk' ? ctx.t : 0) + n.ph;
    const wob = ctx.state === 'attack' ? [0, 0] : [Math.sin(a * Math.PI * 2) * U(1), Math.cos(a * Math.PI * 2) * U(0.6)];
    const lift = Math.max(0, front) * 4, nb = [n.bend[0], n.bend[1], n.bend[2] + lift * 0.6], nt = [n.tip[0], n.tip[1], n.tip[2] + lift];
    const root = at(n.root, 0), bend = at(nb, 0.45, [wob[0] * 0.5, wob[1] * 0.5]), tip = at(nt, 1, wob);
    // the serpent S: v5's outward bow (a quadratic through the bend) plus a full sine swing across the root-to-head
    // line, so the neck leaves the shoulder curling one way and comes up under the head curling back
    const dx = tip[0] - root[0], dy = tip[1] - root[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const curve = [];
    for (let j = 0; j <= 12; j++) {
      const t = j / 12, b = [(1 - t) ** 2 * root[0] + 2 * t * (1 - t) * bend[0] + t * t * tip[0], (1 - t) ** 2 * root[1] + 2 * t * (1 - t) * bend[1] + t * t * tip[1]];
      const o = Math.sin(t * Math.PI * 2) * U(n.sw) * Math.min(1, len / U(14));
      curve.push([b[0] + nx * o, b[1] + ny * o]);
    }
    return { ...n, i, root, bend, curve, tip, z: P.at('spine', 0.78, U(n.tip[0]), U(n.tip[1]), 0)[1] };
  });
  const head = necks[2].tip;
  return { w, h, U, rig, P, sx, front, side, ground, bodyH, top, at, necks, head };
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), c = pal.grass;
  const { U, rig, P: pose, sx, side, front, bodyH } = L, r = U(3.9), R = Math.round;
  const band = b => ({ mat: c, shade: 'flat', band: b });
  const back = front < -0.3, decals = [], marks = [];
  const dots = (pts, part, mat, b, name) => decals.push({ name, part, mat, band: b, shape: pts.map(([x, y]) => ({ type: 'rect', x: R(x), y: R(y), w: 1, h: 1 })) });
  const pieces = [];
  // legs: thick, mid band, the foot a darker pad with two pale claws toward the heading
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const ft = pose.end(`leg${e}_lo`), dir = sx || -1, fx = ft[0] + dir * U(1) * (0.3 + side * 0.7);
    pieces.push({ z: pose.depth(`leg${e}_up`), g: { type: 'group', name: 'legs', underlay: true, children: [
      { type: 'capsule', name: 'leg', a: pose.start(`leg${e}_up`), b: pose.end(`leg${e}_up`), r, r1: r * 0.8, ...band(1) },
      { type: 'capsule', name: 'leg', a: pose.start(`leg${e}_lo`), b: pose.end(`leg${e}_lo`), r: r * 0.8, r1: r * 0.68, ...band(1) },
      { type: 'ellipse', name: 'foot', cx: fx, cy: ft[1] - U(0.5), rx: U(3.2) * (0.7 + side * 0.3), ry: U(1.4), ...band(2) },
    ] } });
    marks.push({ x: R(fx + dir * U(2.2) * (0.7 + side * 0.3)), y: R(ft[1] - U(0.3)) }, { x: R(fx + dir * U(0.8)), y: R(ft[1] - U(0.1)) });
  }
  // the tail: thick at the root, tapering to a point; darker bands across it;
  // it droops from the hips and sweeps low toward the ground instead of jutting straight out like a horn
  const tailAt = u => { const q = pose.at('tail', u); return [q[0], Math.min(L.ground - U(2.5), q[1] + U(6) * u * u)]; };
  const tpts = [0, 0.2, 0.4, 0.6, 0.8, 1].map(tailAt);
  pieces.push({ z: pose.depth('tail') - 0.01, g: { type: 'group', name: 'tail', underlay: true, children: [
    { type: 'tube', name: 'tail', pts: tpts, w: U(7), w1: U(1.4), ...band(1) },
  ] } });
  decals.push({ name: 'tail-bands', part: 'tail', mat: 'grass', band: 2, shape: [0.35, 0.6].map(u => { const q = tailAt(u); return { type: 'ellipse', cx: q[0], cy: q[1], rx: U(1.1), ry: U(1.1) }; }) });
  // the trunk: a low heavy barrel, high and broad at the shoulders where the necks leave it, broad at the hips
  const mid = pose.at('spine', 0.5), sh = pose.at('spine', 0.82, 0, 0, U(1)), hp = pose.at('spine', 0.15);
  const rx = U(15) * (1 - side) + (rig.lengths.spine / 2 + U(4.5)) * side, ry = bodyH / 2;
  const bx = mid[0] + (side > 0.5 ? 0 : sx * U(2)), by = mid[1] + ry * 0.5, brx = rx * 0.62, bry = ry * 0.36;
  pieces.push({ z: 0, g: { type: 'group', name: 'body', underlay: true, children: [
    { type: 'union', name: 'torso', ...band(1), shapes: [
      { type: 'ellipse', cx: mid[0], cy: mid[1], rx, ry },
      { type: 'ellipse', cx: sh[0], cy: sh[1], rx: U(10.5) * (1 - side * 0.3), ry: U(8.5) },
      { type: 'ellipse', cx: hp[0], cy: hp[1], rx: U(9.5) * (1 - side * 0.3), ry: U(7.5) },
    ] },
    // the lit cap on the back (light from up-left)
    { type: 'ellipse', name: 'torso', cx: mid[0] - rx * 0.14, cy: mid[1] - ry * 0.42, rx: rx * 0.72, ry: ry * 0.42, ...band(0) },
    // the plated belly underneath, darker
    ...(back ? [] : [{ type: 'ellipse', name: 'belly', cx: bx, cy: by, rx: brx, ry: bry, ...band(2) }]),
  ] } });
  // belly plate seams (lit lines across the dark belly)
  if (!back) {
    if (side > 0.5) for (let k = -2; k <= 2; k++) dots([[bx + k * brx * 0.25, by - bry * 0.3], [bx + k * brx * 0.25, by + bry * 0.3]], 'belly', 'grass', 1, 'plates');
    else dots([-0.45, -0.15, 0.15, 0.45].map(k => [bx + k * brx, by]), 'belly', 'grass', 1, 'plates');
  }
  // scale rows on the flanks: short dark arcs in two staggered rows
  { const sc = [];
    for (let j = 0; j < 6; j++) for (const row of [0, 1]) {
      const p = pose.at('spine', 0.2 + j * 0.12 + row * 0.06, 0, 0, row ? U(1) : U(3.5));
      sc.push({ type: 'rect', x: R(p[0] + (side > 0.5 ? 0 : (j - 2.5) * U(4) * (1 - side))), y: R(p[1]), w: 2, h: 1 });
    }
    decals.push({ name: 'scales', part: 'torso', mat: 'grass', band: 2, shape: sc }); }
  // five separate serpent necks, each its own inked group with its own open-jawed wedge head
  const fr = ctx.logical ?? ctx.frame ?? 0;
  const gape = ctx.state === 'attack' ? [0.45, 0.75, 1, 0.5][fr % 4] : (ctx.state === 'idle' ? [0.3, 0.38][fr % 2] : 0.32);
  const heading = pose.at('spine', 1)[0] - pose.at('spine', 0)[0];
  const faces = [];
  for (const n of L.necks) {
    const { root, tip, curve } = n, lean = tip[0] - root[0];
    const ux = Math.abs(lean) > U(4) ? Math.sign(lean) : (Math.abs(heading) > 0.5 ? Math.sign(heading) : (sx || -1));
    // the head's frame: f along the snout (a little down), u up out of the skull
    const fl = Math.hypot(1, 0.28), f = [ux / fl, 0.28 / fl], u = ux > 0 ? [f[1], -f[0]] : [-f[1], f[0]];
    const Q = (a, b) => [tip[0] + U(f[0] * a + u[0] * b), tip[1] + U(f[1] * a + u[1] * b)];
    const Ls = 6, ga = gape * 2.8;
    const hinge = Q(-0.2, -0.4);
    const upper = [Q(-2.8, 0.4), Q(-2.0, 2.4), Q(1.0, 2.5), Q(Ls, 0.8), Q(Ls + 0.4, -0.3), Q(0.6, -0.6), hinge];
    const lower = [hinge, Q(Ls * 0.88, -0.9 - ga), Q(Ls * 0.78, -2.0 - ga), Q(0.4, -2.2), Q(-1.8, -0.9)];
    const children = [
      { type: 'tube', name: 'neck', pts: curve, w: U(4.2), w1: U(3.2), ...band(1) },
      { type: 'poly', name: 'mouth', pts: [hinge, Q(Ls + 0.3, -0.3), Q(Ls * 0.88, -0.9 - ga)], mat: pal.accent, shade: 'flat', band: 2 },
      { type: 'poly', name: 'jaw', pts: lower, ...band(2) },
      { type: 'poly', name: 'skull', pts: upper, ...band(1) },
      // the lit brow: the upper back of the skull
      { type: 'poly', name: 'skull', pts: [Q(-2.0, 2.4), Q(1.0, 2.5), Q(Ls * 0.7, 1.2), Q(-0.8, 1.1)], ...band(0) },
    ];
    pieces.push({ z: pose.depth('head') + 0.02 + n.z * 0.01 - (back ? 0.5 : 0), g: { type: 'group', name: `neck${n.i}`, underlay: true, children } });
    if (!back) {
      // two pale fangs at the front of the mouth, an eye on the brow
      const fa = Q(Ls * 0.7, -0.6), fb = Q(Ls * 0.62, -0.9 - ga * 0.8), eye = Q(0.6, 1.2);
      faces.push({ type: 'rect', name: 'fang', x: R(fa[0]), y: R(fa[1]), w: 1, h: 1, color: 'skin.0' });
      if (ga > 1) faces.push({ type: 'rect', name: 'fang', x: R(fb[0]), y: R(fb[1]) - 1, w: 1, h: 1, color: 'skin.0' });
      faces.push({ type: 'rect', name: 'eye', x: R(eye[0]), y: R(eye[1]), w: 1, h: 1, color: 'glow.1' });
    }
  }
  for (const p of pieces.sort((a, b) => a.z - b.z)) s.add(p.g);
  for (const f of faces) s.add(f);
  let p = ctx.lib.proc(s)
    .add('ao', { part: ['torso', 'belly', 'leg', 'tail'] })
    .add('rimLight', { part: ['torso', 'tail'], side: 'lit' });
  decals.push({ name: 'claws', part: 'foot', mat: 'skin', band: 0, shape: marks.map(m => ({ type: 'rect', x: m.x, y: m.y - 1, w: 1, h: 1 })) });
  for (const d of decals) p = p.add('decal', d);
  return p.add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.head.map(Math.round) };
  delete a.tail;
  a.hand = a.head;
  return a;
};
