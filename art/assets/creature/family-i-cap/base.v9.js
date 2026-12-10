// family-i-cap base.v9 (redraw, blind 6 -> 6.5 bar; from base.v8): the cloud reads as eight separate insects in a swirl: the wasps sit on a rising
// spiral (spread out, little overlap, a hole at the centre), each is larger (scale 1.0-1.3), banded with two dark stripes on
// the accent abdomen (two colour planes) and has wings as pale triangles; the 1 px sting, vein and lit pixel are dropped.
export const meta = { brief: 'family-i-cap', pass: 'x1', notes: 'decorated: dark head, accent thorax and abdomen with dark stripes and a highlight, 1 px sting, pale veined wings, denser core', recolour: 'accent' };

// the swarm: each wasp's place in the swarm frame (fw ahead, sd to its right, up above the ground, px), its size
// (1 large, 0.8 small) and a phase so no two beat or drift together
const SWARM = [
  { fw: 3, sd: 2, up: 6, s: 1.30, ph: 0.00 },
  { fw: 0, sd: 7, up: 8, s: 1.15, ph: 0.37 },
  { fw: -5, sd: 4, up: 9, s: 1.00, ph: 0.74 },
  { fw: -5, sd: -6, up: 11, s: 1.30, ph: 0.11 },
  { fw: 1, sd: -11, up: 12, s: 1.15, ph: 0.48 },
  { fw: 8, sd: -3, up: 14, s: 1.00, ph: 0.85 },
  { fw: 6, sd: 11, up: 15, s: 1.30, ph: 0.22 },
  { fw: -4, sd: 14, up: 17, s: 1.15, ph: 0.59 },
];
const FRAMES = { idle: 2, walk: 4, attack: 4 };
const GATHER = { attack: [0.15, 0.4, 1, 0.35] }; // how tightly the cloud draws together (1 at the held contact frame)

function layout(ctx) {
  const [w, h] = ctx.size, ground = h - 6, tilt = 0.5;
  const rig = ctx.lib.rigs.body('flyer', ctx, { ground, height: 8, tilt });
  const P = rig.pose(ctx.state, ctx.t), P0 = rig.pose('idle', 0), b = P.at('body', 0.5), b0 = P0.at('body', 0.5);
  const { sx, front } = rig;
  // the swarm's root on the ground under the cloud: the rig's bob and lunge, centred on the cell in every facing
  const R = [w / 2 + (b[0] - b0[0]), ground + (b[1] - b0[1])];
  const n = FRAMES[ctx.state] ?? 2, f = (ctx.frame ?? 0) % n, gather = GATHER[ctx.state]?.[f] ?? 0;
  // a point in the swarm frame: screen position and depth (toward the viewer)
  const Q = (fw, sd, up) => [R[0] + fw * sx - sd * front, R[1] - up + tilt * (fw * front + sd * sx)];
  const depth = (fw, sd) => fw * front + sd * sx;
  return { w, h, ground, tilt, rig, P, sx, front, R, n, f, gather, Q, depth };
}

// each wasp's place this frame: its own drift (every frame, out of step) and the attack's gathering surge
function place(L, m, i) {
  const a = (L.f / L.n + m.ph) * Math.PI * 2, k = 1 - 0.45 * L.gather;
  const fw = m.fw * k + Math.sin(a) * 0.8 + L.gather * 4, sd = m.sd * k + Math.cos(a + i) * 0.8;
  const up = 6 + (m.up - 6) * (1 - 0.3 * L.gather) + Math.round(Math.sin(a * 2 + i) * 0.8);
  return { fw, sd, up, a };
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), { Q, sx, front, tilt } = L;
  // the heading and the wasp's right on screen (unit-ish), from the rig's facing
  const hd = [sx, tilt * front], rt = [-front, tilt * sx];
  const wasps = SWARM.map((m, i) => ({ m, i, p: place(L, m, i) })).sort((A, B) => L.depth(A.p.fw, A.p.sd) - L.depth(B.p.fw, B.p.sd));
  const along = (c, t, u) => [c[0] + (t[0] - c[0]) * u, c[1] + (t[1] - c[1]) * u];
  // a band across the body at point m: `len` px along the wasp's right, `wd` px along its heading
  const band = (m, len, wd) => ({ type: 'poly', pts: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) =>
    [m[0] + rt[0] * a * len / 2 + hd[0] * b * wd / 2, m[1] + rt[1] * a * len / 2 + hd[1] * b * wd / 2]) });
  for (const { m, i, p } of wasps) {
    const c = Q(p.fw, p.sd, p.up), z = m.s;
    const head = [c[0] + hd[0] * 2.4 * z, c[1] + hd[1] * 2.4 * z];
    const tail = [c[0] - hd[0] * 2.6 * z, c[1] - hd[1] * 2.6 * z + 0.6];
    const sting = [tail[0] - hd[0] * 1.6, tail[1] - hd[1] * 1.6 + 0.3];
    // the wings beat: raised high in a narrow V on the up stroke, spread low and wide on the down stroke
    const upStroke = Math.sin(p.a * 2) > 0, lift = (upStroke ? 3.6 : 1.8) * z, spread = (upStroke ? 1.6 : 3.2) * z;
    const px1 = q => ({ type: 'rect', x: Math.floor(q[0]), y: Math.floor(q[1]), w: 1, h: 1 });
    // each wing a pale membrane with a darker vein pixel near its root, clipped to the wing
    const wings = [-1, 1].map(k => {
      const a = [c[0] + rt[0] * k * 0.4, c[1] - 0.5], b = [c[0] + rt[0] * k * spread - hd[0] * 1.2 * z, c[1] - lift + rt[1] * k * spread];
      const side = [a[0] + hd[0] * 1.6 * z, a[1] + hd[1] * 1.6 * z], back = [a[0] - hd[0] * 1.2 * z, a[1] - hd[1] * 1.2 * z];
      return { type: 'poly', name: `wing${i}_${k}`, pts: [side, back, b], mat: pal.cloth, shade: 'flat', band: 0 };
    });
    // the abdomen: accent (the recolour ramp), banded by one dark stripe, one lit pixel
    const abd = { type: 'capsule', a: c, b: tail, r: 1.9 * z, r1: 1.4 * z };
    const lit = along(c, tail, 0.3);
    const abdomen = { type: 'group', name: `abdomen${i}`, clip: abd, children: [
      { ...abd, name: `abdomenBody${i}`, mat: pal.accent, shade: 'flat', band: 1 },
      ...[0.35, 0.75].map((u, j) => ({ ...band(along(c, tail, u), 6, 0.8), name: `stripe${i}_${j}`, mat: pal.hair, shade: 'flat', band: 2 })),
    ] };
    const body = [
      abdomen,
      { type: 'circle', name: `thorax${i}`, cx: c[0] + hd[0] * 0.6 * z, cy: c[1] + hd[1] * 0.6 * z, r: 1.4 * z, mat: pal.accent, shade: 'flat', band: 1 },
      { type: 'circle', name: `head${i}`, cx: head[0], cy: head[1], r: 1.1 * z, mat: pal.hair, shade: 'flat', band: 2 },
    ];
    // seen from the front the wings rise behind the body; from behind they spread over it
    const children = front >= 0 ? [...wings, ...body] : [...body, ...wings];
    s.add({ type: 'group', name: `wasp${i}`, underlay: true, children });
  }
  // the shadow on the ground under the cloud says it flies
  return ctx.lib.proc(s).add('groundShadow', { cx: L.w / 2, cy: L.ground - 1, rx: 10 }).render();
}

// named points: ground (the cell centre), head at the heart of the cloud, hand at its leading edge (the stings)
export const anchors = ctx => {
  const L = layout(ctx), r = v => v.map(Math.round);
  return { ground: [Math.round(L.w / 2), L.ground], head: r(L.Q(0, 0, 14)), hand: r(L.Q(5 + L.gather * 4, 0, 11)) };
};
