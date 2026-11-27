// family-i-cap base.v5 (u1, from base.v4) — SHAPE DRAFT (shape gate): the user's note (Robert, 2026-11-27, art redo
// wave 5): "Redraw on the flyer rig: a loose cloud of wings over a ground shadow." Silhouette and form only: flat
// materials, no texture, no decals, no finish.
// The swarm is now built on the shared flyer rig (`ctx.lib.rigs.body('flyer')`) in place of the beast.v1 ground frame:
// the rig gives the facing (yaw), the hover bob of its wingbeat and the attack's lunge. On it hangs a loose cloud of
// seven giant wasps in 3D (placed ahead/behind, left/right and up in the swarm's own frame, so each facing projects its
// own cloud), each a striped body (accent, the recolour ramp, kept the dominant area) with a pair of pale wings raised
// in a V that beats every frame, out of step with its neighbours. Gaps between the wasps keep the cloud open, the
// whole cloud floats over its ground shadow, and in the attack it draws together and surges forward.
// Same 32 x 40 frame, ground anchor (16, 34), states, frames and facings as base.v4. Ramps and tokens only (R11).
export const meta = { brief: 'family-i-cap', pass: 'u1', notes: 'shape draft: flyer rig, a loose cloud of seven winged wasps over a ground shadow', recolour: 'accent' };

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
  for (const { m, i, p } of wasps) {
    const c = Q(p.fw, p.sd, p.up), z = m.s;
    const head = [c[0] + hd[0] * 2.4 * z, c[1] + hd[1] * 2.4 * z];
    const tail = [c[0] - hd[0] * 2.6 * z, c[1] - hd[1] * 2.6 * z + 0.6];
    // the wings beat: raised high in a narrow V on the up stroke, spread low and wide on the down stroke
    const upStroke = Math.sin(p.a * 2) > 0, lift = (upStroke ? 3.6 : 1.8) * z, spread = (upStroke ? 1.6 : 3.2) * z;
    const wings = [-1, 1].map(k => ({
      type: 'capsule', name: 'wing', mat: pal.cloth, shade: 'flat', band: 0,
      a: [c[0] + rt[0] * k * 0.6, c[1] - 0.6], b: [c[0] + rt[0] * k * spread - hd[0] * 0.8 * z, c[1] - lift + rt[1] * k * spread], r: 1.1 * z, r1: 0.9 * z,
    }));
    const body = [
      { type: 'capsule', name: 'abdomen', mat: pal.accent, shade: 'flat', band: 1, a: c, b: tail, r: 1.7 * z, r1: 1.2 * z },
      { type: 'circle', name: 'thorax', cx: c[0] + hd[0] * 0.6 * z, cy: c[1] + hd[1] * 0.6 * z, r: 1.4 * z, mat: pal.accent, shade: 'flat', band: 1 },
      { type: 'circle', name: 'head', cx: head[0], cy: head[1], r: 1.1 * z, mat: pal.accent, shade: 'flat', band: 1 },
    ];
    // seen from the front the wings rise behind the body; from behind they spread over it
    const children = front >= 0 ? [...wings, ...body] : [...body, ...wings];
    s.add({ type: 'group', name: `wasp${i}`, underlay: true, children });
  }
  // the shadow on the ground under the cloud says it flies
  return ctx.lib.proc(s).add('groundShadow', { cx: L.w / 2, cy: L.ground - 1, rx: 9 }).render();
}

// named points: ground (the cell centre), head at the heart of the cloud, hand at its leading edge (the stings)
export const anchors = ctx => {
  const L = layout(ctx), r = v => v.map(Math.round);
  return { ground: [Math.round(L.w / 2), L.ground], head: r(L.Q(0, 0, 14)), hand: r(L.Q(5 + L.gather * 4, 0, 11)) };
};
