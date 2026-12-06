// base.v8: the same source as base.v6, recorded under Robert's choice (2026-11-27 16:40 UTC: Robert chose 'Approve 6, keep wolf, bear' on the wave 5 card: ship base.v6).
// family-i-cap base.v6 (x1, from base.v5) — the decorated pass on the shape Robert approved (base.v5, 2026-11-27).
// The silhouette of base.v5 is kept (same flyer rig, cloud layout, wing beat, frames and shadow); for the outline
// reviewer's note ("each wasp is a plain triangle or arrowhead and the red accent competes with the body colour; give
// each insect a 2-3 px body with paired pale wing pixels and a dark stripe, a denser core, a clearer shadow ellipse;
// keep the accent ramp as the main colour and the red only as a small sting or stripe") each wasp is now:
// - a body of three parts read apart: a small dark head (hair, near-black), the thorax and a rounder abdomen in the
//   accent ramp (meta.recolour, still the largest area), lit by one accent.0 highlight pixel on the lit side;
// - a dark stripe (hair.2) across the abdomen, so the body reads banded, not a triangle;
// - a 1 px sting (accent.2) beyond the tail, the only darker red;
// - its paired wings kept pale (cloth.0) with a cloth.1 vein pixel, so each pair reads as two wings.
// The stripe, highlight and vein are anatomy, not marks, so they are shapes clipped to their part (group `clip`), not decals.
// Two small wasps are added inside the cloud for a denser core, and the ground shadow is a little wider (rx 10).
// Ramps and tokens only (R11).
export const meta = { brief: 'family-i-cap', pass: 'x1', notes: 'decorated: dark head, accent thorax and abdomen with dark stripes and a highlight, 1 px sting, pale veined wings, denser core', recolour: 'accent' };

// the swarm: each wasp's place in the swarm frame (fw ahead, sd to its right, up above the ground, px), its size
// (1 large, 0.8 small) and a phase so no two beat or drift together
const SWARM = [
  { fw: 6, sd: -5, up: 8, s: 0.9, ph: 0.0 },
  { fw: 2, sd: 8, up: 10, s: 0.9, ph: 0.45 },
  { fw: -3, sd: -11, up: 13, s: 0.8, ph: 0.8 },
  { fw: -1, sd: 1, up: 15, s: 0.8, ph: 0.2 },
  { fw: -9, sd: 7, up: 14, s: 0.75, ph: 0.65 },
  { fw: -5, sd: -5, up: 19, s: 0.7, ph: 0.35 },
  { fw: 8, sd: 4, up: 20, s: 0.7, ph: 0.9 },
  { fw: 1, sd: -2, up: 12, s: 0.65, ph: 0.55 }, // the denser core
  { fw: -4, sd: 3, up: 10, s: 0.65, ph: 0.1 },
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
      const a = [c[0] + rt[0] * k * 0.6, c[1] - 0.6], b = [c[0] + rt[0] * k * spread - hd[0] * 0.8 * z, c[1] - lift + rt[1] * k * spread];
      const wing = { type: 'capsule', a, b, r: 1.1 * z, r1: 0.9 * z };
      return { type: 'group', name: `wing${i}`, clip: wing, children: [
        { ...wing, name: `membrane${i}`, mat: pal.cloth, shade: 'flat', band: 0 },
        { ...px1(along(a, b, 0.55)), name: `vein${i}`, mat: pal.cloth, shade: 'flat', band: 1 },
      ] };
    });
    // the abdomen: accent (the recolour ramp), banded by one dark stripe, one lit pixel
    const abd = { type: 'capsule', a: c, b: tail, r: 1.8 * z, r1: 1.3 * z };
    const lit = along(c, tail, 0.3);
    const abdomen = { type: 'group', name: `abdomen${i}`, clip: abd, children: [
      { ...abd, name: `abdomenBody${i}`, mat: pal.accent, shade: 'flat', band: 1 },
      ...[0.62].map((u, j) => ({ ...band(along(c, tail, u), 6, 0.8), name: `stripe${i}_${j}`, mat: pal.hair, shade: 'flat', band: 2 })),
      { ...px1([lit[0] - 0.5, lit[1] - 0.6]), name: `lit${i}`, mat: pal.accent, shade: 'flat', band: 0 },
    ] };
    const body = [
      { type: 'line', name: `sting${i}`, x0: tail[0], y0: tail[1], x1: sting[0], y1: sting[1], w: 1, color: 'accent.2' },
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
