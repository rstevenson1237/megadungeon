// family-d-cap base.v5 (u1, from base.v3, the version the owner saw) — SHAPE DRAFT (flat materials, no proc layers
// but the ground shadow, no finish, no decals). The owner's note (art redo wave 6): "Redraw on the large rig at the full
// 4 m: a clear neck, head and wings, taller than the hydra." One change, the body plan: v3's low barrel on beast.v1 is
// redrawn on the shared large rig (ctx.lib.rigs.body('large')) at 4 m = 64 px: a deep round chest and a smaller haunch on
// four kneed legs that stand the body up off the floor, a long neck rising almost upright in a gentle S from the chest to
// a wedge skull with a hinged jaw (open on the held strike) and two swept-back horns, great bat wings raised high and
// half spread in a V above the back (a wing arm from the shoulder to a wrist peak, a finger running back to the tip, the
// membrane hanging to a scalloped trailing edge), flaring wider on the strike and beating on the walk; a tail sweeping
// back and curling out to the side. The iso three-quarter facings come from the rig's diagonal yaws. The feet now stand
// on the pivot row (79): the ground anchor moves from row 66 to row 79. The hide is the recoloured accent ramp
// (recolour: accent) over the body, neck, legs and tail; the wing membrane is leather.
export const meta = { brief: 'family-d-cap', pass: 'u1', mirror: false, recolour: 'accent', notes: 'shape draft on the large rig at 4 m: upright S neck, wedge skull with jaw and swept horns, wings raised in a V, kneed legs, curling tail; feet on the pivot row' };

// the iso view's three-quarter facings: the rig's yaw for each map direction
const TURN = { s: 'sw', e: 'se', n: 'ne', w: 'nw' };
// rig height and the frame's ground row (the pivot row)
const RIG_H = 28;
// the wing tip's reach out to the side (frame units)
const WING = 22;

function layout(ctx) {
  const [w, h] = ctx.size, U = v => (v * Math.min(w, h)) / 64, ground = h - 1;
  const rig = ctx.lib.rigs.body('large', ctx, { facing: TURN[ctx.facing] ?? ctx.facing, height: U(RIG_H), ground,
    proportions: { spine: 0.86, tail: 0.5, leg_up: 0.24, leg_lo: 0.22, barrel: 0.56, head: 0.3, neck: 0.6 } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, ctx.t), sk = rig.skeleton(ctx.state, ctx.t);
  const [sa, sb] = sk.spine, spineY = (sa[1] + sb[1]) / 2, spineL = Math.abs(sb[0] - sa[0]);
  // a point in the body's own frame: f ahead of the spine's middle, s to the side, at height hgt above the ground
  const B = (f, s = 0, hgt = spineY) => P.at('spine', 0.5, f, s, hgt - spineY);
  const D = (f, s = 0) => P.depth('spine') + f * front + s * sx;
  // the neck and head follow how far the rig's neck end has moved from its idle rest (sway, walk bob, the strike's arc)
  const rest = rig.pose('idle', 0), e0 = rest.end('neck'), e1 = P.end('neck'), dv = [e1[0] - e0[0], e1[1] - e0[1]];
  const N = (f, s, hgt, k = 1) => { const q = B(f, s, hgt); return [q[0] + dv[0] * k * 0.6, q[1] + dv[1] * k * 0.8]; };
  const hf = spineL / 2 + U(7), hh = spineY + U(35);
  const skull = N(hf, 0, hh), near = front > 0, eyeSide = sx > 0 ? -1 : 1;
  const eye = near ? N(hf + U(1.6), eyeSide * U(1.8), hh + U(1)).map(Math.round) : null;
  const mouth = N(hf + U(7), 0, hh - U(2)).map(Math.round);
  const tside = ctx.facing === 's' || ctx.facing === 'n' ? -1 : 1;
  // centre the figure's reach on the frame
  // (the snout, the tail's curl and both wing tips at their widest flare), the same shift in every frame of a facing
  const reach = [B(hf + U(7), 0, hh), B(-spineL / 2 - U(16), U(13) * tside, U(9)),
    ...[-1, 1].map(v => B(-spineL * 0.8, v * U(WING) * 1.35, spineY + U(38))),
    // and the snout at the strike's furthest lunge, so the attack stays inside the frame too
    rig.pose('attack', 0.6).at('spine', 0.5, hf + U(14), 0, hh - spineY)].map(q => q[0]);
  const dx = Math.round(w / 2 - (Math.min(...reach) + Math.max(...reach)) / 2);
  return { w, h, U, rig, P, sk, sx, front, side, ground, spineY, spineL, B, D, N, hf, hh, skull, eye, mouth, near, dx, tside };
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal.accent;
  const { U, P, sk, sx, front, B, D, N, hf, hh, spineL, spineY } = L;
  const pieces = [], put = (z, g) => pieces.push({ z, g });
  const fr = ctx.frame ?? 0, atk = ctx.state === 'attack', walk = ctx.state === 'walk';
  const open = atk ? [0.2, 0.6, 1, 0.4][fr % 4] : 0, back = front < 0;
  // the wings: raised in every state, flared on the strike, beating with the walk, breathing in the idle
  const flare = atk ? [0.2, 0.6, 1, 0.5][fr % 4] : 0, beat = walk ? Math.sin(ctx.t * Math.PI * 2) : (ctx.state === 'idle' ? (fr ? -0.4 : 0) : 0);

  // legs: a round thigh or shoulder, a knee out to the side and (hind) forward or (fore) back, a tapering shin, a clawed foot
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const up = `leg${e}_up`, lo = `leg${e}_lo`, k = Math.sign(sk[up][0][2]) || (e.endsWith('L') ? -1 : 1), hind = e[0] === 'B';
    const hip = P.start(up), knee = P.at(up, 1, hind ? U(3.5) : -U(2.5), k * U(1.5), U(1)), foot = P.end(lo), z = P.depth(lo) + k * sx * U(5);
    put(z, { type: 'group', name: 'leg', underlay: true, children: [
      { type: 'capsule', name: hind ? 'thigh' : 'upper-leg', a: hip, b: knee, r: hind ? U(4.2) : U(3.4), r1: U(2.1), mat: hide, shade: 'flat', band: 1 },
      { type: 'capsule', name: 'shin', a: knee, b: [foot[0], foot[1] - U(1.5)], r: U(2), r1: U(1.4), mat: hide, shade: 'flat', band: 1 },
      { type: 'ellipse', name: 'foot', cx: P.at(lo, 1, U(2), 0, 0)[0], cy: foot[1] - U(1.2), rx: U(3), ry: U(1.5), mat: hide, shade: 'flat', band: 2 },
    ] });
  }

  // the tail: off the haunch, sweeping low and back, curling out to one side and up to a fine tip
  const hindF = -spineL / 2, tl = [
    [3, 0, spineY + U(1), U(4.4)], [-3, 1, spineY - U(3), U(3.6)], [-8, 3, U(9), U(3)], [-12, 6, U(5), U(2.4)],
    [-15, 10, U(5), U(1.8)], [-16, 13, U(9), U(1.2)], [-14, 14, U(12), U(0.5)],
  ].map(([f, sd, hgt, r]) => [hindF + U(f), U(sd) * L.tside, hgt, r]);
  for (let i = 0; i < tl.length - 1; i++) {
    const [f0, s0, h0, r0] = tl[i], [f1, s1, h1, r1] = tl[i + 1];
    put(D((f0 + f1) / 2, (s0 + s1) / 2) - 0.2, { type: 'group', name: 'tail', underlay: true, children: [
      { type: 'capsule', name: 'tail', a: B(f0, s0, h0), b: B(f1, s1, h1), r: r0, r1, mat: hide, shade: 'flat', band: 1 }] });
  }
  // a barbed tail tip
  { const [f, sd, hg] = tl[tl.length - 1], a = B(f, sd, hg), b = B(f + U(2.5), sd, hg + U(2)), c = B(f - U(1.5), sd, hg + U(2.6));
    put(D(f, sd) - 0.19, { type: 'poly', name: 'tail', underlay: true, pts: [a, b, c], mat: hide, shade: 'flat', band: 1 }); }

  // the body: a deep round chest tapering to a waist and a smaller round haunch, a pale belly under it
  const haunch = B(-spineL * 0.3, 0, spineY + U(0.5)), waist = B(0, 0, spineY + U(0.5)), chest = B(spineL * 0.28, 0, spineY + U(1.5)), belly = B(spineL * 0.1, 0, spineY - U(4.2));
  put(D(0), { type: 'group', name: 'body', underlay: true, children: [
    { type: 'ellipse', name: 'torso', cx: haunch[0], cy: haunch[1], rx: U(7), ry: U(6.4), mat: hide, shade: 'flat', band: 1 },
    { type: 'ellipse', name: 'torso', cx: waist[0], cy: waist[1], rx: U(7), ry: U(5.4), mat: hide, shade: 'flat', band: 1 },
    { type: 'ellipse', name: 'torso', cx: chest[0], cy: chest[1], rx: U(8.4), ry: U(8), mat: hide, shade: 'flat', band: 1 },
    { type: 'ellipse', name: 'belly', cx: belly[0], cy: belly[1], rx: U(5.5), ry: U(2.3), mat: pal.skin, shade: 'flat', band: 1 },
  ] });

  // the wings, raised in a V above the back: the wing arm from the shoulder up and out to a wrist peak, the long finger
  // back to the tip, the membrane hanging from them to a scalloped trailing edge that meets the back over the haunch
  for (const v of [-1, 1]) {
    const spread = 1 + flare * 0.35 + beat * 0.12, lift = flare * U(2) + beat * U(3);
    const W = (f, sd, hgt) => B(spineL * f, v * U(sd) * spread, spineY + U(hgt));
    const sh = W(0.22, 4, 6), wr = W(-0.05, 14, 27 + lift), tip = W(-0.8, WING, 36 + lift * 1.3), root = W(-0.3, 3, 5);
    const edge = [W(-0.72, 17.5, 22 + lift), W(-0.62, 14, 24 + lift * 0.8), W(-0.52, 11.5, 14 + lift * 0.6), W(-0.42, 8.5, 16 + lift * 0.4), W(-0.34, 6, 8)];
    const nearW = v * sx > 0, z = D(0) + (nearW ? 0.5 : -0.5);
    put(z, { type: 'group', name: 'wing', underlay: true, children: [
      { type: 'poly', name: 'wing', pts: [sh, wr, tip, ...edge, root], mat: pal.leather, shade: 'flat', band: 1 },
      { type: 'capsule', name: 'wing-arm', a: sh, b: wr, r: U(1.8), r1: U(1), mat: hide, shade: 'flat', band: 1 },
      { type: 'capsule', name: 'wing-arm', a: wr, b: tip, r: U(1), r1: U(0.5), mat: hide, shade: 'flat', band: 1 },
    ] });
  }

  // the neck: long and nearly upright, a gentle S from the chest — forward, up, back a little, then forward under the head
  const n0 = B(spineL * 0.32, 0, spineY + U(3)), n1 = N(spineL / 2 + U(6), 0, spineY + U(9), 0.25), n2 = N(spineL / 2 + U(2.5), 0, spineY + U(19), 0.55),
    n3 = N(hf - U(2.5), 0, hh - U(1), 0.9);
  // the wedge skull: a round brow tapering to a snout; the lower jaw hinged under the brow, dropping on the strike
  const brow = N(hf - U(0.5), 0, hh + U(0.5)), snout = N(hf + U(6.5), 0, hh - U(1.8));
  const jawRoot = N(hf - U(1), 0, hh - U(2)), jawTip = N(hf + U(5.5) - open * U(1.5), 0, hh - U(3) - open * U(5));
  // two horns swept back and up off the back of the skull
  const horns = [-1, 1].flatMap(j => {
    const root = N(hf - U(1.5), j * U(2), hh + U(1.8)), mid = N(hf - U(5), j * U(3), hh + U(4.5)), tip = N(hf - U(9.5), j * U(3.5), hh + U(5.5));
    return [{ type: 'capsule', name: 'horn', a: root, b: mid, r: U(1.2), r1: U(0.8), mat: pal.skin, shade: 'flat', band: 0 },
      { type: 'capsule', name: 'horn', a: mid, b: tip, r: U(0.8), r1: U(0.3), mat: pal.skin, shade: 'flat', band: 0 }];
  });
  const hz = D(hf, 0);
  put(hz - 0.01, { type: 'group', name: 'neck', underlay: true, children: [
    { type: 'capsule', name: 'neck', a: n0, b: n1, r: U(4.4), r1: U(3.4), mat: hide, shade: 'flat', band: 1 },
    { type: 'capsule', name: 'neck', a: n1, b: n2, r: U(3.4), r1: U(2.7), mat: hide, shade: 'flat', band: 1 },
    { type: 'capsule', name: 'neck', a: n2, b: n3, r: U(2.7), r1: U(2.4), mat: hide, shade: 'flat', band: 1 }] });
  put(hz + (back ? 0.05 : 0.01), { type: 'group', name: 'horns', underlay: true, children: horns });
  put(hz + 0.02, { type: 'group', name: 'jaw', underlay: true, children: [
    { type: 'capsule', name: 'jaw', a: jawRoot, b: jawTip, r: U(1.8), r1: U(0.8), mat: hide, shade: 'flat', band: 2 }] });
  put(hz + 0.03, { type: 'group', name: 'head', underlay: true, children: [
    { type: 'ellipse', name: 'skull', cx: brow[0], cy: brow[1], rx: U(3.6), ry: U(3), mat: hide, shade: 'flat', band: 1 },
    { type: 'capsule', name: 'snout', a: brow, b: snout, r: U(3), r1: U(1.4), mat: hide, shade: 'flat', band: 1 },
  ] });

  const kids = pieces.sort((a, b) => a.z - b.z).map(p => p.g);
  if (L.eye) kids.push({ type: 'rect', name: 'eye', x: L.eye[0], y: L.eye[1], w: 2, h: 1, color: 'outline' });
  s.add({ type: 'group', name: 'dragon', translate: [L.dx, 0], children: kids });
  return ctx.lib.proc(s).add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.skull.map(Math.round) };
  delete a.tail;
  a.hand = L.mouth;
  // every anchor moves with the figure's centring shift; the ground anchor stands on the pivot row
  for (const k of Object.keys(a)) a[k] = [Math.round(a[k][0] + L.dx), Math.round(a[k][1])];
  if (a.ground) a.ground = [a.ground[0], L.ground];
  return a;
};
