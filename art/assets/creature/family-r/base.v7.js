// base.v7: the same source as base.v6, recorded under Robert's choice (2026-11-27 17:14 UTC: Robert chose 'Approve the rat' (base.v6) on the wave 5 rat card).
// family-r base.v6 (x1, from base.v5, the shape Robert approved 2026-11-27) — the one decorated pass. Outline notes first:
// the feet stand on the pivot (rig ground 36 -> 38, ground anchor follows, so the rat sits where it did on its cell);
// the S/E tail is one connected whip out of the rump (thicker at the root, more points); in S/E the head is no longer
// lowered to the floor (neck and head keep the clip's pose there), so the snout stands out with the nose at its tip, the
// ears stand on the head and the snout is a little longer, so the front views read as a rat, not a lump; in W/N the ears sit lower and smaller (round rat
// ears, not a rabbit's). Decoration: the hair ramp stays the flat mid-tone body (the recoloured ramp), a
// lit sheen along the back and a lit crown on the head as decals (hair.0), pink (skin) ears with a darker inner ear
// decal, pink nose, paws and tail, a dark eye, material noise on the fur and the ground shadow back.
// family-r base.v5 (u1, from base.v4) — Robert's redo (wave 5): rats redrawn on the shared quadruped rig
// (`ctx.lib.rigs.body('quadruped')`), as a SHAPE DRAFT: silhouette and form only, flat materials, no decoration.
// What sets the rat apart from the lizard (low, splayed, long thick tail), the wolf (head and legs raised) and the
// bear (heavy, hump): a small hunched body with the rump highest, a pointed wedge snout, two round ears standing
// up behind the head, short tucked legs, and a thin whip tail as long as the body, curving off to one side.
// Kept from base.v4: 32x40 frame, the s / w drawings with e / n mirrored, the ground line, the hair ramp as the
// recoloured body (meta.recolour), the snout, ears, paws and tail in the skin ramp.
export const meta = { brief: 'family-r', pass: 'x1', notes: 'decorated: feet on the pivot, joined tail, raised ears and snout in S/E, shaded fur, belly and dorsal decals, pink ears, nose, paws and tail, dark eye, ground shadow', mirror: false, recolour: 'hair' };

const isBack = ctx => ctx.facing === 'n' || ctx.facing === 'w';
const isFlipped = ctx => ctx.facing === 'e' || ctx.facing === 'n';
const GROUND = 38;

// The rig turned to the iso views: s heads down-left (yaw -45), w heads up-left (yaw -135); bone lengths fixed.
function layout(ctx) {
  const back = isBack(ctx), H = 6;
  const rig = ctx.lib.rigs.body('quadruped', ctx, {
    facing: back ? 'nw' : 'sw', tilt: 0.5, ground: GROUND, height: H,
    proportions: { spine: 1.6, neck: 0.25, head: 0.75, tail: 0.6, leg_up: 0.12, leg_lo: 0.12, barrel: 0.55, legSep: 0.22, hindAt: 0.12, foreAt: 0.85 },
  });
  // a rat carries its head low and forward: the neck and head lowered from the clip's pose by a fixed offset
  const t = ctx.t ?? 0, A = rig.pose(ctx.state, t).angles;
  // v6: in S/E the head is lowered less, so the snout stands off the ground and the ears sit on the head
  const dN = back ? 38 : 0, dH = back ? 22 : 0;
  const P = rig.pose(ctx.state, t, { angles: { neck: (A.neck ?? 50) - dN, head: (A.head ?? -42) + dH } });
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
  // the tail: a whip out of the rump, as long as the body, curving to one side; v6: thicker at the root and sampled
  // densely so it stays one connected line (the S/E tail was a detached dash)
  const tw = Math.sin((ctx.t ?? 0) * Math.PI * 2) * (ctx.state === 'walk' ? 1.5 : 0.6);
  const dn = rig.lengths.legBL_up + rig.lengths.legBL_lo + H * 0.55 / 2 - 0.6; // spine height above the ground
  const sd = back ? 1 : -1, tailPts = [];
  for (let i = 0; i <= 8; i++) {
    const k = i / 8, side = sd * (k < 0.4 ? k * 1.25 * (2 + tw) : 0.5 * (2 + tw) + (k - 0.4) / 0.6 * (3.9 + tw));
    tailPts.push(P.at('spine', 0.06 - k * 0.06, -sp * 0.7 * k, side * Math.min(1, k * 2.5), -dn * Math.min(1, k * 1.5)));
  }
  put(P.depth('tail') - 0.5, { type: 'tube', name: 'tail', mat: skin, shade: 'flat', band: 1, pts: tailPts, w: 1.4, w1: 0.8 });
  // short tucked legs on the rig's walking feet, pink paws at their ends
  for (const e of ['BL', 'BR', 'FL', 'FR']) {
    const a = P.start(`leg${e}_up`), b = P.end(`leg${e}_lo`), z = P.depth(`leg${e}_up`) - 0.2;
    put(z, { type: 'capsule', name: 'leg', mat: fur, shade: 'flat', band: 2, a, b, r: 0.6 });
    put(z + 0.01, { type: 'rect', name: 'paw', mat: skin, shade: 'flat', band: 1, x: Math.round(b[0]), y: Math.min(ctx.size[1] - 1, Math.round(b[1])), w: 1, h: 1 });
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
  // the head: a wedge from the neck tapering to a pointed snout; v6: in S/E the snout reaches further out
  const hc = [], reach = back ? 0 : 0.18;
  for (let u = 0; u <= 1.001 + reach; u += 0.1) {
    const r = H * 0.3 * Math.max(0, 1 - u / (1 + reach)) ** 0.9 + 0.2;
    for (let a = 0; a < 360; a += 45) hc.push(P.at('head', u, 0, Math.cos((a * Math.PI) / 180) * r, Math.sin((a * Math.PI) / 180) * r * 0.8));
  }
  for (let u = 0; u <= 1.001; u += 0.25) hc.push(P.at('neck', u, 0, 0, 0));
  const zh = P.depth('head');
  put(zh, { type: 'path', name: 'head', mat: fur, shade: 'flat', band: 1, d: poly(hull(hc)) });
  // the snout tip, pink
  const nz = P.at('head', 1 + reach, 0.2, 0, -0.2);
  put(zh + 0.05, { type: 'circle', name: 'nose', mat: skin, shade: 'flat', band: 1, cx: nz[0], cy: nz[1], r: 0.7 });
  // two round ears behind the head: in S/E raised higher (they were lost in the lump), in W/N lower and smaller
  const eh = back ? 0.42 : 0.55, er = back ? 0.8 : 1.05;
  const ears = [];
  for (const v of [-1, 1]) {
    const ea = P.at('head', 0, 0, v * H * 0.26, H * eh), z = zh + (back ? 0.1 : -0.1) + v * 0.01;
    ears.push({ ea, z });
    put(z, { type: 'circle', name: 'ear', underlay: true, mat: skin, shade: 'flat', band: 1, cx: ea[0], cy: ea[1], r: er });
  }
  for (const p of parts.sort((a, b) => a.z - b.z)) s.add(p.node);
  // the dark eye on the side of the head facing the viewer
  const e = P.at('head', 0.4, 0, -H * 0.12, H * (back ? 0.1 : 0.15));
  s.add({ type: 'rect', name: 'eye', x: Math.round(e[0]), y: Math.round(e[1]), w: 1, h: 1, color: 'outline' });
  // markings, decals on their parts: a lit sheen along the top of the back (light from the upper left, the hair ramp's
  // light step), a lit crown on the head, the inner ear
  const along = (u0, u1, dz, n = 10) => Array.from({ length: n + 1 }, (_, i) => P.at('spine', u0 + (u1 - u0) * i / n, 0, 0, dz));
  const band = (a, b) => ({ type: 'poly', pts: [...a, ...b.reverse()].map(p => [p[0], p[1]]) });
  const pr = ctx.lib.proc(s).add('materialNoise', { part: 'body', amount: 0.12 });
  pr.add('decal', { name: 'sheen', part: 'body', mat: 'hair', band: 0, shape: band(along(0.1, 0.7, H * 0.26), along(0.1, 0.7, H * 0.42)) });
  const cr = P.at('head', 0.3, 0, 0, H * 0.24);
  if (!back) pr.add('decal', { name: 'crown', part: 'head', mat: 'hair', band: 0, shape: { type: 'rect', x: Math.round(cr[0]), y: Math.round(cr[1]), w: 1, h: 1 } });
  const near = ears.sort((a, b) => b.z - a.z)[0].ea;
  pr.add('decal', { name: 'inner-ear', part: 'ear', mat: 'skin', band: 2, shape: { type: 'circle', cx: near[0], cy: near[1] + 0.3, r: 0.7 } });
  const g = pr.add('groundShadow', {}).render();
  return isFlipped(ctx) ? g.flip('x') : g;
}

export const anchors = ctx => {
  const { P } = layout(ctx), [w] = ctx.size, flip = isFlipped(ctx);
  const f = p => [flip ? w - 1 - Math.round(p[0]) : Math.round(p[0]), Math.round(p[1])];
  // v6: the rig stands 2 px lower (feet on the pivot), so the ground anchor moves down with it (35 -> 37)
  return { ground: [w / 2, 37], head: f(P.at('head', 0.4)), hand: f(P.end('head')) };
};
