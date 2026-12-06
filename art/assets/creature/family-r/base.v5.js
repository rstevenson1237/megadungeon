// family-r base.v5 (u1, from base.v4) — Robert's redo (wave 5): rats redrawn on the shared quadruped rig
// (`ctx.lib.rigs.body('quadruped')`), as a SHAPE DRAFT: silhouette and form only, flat materials, no decoration.
// What sets the rat apart from the lizard (low, splayed, long thick tail), the wolf (head and legs raised) and the
// bear (heavy, hump): a small hunched body with the rump highest, a pointed wedge snout, two round ears standing
// up behind the head, short tucked legs, and a thin whip tail as long as the body, curving off to one side.
// Kept from base.v4: 32x40 frame, the s / w drawings with e / n mirrored, the ground line, the hair ramp as the
// recoloured body (meta.recolour), the snout, ears, paws and tail in the skin ramp.
export const meta = { brief: 'family-r', pass: 'u1', notes: 'shape draft on the quadruped rig: hunched rump, wedge snout, round ears, thin long tail', mirror: false, recolour: 'hair' };

const isBack = ctx => ctx.facing === 'n' || ctx.facing === 'w';
const isFlipped = ctx => ctx.facing === 'e' || ctx.facing === 'n';
const GROUND = 36;

// The rig turned to the iso views: s heads down-left (yaw -45), w heads up-left (yaw -135); bone lengths fixed.
function layout(ctx) {
  const back = isBack(ctx), H = 6;
  const rig = ctx.lib.rigs.body('quadruped', ctx, {
    facing: back ? 'nw' : 'sw', tilt: 0.5, ground: GROUND, height: H,
    proportions: { spine: 1.6, neck: 0.25, head: 0.75, tail: 0.6, leg_up: 0.12, leg_lo: 0.12, barrel: 0.55, legSep: 0.22, hindAt: 0.12, foreAt: 0.85 },
  });
  // a rat carries its head low and forward: the neck and head lowered from the clip's pose by a fixed offset
  const t = ctx.t ?? 0, A = rig.pose(ctx.state, t).angles;
  const P = rig.pose(ctx.state, t, { angles: { neck: (A.neck ?? 50) - 38, head: (A.head ?? -42) + 22 } });
  return { back, H, rig, P };
}

const hull = pts => {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return [...lo.slice(0, -1), ...hi.slice(0, -1)];
};
const poly = q => `M${q.map(v => `${v[0].toFixed(2)} ${v[1].toFixed(2)}`).join(' L')} Z`;

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), { back, H, rig, P } = layout(ctx);
  const fur = pal.hair, skin = pal.skin, parts = [];
  const put = (z, node) => parts.push({ z, node });
  const sp = rig.lengths.spine;
  // the tail: a thin whip out of the rump, as long as the body, curving to one side (rig tail bone + a swept tip)
  const tw = Math.sin((ctx.t ?? 0) * Math.PI * 2) * (ctx.state === 'walk' ? 1.5 : 0.6);
  const dn = rig.lengths.legBL_up + rig.lengths.legBL_lo + H * 0.55 / 2 - 0.6; // spine height above the ground
  const sd = back ? 1 : -1, t0 = P.at('spine', 0.02, 0, 0, 0), t1 = P.at('spine', 0, -sp * 0.3, sd * 0.6, -dn * 0.7);
  const t2 = P.at('spine', 0, -sp * 0.55, sd * (2 + tw), -dn), t3 = P.at('spine', 0, -sp * 0.7, sd * (4.5 + tw), -dn);
  put(P.depth('tail') - 0.5, { type: 'tube', name: 'tail', mat: skin, shade: 'flat', band: 1, pts: [t0, t1, t2, t3], w: 1.2, w1: 0.5 });
  // short tucked legs on the rig's walking feet
  for (const e of ['BL', 'BR', 'FL', 'FR']) {
    const a = P.start(`leg${e}_up`), b = P.end(`leg${e}_lo`);
    put(P.depth(`leg${e}_up`) - 0.2, { type: 'capsule', name: 'leg', mat: fur, shade: 'flat', band: 2, a, b, r: 0.6 });
  }
  // the body: one hunched teardrop along the spine, the rump highest and roundest, narrowing to the neck
  const cloud = [];
  for (let u = -0.05; u <= 1.02; u += 0.05) {
    const r = H * (u < 0.35 ? 0.42 * Math.sqrt(Math.max(0, 1 - ((0.35 - u) / 0.42) ** 2)) : 0.42 - (u - 0.35) * 0.32);
    const hump = H * 0.12 * Math.sin(Math.min(1, Math.max(0, u / 0.8)) * Math.PI);
    for (let a = 0; a < 360; a += 30) {
      const ca = Math.cos((a * Math.PI) / 180), sa = Math.sin((a * Math.PI) / 180);
      cloud.push(P.at('spine', u, 0, ca * r * 0.9, sa * r * 0.85 + hump));
    }
  }
  put(0, { type: 'path', name: 'body', mat: fur, shade: 'flat', band: 1, d: poly(hull(cloud)) });
  // the head: a wedge from the neck tapering to a pointed snout
  const hc = [];
  for (let u = 0; u <= 1.001; u += 0.1) {
    const r = H * 0.3 * (1 - u) ** 0.9 + 0.2;
    for (let a = 0; a < 360; a += 45) hc.push(P.at('head', u, 0, Math.cos((a * Math.PI) / 180) * r, Math.sin((a * Math.PI) / 180) * r * 0.8));
  }
  for (let u = 0; u <= 1.001; u += 0.25) hc.push(P.at('neck', u, 0, 0, 0));
  const zh = P.depth('head');
  put(zh, { type: 'path', name: 'head', mat: fur, shade: 'flat', band: 1, d: poly(hull(hc)) });
  // the snout tip
  const nz = P.at('head', 1, 0.2, 0, -0.2);
  put(zh + 0.05, { type: 'circle', name: 'nose', mat: skin, shade: 'flat', band: 1, cx: nz[0], cy: nz[1], r: 0.6 });
  // two round ears standing up behind the head, wide apart
  for (const v of [-1, 1]) {
    const ea = P.at('head', 0, 0, v * H * 0.26, H * 0.55);
    put(zh + (back ? 0.1 : -0.1) + v * 0.01, { type: 'circle', name: 'ear', mat: skin, shade: 'flat', band: 1, cx: ea[0], cy: ea[1], r: 0.95 });
  }
  for (const p of parts.sort((a, b) => a.z - b.z)) s.add(p.node);
  if (!back) {
    const e = P.at('head', 0.4, 0, -H * 0.12, H * 0.15);
    s.add({ type: 'rect', name: 'eye', x: Math.round(e[0]), y: Math.round(e[1]), w: 1, h: 1, color: 'outline' });
  }
  // shape draft: no proc layers (the ground shadow comes back with the decoration)
  const g = ctx.lib.proc(s).render();
  return isFlipped(ctx) ? g.flip('x') : g;
}

export const anchors = ctx => {
  const { P } = layout(ctx), [w] = ctx.size, flip = isFlipped(ctx);
  const f = p => [flip ? w - 1 - Math.round(p[0]) : Math.round(p[0]), Math.round(p[1])];
  return { ground: [w / 2, 35], head: f(P.at('head', 0.4)), hand: f(P.end('head')) };
};
