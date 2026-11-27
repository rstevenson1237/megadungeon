// base.v7: the same source as base.v6, recorded under Robert's choice (2026-11-27 16:40 UTC: Robert chose 'Approve 6, keep wolf, bear' on the wave 5 card: ship base.v6).
// family-l base.v6 (x1, from base.v5, the shape Robert approved 2026-11-27) — the one decorated pass. Outline notes first:
// W/N read as a spiky X, so the torso is one continuous low barrel (radius 2.3 -> 2.7, about 5 px wide), the knees and
// feet sit closer in (side 3.6 -> 3.0, 8.2 -> 6.6: short bent legs, the far pair no longer stands up like dorsal spikes)
// and the tail tapers 3 px -> 1 px. Decoration: a pale flank band low on the barrel (where the legs leave the body uncovered) and a darker dorsal stripe with scale spots (decals on
// the body), a gold eye and a ground shadow. Body ramp stays grass (recolour).
// family-l base.v5 (u1, shape draft, from base.v2) — Robert's redo (wave 5): "Redraw on the quadruped rig: splayed legs
// and a long tail that separate from the body." The body is now built on artgen's quadruped rig (ctx.lib.rigs.body)
// instead of beast.v1's ground frame: the rig gives the spine, neck, head, the walk's diagonal foot pairs with their lift
// and the attack lunge; this file turns the four legs out sideways (hip on the flank, knee raised out wide, foot planted
// well clear of the body, so daylight shows between leg and belly) and lays a tail longer than the body along the floor
// behind, swinging side to side in the walk. Head low and forward on a short neck. Flat materials, no procedural layers,
// no finish (shape gate). Facings follow the game's iso map: s heads down-left, w up-left, e and n their mirrors, all
// drawn by the rig's yaw (no flip). Frame and ground anchor as base.v2 (ground 7 px above the frame's bottom).
// base.v2 (r2) — the pose rebuilt low on splayed elbows-out legs; base.v1 (r1) — the great cave lizard (recolour: grass).
export const meta = { brief: 'family-l', pass: 'x1', notes: 'decorated: thicker torso, shorter bent legs, belly band, dorsal stripe, gold eye, ground shadow', mirror: false, recolour: 'grass' };

const YAW = { s: 'sw', w: 'nw', e: 'se', n: 'ne' };
const GROUND = 7;

function layout(ctx) {
  const [w, h] = ctx.size, X = v => (v * w) / 32;
  const rig = ctx.lib.rigs.body('quadruped', ctx, {
    facing: YAW[ctx.facing] ?? 'sw', tilt: 0.5, ground: h - GROUND, height: X(10),
    proportions: { spine: 0.95, neck: 0.28, head: 0.5, tail: 1.3, leg_up: 0.09, leg_lo: 0.09, barrel: 0.3, legSep: 0.2, hindAt: 0.1, foreAt: 0.86 },
  });
  const t = ctx.t ?? 0, base = rig.pose(ctx.state, t);
  // the lizard carries its head low: the neck near level, the head tipped down a little
  const ov = { angles: { neck: base.angles.neck - 36, head: base.angles.head + 30 } };
  const P = rig.pose(ctx.state, t, ov), S = rig.skeleton(ctx.state, t, ov);
  const swing = ((base.angles.tail ?? 155) - 155) / 14; // -1..1 in the walk: the tail's sideways sway
  return { w, h, X, rig, P, S, swing };
}

export function render(ctx) {
  const { pal } = ctx.dir, c = pal.grass, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), { X, P, S, rig, swing } = L;
  const parts = [], add = (z, node) => parts.push({ z, node });
  const spineY = S.spine[0][1];
  // tail: from the hips back and down to the floor, longer than the body, swaying sideways
  // the tail curls sideways so it lies flat along the floor on screen (not straight up or down) in every facing
  const TL = X(14), tailPts = [], curl = Math.sign(rig.sx) * Math.sign(rig.front);
  for (let i = 0; i <= 6; i++) {
    const u = i / 6, back = -u * TL, up = (spineY - X(0.6)) * Math.max(0, 1 - u * 1.6) + X(0.7) * (1 - u), side = curl * (swing * X(1.6) + X(3.2) * u) * Math.sin(u * Math.PI * 0.6);
    tailPts.push(P.at('spine', 0, back + X(0.5), side, up - spineY));
  }
  add(P.depth('tail') - 0.5, { type: 'tube', name: 'tail', underlay: true, mat: c, shade: 'cyl', pts: tailPts, w: X(3.2), w1: X(1) });
  // legs: hip on the flank, knee out wide and up (elbows out), foot planted far to the side
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const n = `leg${e}`, k = e[1] === 'L' ? -1 : 1, sep = 0, z0 = S[`${n}_up`][0][2];
    const footX = S[`${n}_lo`][1][0], footY = S[`${n}_lo`][1][1], hipX = S[`${n}_up`][0][0];
    const at = (dx, dz, dy) => P.at(`${n}_lo`, 1, dx, dz - z0 + sep, dy);
    const hip = at(hipX - footX, k * X(1.2), spineY - footY - X(0.4));
    const knee = at((hipX - footX) * 0.5 + (e[0] === 'F' ? X(0.8) : -X(0.8)), k * X(3.0), spineY - footY + X(0.3));
    const foot = at(e[0] === 'F' ? X(1.8) : -X(1.8), k * X(6.6), 0);
    const z = P.depth(`${n}_up`);
    add(z, { type: 'capsule', name: 'upper-leg', underlay: true, mat: c, shade: 'cyl', a: hip, b: knee, r: X(1.5), r1: X(1.3) });
    add(z + 0.01, { type: 'capsule', name: 'lower-leg', underlay: true, mat: c, shade: 'cyl', a: knee, b: foot, r: X(1.2), r1: X(0.9) });
    add(z + 0.02, { type: 'ellipse', name: 'foot', mat: c, shade: 'flat', band: 1, cx: foot[0], cy: foot[1], rx: X(1.5), ry: X(0.8) });
  }
  // body: a long low barrel, belly a couple of px off the floor
  add(P.depth('spine'), { type: 'capsule', name: 'body', underlay: true, mat: c, shade: 'cyl', a: P.start('spine'), b: P.end('spine'), r: X(2.7), r1: X(2.4) });
  // neck and head: a short thick neck, a blunt wedge head carried low
  add(P.depth('neck') + 0.02, { type: 'capsule', name: 'neck', underlay: true, mat: c, shade: 'cyl', a: P.start('neck'), b: P.end('neck'), r: X(2.1), r1: X(1.9) });
  add(P.depth('head') + 0.03, { type: 'capsule', name: 'head', underlay: true, mat: c, shade: 'cyl', a: P.at('head', 0, 0, 0, X(0.3)), b: P.end('head'), r: X(1.9), r1: X(1.1) });
  const open = ctx.state === 'attack' && (ctx.t ?? 0) > 0.4 && (ctx.t ?? 0) < 0.85;
  if (open) add(P.depth('head') + 0.05, { type: 'tube', name: 'tongue', mat: pal.accent, shade: 'flat', band: 1, pts: [P.at('head', 1, X(0.3), 0, -X(0.4)), P.at('head', 1, X(2.4), X(0.4), -X(0.8)), P.at('head', 1, X(3.4), -X(0.5), -X(0.4))], w: X(0.8) });
  for (const p of parts.sort((a, b) => a.z - b.z)) s.add(p.node);
  // one dark eye on the near side of the head when the face is toward the viewer
  if (rig.front > 0) {
    const eSide = rig.sx < 0 ? -1 : 1, ep = P.at('head', 0.35, 0, eSide * X(1.1), X(1.1));
    s.add({ type: 'rect', name: 'eye', x: Math.round(ep[0]), y: Math.round(ep[1]), w: 1, h: 1, color: 'accent.0' });
  }
  // flank band: the lower middle of the barrel, pale; dorsal stripe: the ridge of the back, dark, broken into scale spots
  const along = (dz, n = 8) => Array.from({ length: n + 1 }, (_, i) => P.at('spine', 0.05 + 0.9 * i / n, 0, 0, dz));
  const band = (a, b) => ({ type: 'poly', pts: [...a, ...b.reverse()].map(p => [p[0], p[1]]) });
  const belly = band(along(X(0.6)), along(X(-0.8)));
  const spots = [];
  for (let i = 0; i < 5; i++) {
    const p = P.at('spine', 0.12 + i * 0.19, 0, 0, X(1.2));
    spots.push({ type: 'rect', x: Math.round(p[0]), y: Math.round(p[1]), w: 1, h: 1 });
  }
  const ridge = band(along(X(1.4)), along(X(2.3)));
  return ctx.lib.proc(s)
    .add('decal', { name: 'flank', part: 'body', mat: 'grass', band: 0, shape: belly })
    .add('decal', { name: 'ridge', part: 'body', mat: 'grass', band: 2, shape: ridge })
    .add('decal', { name: 'scales', part: 'body', mat: 'grass', band: 2, shape: spots })
    .add('groundShadow', { cx: ctx.size[0] / 2, cy: ctx.size[1] - X(4), rx: X(8) }).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = L.rig.anchors(L.P);
  delete a.tail;
  a.head = L.P.at('head', 0.4).map(Math.round);
  a.hand = L.P.end('head').map(Math.round);
  return a;
};
