// family-d-cap base.v6 (x1, from base.v5, the shape the owner approved on 2026-11-27) — the DECORATION pass, plus the
// small outline fixes the v5 reviewers asked for (blind 6.5, own 6.5). Outline: a bigger horned wedge head (wider brow,
// longer snout, the jaw pushed forward) on a neck that now curves in a clear S and thins under the head, so neck and
// head no longer read as one column; the wing roots move back off the chest, leaving a gap between wing and neck in
// every facing; the far wing is drawn lower and narrower, so it sits behind the body instead of standing as a spike in
// the s/e facings. Decoration: the hide stays the recoloured accent ramp (recolour: accent) over body, neck, legs and
// tail, now shaded round (sphere chest and haunch, cyl neck and legs; the tail one seamless flat group with rim light) with light material noise, overlap AO and
// rim light; the leather wing membrane gets finger struts; a pale throat-and-belly stripe of skin with dark plate bars
// runs from the jaw down the neck front and under the chest; small lit scale flecks on the flanks; a dark dorsal ridge
// down the neck in the back facings; bone (skin.0) horns and fangs; a glowing eye under a dark brow ridge, a nostril.
export const meta = { brief: 'family-d-cap', pass: 'x1', mirror: false, recolour: 'accent', notes: 'decoration on the approved v5 shape: round shading, noise, AO, rim light, wing struts, throat and belly plates, scale flecks, dorsal ridge, bone horns, glowing eye; bigger wedge head, S neck, wing roots set back, far wing lowered' };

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
  const hf = spineL / 2 + U(7.5), hh = spineY + U(35);
  const skull = N(hf, 0, hh), near = front > 0, eyeSide = sx > 0 ? -1 : 1;
  const eye = near ? N(hf + U(1.4), eyeSide * U(2), hh + U(1)).map(Math.round) : null;
  const mouth = N(hf + U(8), 0, hh - U(2.4)).map(Math.round);
  const tside = ctx.facing === 's' || ctx.facing === 'n' ? -1 : 1;
  // centre the figure's reach on the frame
  // (the snout, the tail's curl and both wing tips at their widest flare), the same shift in every frame of a facing
  const reach = [B(hf + U(8.5), 0, hh), B(-spineL / 2 - U(16), U(13) * tside, U(9)),
    ...[-1, 1].map(v => B(-spineL * 0.8, v * U(WING) * 1.35, spineY + U(38))),
    // and the snout at the strike's furthest lunge, so the attack stays inside the frame too
    rig.pose('attack', 0.6).at('spine', 0.5, hf + U(15), 0, hh - spineY)].map(q => q[0]);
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
  // a thin quad from a to b (frame px before the centring shift), for strut, plate and ridge decals
  const strut = (a, b, r) => { const ddx = b[0] - a[0], ddy = b[1] - a[1], l = Math.hypot(ddx, ddy) || 1, nx = -ddy / l * r, ny = ddx / l * r;
    return { type: 'poly', pts: [[a[0] + nx, a[1] + ny], [b[0] + nx * 0.5, b[1] + ny * 0.5], [b[0] - nx * 0.5, b[1] - ny * 0.5], [a[0] - nx, a[1] - ny]] }; };

  // legs: a round thigh or shoulder, a knee out to the side and (hind) forward or (fore) back, a tapering shin, a clawed foot
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const up = `leg${e}_up`, lo = `leg${e}_lo`, k = Math.sign(sk[up][0][2]) || (e.endsWith('L') ? -1 : 1), hind = e[0] === 'B';
    const hip = P.start(up), knee = P.at(up, 1, hind ? U(3.5) : -U(2.5), k * U(1.5), U(1)), foot = P.end(lo), z = P.depth(lo) + k * sx * U(5);
    put(z, { type: 'group', name: 'leg', underlay: true, children: [
      { type: 'capsule', name: hind ? 'thigh' : 'upper-leg', a: hip, b: knee, r: hind ? U(4.2) : U(3.4), r1: U(2), mat: hide, shade: 'cyl' },
      { type: 'capsule', name: 'shin', a: knee, b: [foot[0], foot[1] - U(1.5)], r: U(1.9), r1: U(1.3), mat: hide, shade: 'cyl' },
      { type: 'ellipse', name: 'foot', cx: P.at(lo, 1, U(2), 0, 0)[0], cy: foot[1] - U(1.2), rx: U(3), ry: U(1.5), mat: hide, shade: 'flat', band: 2 },
    ] });
  }

  // the tail: off the haunch, sweeping low and back, curling out to one side and up to a fine tip
  const hindF = -spineL / 2, tl = [
    [3, 0, spineY + U(1), U(4.4)], [-3, 1, spineY - U(3), U(3.6)], [-8, 3, U(9), U(3)], [-12, 6, U(5), U(2.4)],
    [-15, 10, U(5), U(1.8)], [-16, 13, U(9), U(1.2)], [-14, 14, U(12), U(0.5)],
  ].map(([f, sd, hgt, r]) => [hindF + U(f), U(sd) * L.tside, hgt, r]);
  // one group with one underlay, so the segments join without ink seams; the barbed tip at its end
  const tailKids = [];
  for (let i = 0; i < tl.length - 1; i++) {
    const [f0, s0, h0, r0] = tl[i], [f1, s1, h1, r1] = tl[i + 1];
    tailKids.push({ type: 'capsule', name: 'tail', a: B(f0, s0, h0), b: B(f1, s1, h1), r: r0, r1, mat: hide, shade: 'flat', band: 1 });
  }
  { const [f, sd, hg] = tl[tl.length - 1], a = B(f, sd, hg), b = B(f + U(2.5), sd, hg + U(2)), c = B(f - U(1.5), sd, hg + U(2.6));
    tailKids.push({ type: 'poly', name: 'tail', pts: [a, b, c], mat: hide, shade: 'flat', band: 2 }); }
  put(D(hindF - U(8), U(6) * L.tside) - 0.2, { type: 'group', name: 'tail', underlay: true, children: tailKids });

  // the body: a deep round chest tapering to a waist and a smaller round haunch, a pale belly under it
  const haunch = B(-spineL * 0.3, 0, spineY + U(0.5)), waist = B(0, 0, spineY + U(0.5)), chest = B(spineL * 0.28, 0, spineY + U(1.5)), belly = B(spineL * 0.1, 0, spineY - U(4.2));
  put(D(0), { type: 'group', name: 'body', underlay: true, children: [
    { type: 'ellipse', name: 'torso', cx: haunch[0], cy: haunch[1], rx: U(7), ry: U(6.4), mat: hide, shade: 'sphere' },
    { type: 'ellipse', name: 'torso', cx: waist[0], cy: waist[1], rx: U(7), ry: U(5.4), mat: hide, shade: 'cyl', axis: 'x' },
    { type: 'ellipse', name: 'torso', cx: chest[0], cy: chest[1], rx: U(8.4), ry: U(8), mat: hide, shade: 'sphere' },
    { type: 'ellipse', name: 'belly', cx: belly[0], cy: belly[1], rx: U(5.5), ry: U(2.3), mat: pal.skin, shade: 'flat', band: 1 },
  ] });

  // the wings, raised in a V above the back, rooted behind the shoulders (a gap to the neck): the wing arm from the
  // shoulder up and out to a wrist peak, the long finger back to the tip, the membrane hanging from them to a scalloped
  // trailing edge that meets the back over the haunch. The far wing sits lower and narrower, behind the body.
  const struts = [];
  for (const v of [-1, 1]) {
    const nearW = v * sx > 0, far = nearW ? 1 : 0.82, low = nearW ? 0 : U(4);
    const spread = (1 + flare * 0.35 + beat * 0.12) * far, lift = flare * U(2) + beat * U(3);
    const W = (f, sd, hgt) => B(spineL * f, v * U(sd) * spread, spineY + U(hgt) - (hgt > 10 ? low : 0));
    const sh = W(0.06, 4.5, 6), wr = W(-0.14, 14, 27 + lift), tip = W(-0.82, WING, 36 + lift * 1.3), root = W(-0.36, 3, 5);
    const edge = [W(-0.72, 17.5, 22 + lift), W(-0.62, 14, 24 + lift * 0.8), W(-0.52, 11.5, 14 + lift * 0.6), W(-0.42, 8.5, 16 + lift * 0.4), W(-0.36, 6, 8)];
    const z = D(0) + (nearW ? 0.5 : -0.5);
    for (const e of [edge[0], edge[2]]) struts.push(strut(wr, e, U(0.5)));
    put(z, { type: 'group', name: 'wing', underlay: true, children: [
      { type: 'poly', name: 'wing', pts: [sh, wr, tip, ...edge, root], mat: pal.leather, shade: 'flat', band: 1 },
      { type: 'capsule', name: 'wing-arm', a: sh, b: wr, r: U(1.8), r1: U(1), mat: hide, shade: 'cyl' },
      { type: 'capsule', name: 'wing-arm', a: wr, b: tip, r: U(1), r1: U(0.5), mat: hide, shade: 'cyl' },
    ] });
  }

  // the neck: long, a clear S from the chest — forward and low, back over the shoulders, then forward under the head,
  // thinning to the throat so the head stands out from it
  const n0 = B(spineL * 0.32, 0, spineY + U(3)), n1 = N(spineL / 2 + U(7), 0, spineY + U(10), 0.25), n2 = N(spineL / 2 + U(1.5), 0, spineY + U(20), 0.55),
    n3 = N(hf - U(3), 0, hh - U(1.5), 0.9);
  // the wedge skull: a broad round brow tapering to a long snout; the lower jaw hinged under the brow, pushed forward,
  // dropping on the strike
  const brow = N(hf - U(0.5), 0, hh + U(0.6)), snout = N(hf + U(7.5), 0, hh - U(1.8));
  const jawRoot = N(hf - U(1), 0, hh - U(2.2)), jawTip = N(hf + U(7) - open * U(1.5), 0, hh - U(3.2) - open * U(5));
  // two horns swept back and up off the back of the skull
  const horns = [-1, 1].flatMap(j => {
    const root = N(hf - U(1.8), j * U(2.2), hh + U(2.2)), mid = N(hf - U(5.5), j * U(3), hh + U(5.2)), tip = N(hf - U(10.5), j * U(3.5), hh + U(6.2));
    return [{ type: 'capsule', name: 'horn', a: root, b: mid, r: U(1.4), r1: U(0.9), mat: pal.skin, shade: 'cyl' },
      { type: 'capsule', name: 'horn', a: mid, b: tip, r: U(0.9), r1: U(0.3), mat: pal.skin, shade: 'cyl' }];
  });
  const hz = D(hf, 0);
  put(hz - 0.01, { type: 'group', name: 'neck', underlay: true, children: [
    { type: 'capsule', name: 'neck', a: n0, b: n1, r: U(4.4), r1: U(3.3), mat: hide, shade: 'cyl' },
    { type: 'capsule', name: 'neck', a: n1, b: n2, r: U(3.3), r1: U(2.5), mat: hide, shade: 'cyl' },
    { type: 'capsule', name: 'neck', a: n2, b: n3, r: U(2.5), r1: U(2.1), mat: hide, shade: 'cyl' }] });
  put(hz + (back ? 0.05 : 0.01), { type: 'group', name: 'horns', underlay: true, children: horns });
  put(hz + 0.02, { type: 'group', name: 'jaw', underlay: true, children: [
    { type: 'capsule', name: 'jaw', a: jawRoot, b: jawTip, r: U(1.9), r1: U(0.9), mat: hide, shade: 'flat', band: 2 }] });
  put(hz + 0.03, { type: 'group', name: 'head', underlay: true, children: [
    { type: 'ellipse', name: 'skull', cx: brow[0], cy: brow[1], rx: U(4.2), ry: U(3.4), mat: hide, shade: 'sphere' },
    { type: 'capsule', name: 'snout', a: brow, b: snout, r: U(3.3), r1: U(1.6), mat: hide, shade: 'cyl' },
  ] });

  const kids = pieces.sort((a, b) => a.z - b.z).map(p => p.g);
  if (L.eye) kids.push({ type: 'rect', name: 'eye', x: L.eye[0], y: L.eye[1], w: 2, h: 1, color: 'outline' },
    { type: 'rect', name: 'eye', x: L.eye[0] + (sx > 0 ? 0 : 1), y: L.eye[1], w: 1, h: 1, color: atk ? 'glow.1' : 'glow.0' });
  s.add({ type: 'group', name: 'dragon', translate: [L.dx, 0], children: kids });

  // decals, in frame pixels (shifted by the figure's centring)
  const shf = g => g.type === 'poly' ? { ...g, pts: g.pts.map(([x, y]) => [x + L.dx, y]) } : { ...g, cx: g.cx + L.dx };
  const dot = (q, r) => shf({ type: 'circle', cx: q[0], cy: q[1], r });
  const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  // the pale throat: a stripe down the front of the neck, from under the jaw to the chest (front facings)
  const fwd = q => [q[0] + front * U(1.6), q[1] + U(0.6)];
  const throat = [[n0, n1], [n1, n2], [n2, n3]].map(([a, b]) => shf(strut(fwd(a), fwd(b), U(1.2))));
  // plate bars across the throat and the belly
  const throatBars = [0.2, 0.5, 0.8].flatMap(u => [[n1, n2], [n2, n3]].map(([a, b]) => { const q = fwd(lerp(a, b, u)); return shf(strut([q[0] - U(1.4), q[1]], [q[0] + U(1.4), q[1]], U(0.4))); }));
  const bellyBars = [-0.1, 0.06, 0.22].map(f => { const q = B(spineL * f, 0, spineY - U(4.2)); return shf(strut([q[0], q[1] - U(2)], [q[0], q[1] + U(2)], U(0.45))); });
  // lit scale flecks on the upper flanks: short two-pixel glints in staggered rows
  const scales = [[0.3, 4], [0.14, 4.5], [-0.02, 4], [-0.2, 4.5], [0.22, 1.5], [0.06, 2], [-0.12, 1.5], [-0.3, 2]]
    .map(([f, hg]) => { const q = B(spineL * f, 0, spineY + U(hg)); return shf({ type: 'rect', x: Math.round(q[0]), y: Math.round(q[1]), w: 2, h: 1 }); });
  // the face: a dark brow ridge over the eye and a nostril near the snout tip (front facings), fangs on the open strike
  const browRidge = shf(strut(N(hf - U(2), 0, hh + U(2.8)), N(hf + U(3.5), 0, hh + U(1.6)), U(0.6)));
  const nostril = dot(N(hf + U(6.4), 0, hh - U(0.6)), U(0.6));
  const fangs = [0.45, 0.8].map(u => { const q = lerp(jawRoot, jawTip, u); return dot([q[0], q[1] - U(0.6)], U(0.6)); });
  // the back facings: a dark dorsal ridge down the top of the neck
  const ridge = [[n0, n1], [n1, n2], [n2, n3]].map(([a, b]) => shf(strut([a[0], a[1] - U(2.4)], [b[0], b[1] - U(1.6)], U(0.6))));

  let pr = ctx.lib.proc(s)
    .add('materialNoise', { part: 'torso', amount: 0.1 })
    .add('ao', { part: 'torso' })
    .add('rimLight', { part: 'neck' }).add('rimLight', { part: 'torso' }).add('rimLight', { part: 'wing-arm' }).add('rimLight', { part: 'tail' })
    .add('decal', { name: 'struts', part: 'wing', mat: 'leather', band: 2, shape: struts.map(shf) })
    .add('decal', { name: 'scutes', part: 'belly', mat: 'skin', band: 2, shape: bellyBars });
  if (L.near) pr = pr.add('decal', { name: 'scales', part: 'torso', mat: 'accent', band: 0, shape: scales })
    .add('decal', { name: 'throat', part: 'neck', mat: 'skin', band: 1, shape: throat })
    .add('decal', { name: 'throat-plates', part: 'neck', mat: 'skin', band: 2, shape: throatBars })
    .add('decal', { name: 'brow', part: ['skull', 'snout'], mat: 'accent', band: 2, shape: browRidge })
    .add('decal', { name: 'nostril', part: 'snout', mat: 'leather', band: 2, shape: nostril });
  if (open > 0.5 && L.near) pr = pr.add('decal', { name: 'fangs', part: ['jaw', 'snout'], mat: 'skin', band: 0, shape: fangs });
  if (back) pr = pr.add('decal', { name: 'ridge', part: 'neck', mat: 'accent', band: 2, shape: ridge });
  return pr.add('groundShadow', {}).render();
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
