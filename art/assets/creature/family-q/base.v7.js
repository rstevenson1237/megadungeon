// family-q base.v7 (x2, from base.v6) — the blind reviewer's one note on v6 (blind 6: "boxy rectangle on rigid stick
// legs, a wireframe with no fur mass; snout and ears tiny"): the body and head re-modelled as fur masses on the same
// quadruped rig, frame, ground anchor (16, 36), anchors and animation contract. A deep rounded chest that drops below
// the spine and tapers through a tucked waist to a smaller rump; thick upper legs (haunch 2.4 px, forearm 1.8 px)
// tapering to slim shanks and paws; a ruff of fur at the neck (a rounded mass with a jagged fringe under the
// jaw); a longer muzzle (head bone 0.62 -> 0.8) and bigger pricked ears. The body, neck, ruff and near thighs are one
// union shaded as a single rounded form (no ink seams, no stick legs across it); the material noise, the speckled
// saddle decal and the dithered belly are dropped for a clean light belly line, so there are no stray pixels.
// family-q base.v6 (x1, from base.v5) — the decorated pass of Robert's wave-5 redo. Two things, as the packet asks:
// 1) The outline, which Robert chose to fix in this pass (blind 5: "reads as a goat or sitting deer, upright and
//    compact, no long muzzle; S/E are a fluffy blob with no snout or legs"). Same quadruped rig, frame, ground anchor
//    (16, 36), anchors (ground, head, hand) and animation contract, but re-proportioned into a long, low-backed dog:
//    a spine half as long again, shorter legs that leave a clear gap under the belly, the neck carried forward at about
//    40 degrees instead of near-vertical, the head level and slightly raised with a long forward muzzle wedge, two
//    pricked ears, and a brush tail held out behind and drooping, so every diagonal facing shows head, legs and tail.
// 2) Decoration: grass stays the recolour ramp and the main body area (mid step); shaded masses (normal on the body,
//    cyl on the legs and tail), a darker saddle along the back and a light muzzle and belly as decals on their
//    parts, a dark nose and one glinting eye, material noise on the coat and a ground shadow.
// base.v5 (u1) — shape draft, tall wolf on the quadruped rig. base.v4 (x1) — lean wolf. base.v3 (r3) — wedge head.
export const meta = { brief: 'family-q', pass: 'x2', notes: 'deep rounded chest, tucked waist, thick tapering legs, neck ruff, long muzzle, big pricked ears; fur masses shaded round', mirror: false, recolour: 'grass' };

const GROUND = 36, TILT = 0.5;
const FACE = { s: 'sw', w: 'nw', n: 'ne', e: 'se' };
const PROP = { spine: 1.6, neck: 0.42, head: 0.8, tail: 0.75, leg_up: 0.3, leg_lo: 0.3, barrel: 0.5, legSep: 0.2, hindAt: 0.08, foreAt: 0.9 };

function layout(ctx) {
  const [w] = ctx.size, H = 10;
  const rig = ctx.lib.rigs.body('quadruped', ctx, { height: H, proportions: PROP, facing: FACE[ctx.facing] ?? 'sw', tilt: TILT, ground: GROUND });
  // neck forward and up (absolute ~130), head level to slightly raised (~95), tail out behind and drooping (~300)
  const tr = (keys, t) => ctx.lib.anim.track(keys, t, { ease: 'inOut' }), t = ctx.t, TAU = Math.PI * 2;
  // facing away (n, w) the iso tilt already lifts the far end, so the neck is carried lower there to keep the head level
  const ang = {}, NK = rig.front < 0 ? 12 : 40, HD = rig.front < 0 ? -12 : -35;
  if (ctx.state === 'walk') {
    ang.neck = NK + 3 * Math.sin((t + 0.25) * TAU); ang.head = HD - 3 * Math.sin((t + 0.25) * TAU); ang.tail = 212 + 8 * Math.sin((t + 0.1) * TAU);
  } else if (ctx.state === 'attack') {
    const k = tr([[0, 0], [0.3, -0.5], [0.55, 1], [0.85, 0.2], [1, 0]], t);
    ang.neck = NK - 16 * Math.max(0, k) + 8 * Math.min(0, k); ang.head = HD + 12 * Math.max(0, k); ang.tail = 205 - 10 * k;
  } else {
    const b = t < 0.5 ? 0 : 1;
    ang.neck = NK - 3 * b; ang.head = HD + 3 * b; ang.tail = 212 + 6 * b;
  }
  const P = rig.pose(ctx.state, ctx.t, { angles: ang });
  return { w, H, rig, P };
}

export function render(ctx) {
  const { pal } = ctx.dir, [w, h] = ctx.size, s = ctx.lib.t2.scene(w, h), { rig, P } = layout(ctx), c = pal.grass;
  const pieces = [], add = (z, g) => pieces.push({ z, g });
  // ---- four legs: thick upper legs (a haunch behind, a forearm in front) tapering to slim shanks and paws. The far
  //      pair sits behind the body a band darker; the near pair's upper legs join the body's fur mass (no ink seam,
  //      so they read as thighs and shoulders, not sticks) and only their shanks and paws are drawn in front.
  const nearUpper = [];
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const up = `leg${e}_up`, lo = `leg${e}_lo`, fore = e[0] === 'F', d = P.depth(up);
    const far = d < P.depth(`leg${e[0]}${e[1] === 'L' ? 'R' : 'L'}_up`);
    const z = P.depth('spine') + (far ? -20 : 20) + d * 0.01;
    const a = P.start(up), k = P.end(up), f = P.end(lo);
    const upper = { type: 'capsule', name: 'leg', a, b: k, r: fore ? 1.8 : 2.4, r1: fore ? 1.1 : 1.0, mat: c };
    const lower = [
      { type: 'capsule', name: 'leg', a: k, b: f, r: 1.0, r1: 0.75, mat: c, shade: far ? 'flat' : 'cyl', band: far ? 2 : 1 },
      { type: 'ellipse', name: 'paw', cx: f[0] + rig.sx * 0.3, cy: f[1] - 0.4, rx: 1.3, ry: 0.8, mat: c, shade: 'flat', band: far ? 2 : 1 },
    ];
    if (far) add(z, { type: 'group', name: 'legs', underlay: true, children: [{ ...upper, shade: 'flat', band: 2 }, ...lower] });
    else { nearUpper.push(upper); add(z, { type: 'group', name: 'legs', underlay: true, children: lower }); }
  }
  // ---- the brush tail: thick and bushy, out behind the rump and drooping
  const t0 = P.start('tail'), t1 = P.at('tail', 0.5), t2 = P.end('tail');
  add(P.depth('tail') - 0.01, { type: 'group', name: 'tail', underlay: true, children: [
    { type: 'tube', name: 'tail', pts: [t0, t1, t2], w: 2.4, w1: 1.2, mat: c, shade: 'cyl' },
    { type: 'ellipse', name: 'tail', cx: t1[0], cy: t1[1], rx: 1.9, ry: 1.6, mat: c, shade: 'normal', round: 3, gain: 0.7 },
  ] });
  // ---- the body, neck and ruff as one fur mass (one underlay, so no ink seams inside it): a deep rounded chest
  //      hanging below the spine, a tucked waist, a smaller round rump, the neck forward and up wrapped in a ruff
  //      with a jagged fringe under the jaw
  const chest = P.at('spine', 0.8, 0, 0, -0.9), rump = P.at('spine', 0.1, 0, 0, 0.3), waist = P.at('spine', 0.45, 0, 0, 0.6);
  const n0 = P.at('neck', 0), n1 = P.end('neck'), nm = P.at('neck', 0.45);
  const fr = [nm[0], nm[1] + 2.6], dx = rig.sx < 0 ? -1 : 1;
  add(P.depth('spine'), { type: 'union', name: 'body', underlay: true, mat: c, shade: 'normal', round: 4, gain: 0.7, shapes: [
    { type: 'capsule', a: rump, b: waist, r: 2.6, r1: 1.7 },
    { type: 'capsule', a: waist, b: chest, r: 1.7, r1: 3.5 },
    { type: 'circle', cx: rump[0], cy: rump[1], r: 2.7 },
    { type: 'circle', cx: chest[0], cy: chest[1], r: 3.5 },
    { type: 'capsule', a: n0, b: n1, r: 2.8, r1: 2.0 },
    { type: 'circle', cx: nm[0], cy: nm[1] + 0.6, r: 2.9 },
    { type: 'poly', pts: [[fr[0] - 2.4, fr[1] - 1.6], [fr[0] - 1.4 * dx, fr[1] + 1.1], [fr[0] - 0.2, fr[1] - 0.1],
      [fr[0] + 0.8 * dx, fr[1] + 1.3], [fr[0] + 2.4, fr[1] - 1.6]] },
    ...nearUpper.map(u => ({ type: 'capsule', a: u.a, b: u.b, r: u.r, r1: u.r1 })),
  ] });
  // ---- the head, level: a round skull, a long tapering muzzle, two big pricked ears
  const head0 = P.start('head'), skull = P.at('head', 0.12), snout = P.at('head', 0.55), nose = P.end('head');
  const earL = P.at('head', 0.02, 0, -0.9, 1.4), earR = P.at('head', 0.02, 0, 0.9, 1.4);
  const ear = (b, side) => {
    const tip = [b[0] + side * 0.4 - dx * 0.6, b[1] - 4];
    return { type: 'poly', name: 'ear', pts: [[b[0] - 1.4, b[1] + 0.6], tip, [b[0] + 1.4, b[1] + 0.6]], mat: c, shade: 'flat', band: 1 };
  };
  add(P.depth('head') + 0.01, { type: 'group', name: 'head', underlay: true, children: [
    ear(earL, -1), ear(earR, 1),
    { type: 'circle', name: 'skull', cx: skull[0], cy: skull[1], r: 2.3, mat: c, shade: 'normal', round: 3, gain: 0.7 },
    { type: 'capsule', name: 'muzzle', a: head0, b: nose, r: 1.7, r1: 0.8, mat: c, shade: 'normal', round: 3, gain: 0.7 },
  ] });
  for (const p of pieces.sort((a, b) => a.z - b.z)) s.add(p.g);

  // ---- face details: a dark nose tip and one glinting eye (both only where the head faces the viewer's side)
  const nz = nose.map(Math.round);
  s.add({ type: 'rect', name: 'nosetip', x: nz[0] - (rig.sx < 0 ? 0 : 1), y: nz[1] - 1, w: 1, h: 1, color: 'outline' });
  if (rig.front > -0.5) {
    const eye = P.at('head', 0.28, 0, 0, 0.6).map(Math.round);
    s.add({ type: 'rect', name: 'eye', x: eye[0], y: eye[1], w: 1, h: 1, color: 'accent.1' });
  }

  // ---- markings as decals on their parts: a light muzzle and a lighter belly line
  const belly = P.at('spine', 0.6, 0, 0, -2.4);
  // (the light muzzle only where the head faces the viewer's side; facing away it would land mostly off the muzzle)
  const pr = ctx.lib.proc(s);
  if (rig.front > -0.5) pr.add('decal', { name: 'muzzle', part: 'muzzle', mat: 'grass', band: 0, shape: { type: 'circle', cx: snout[0], cy: snout[1] + 0.8, r: 1.3 } });
  return pr
    .add('decal', { name: 'belly', part: 'body', mat: 'grass', band: 1, shape: { type: 'ellipse', cx: belly[0], cy: belly[1], rx: 2.2, ry: 0.7 } })
    .add('groundShadow', {})
    .render();
}

export const anchors = ctx => {
  const { rig, P } = layout(ctx), r = v => v.map(Math.round);
  return { ground: rig.anchors(P).ground, head: r(P.at('head', 0.2)), hand: r(P.end('head')) };
};
