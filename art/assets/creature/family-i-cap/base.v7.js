// family-i-cap base.v7 (x2, from base.v6) — the retry after the blind review of base.v6 (6): "the orange-red accent
// outweighs the body so the colour token is not the dominant hue; insects are noisy triangles with stray pixels;
// facings can't be told apart". One change, the wasp itself and where the cloud sits; rig, frame, ground anchor,
// swarm layout, wing beat and animation contract are base.v6's:
// - each wasp is now a fixed pixel figure on whole pixels (no anti-aliased capsules, so no orphan pixels): a solid
//   accent.1 abdomen (3x2 large, 2x2 small) and a 1x2 thorax, the recolour ramp's middle step and by far the largest
//   area; one dark hair.2 stripe column on the large ones; a near-black head pixel; a 1 px accent.2 sting on the large ones;
// - the accent.0 highlight pixels are gone, and the wings are one or two pale cloth.0 pixels (raised pair on the up
//   stroke, spread on the down stroke), so the pale no longer competes with the body;
// - the head sits forward and low (toward the viewer) or forward and high (away), and the whole cloud drifts 3 px along
//   the heading, so the four facings differ in where the cloud leans and which way every wasp points.
// - one of base.v6's two core wasps is dropped so the whole-pixel bodies don't merge into a clump.
// Ramps and tokens only (R11).
export const meta = { brief: 'family-i-cap', pass: 'x2', notes: 'pixel-clean wasps: solid accent body, dark stripe and head, tiny pale wings, cloud drifts toward the facing', recolour: 'accent' };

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
  { fw: 1, sd: -2, up: 12, s: 0.65, ph: 0.55 }, // the core (one small wasp, so the bodies stay apart)
];
const FRAMES = { idle: 2, walk: 4, attack: 4 };
const GATHER = { attack: [0.15, 0.4, 1, 0.35] }; // how tightly the cloud draws together (1 at the held contact frame)

function layout(ctx) {
  const [w, h] = ctx.size, ground = h - 6, tilt = 0.5;
  const rig = ctx.lib.rigs.body('flyer', ctx, { ground, height: 8, tilt });
  const P = rig.pose(ctx.state, ctx.t), P0 = rig.pose('idle', 0), b = P.at('body', 0.5), b0 = P0.at('body', 0.5);
  const { sx, front } = rig;
  // the swarm's root on the ground under the cloud: the rig's bob and lunge, centred on the cell in every facing
  const R = [w / 2 + (b[0] - b0[0]) + 3 * Math.sign(sx), ground + (b[1] - b0[1]) + Math.round(1.5 * Math.sign(front))];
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
  const s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), { Q } = L;
  const dx = Math.sign(L.sx) || 1, toward = L.front >= 0;
  const wasps = SWARM.map((m, i) => ({ m, i, p: place(L, m, i) })).sort((A, B) => L.depth(A.p.fw, A.p.sd) - L.depth(B.p.fw, B.p.sd));
  for (const { m, i, p } of wasps) {
    const c = Q(p.fw, p.sd, p.up), cx = Math.round(c[0]), cy = Math.round(c[1]), big = m.s >= 0.8;
    // one pixel of this wasp at local (x along the heading, y down)
    const px = (x, y, color, name) => ({ type: 'rect', name: `${name}${i}`, x: cx + (dx > 0 ? x : -x), y: cy + y, w: 1, h: 1, color });
    const upStroke = Math.sin(p.a * 2) > 0;
    const kids = [];
    // abdomen and thorax: the recolour ramp, solid
    const ab = big ? [-3, -2, -1] : [-2, -1];
    for (const x of ab) for (const y of [0, 1]) kids.push(px(x, y, big && x === -2 ? 'hair.2' : 'accent.1', `abd${x}_${y}_`));
    kids.push(px(0, 0, 'accent.1', 'thoraxA'), px(0, 1, 'accent.1', 'thoraxB'));
    kids.push(px(1, toward ? 1 : 0, 'hair.2', 'head'));
    if (big) kids.push(px(-4, 1, 'accent.2', 'sting'));
    // wings: pale, tiny; above the body, raised on the up stroke, spread on the down stroke
    const wy = -1;
    if (upStroke) kids.push(px(-1, wy, 'cloth.0', 'wingA'), px(-1, wy - 1, 'cloth.0', 'wingB'));
    else kids.push(px(-2, wy, 'cloth.0', 'wingA'), ...(big ? [px(0, wy, 'cloth.0', 'wingB')] : []));
    s.add({ type: 'group', name: `wasp${i}`, children: kids });
  }
  // the shadow on the ground under the cloud says it flies
  return ctx.lib.proc(s).add('groundShadow', { cx: L.w / 2, cy: L.ground - 1, rx: 10 }).render();
}

// named points: ground (the cell centre), head at the heart of the cloud, hand at its leading edge (the stings)
export const anchors = ctx => {
  const L = layout(ctx), r = v => v.map(Math.round);
  return { ground: [Math.round(L.w / 2), L.ground], head: r(L.Q(0, 0, 14)), hand: r(L.Q(5 + L.gather * 4, 0, 11)) };
};
