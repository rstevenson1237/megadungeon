// family-y-cap base.v6 (x1, from base.v5, the shape Robert approved on 2026-11-27) — the ONE decorated pass, with the
// outline fixes from the blind review (Robert chose to fix the form here): in S/N the bear was a rounded box with no
// head. S now shows a round head with two ear bumps and a light snout hung under a narrower shoulder hump, the front
// pillar legs clear below the chest; N shows the round rump, a stub tail and the hind legs. W/E lose the spiky rear
// point (the tail is a small round tuft tucked to the rump, the snout is blunt). Then decorated: fur hand-shaded in the
// leather ramp's bands (lit from the upper left, darker underside), darker lower legs and paws with pale claws, a light
// muzzle, black nose and eyes, ear hollows, fur noise and a ground shadow. Rig, 32 x 40 frame, ground anchor, ~1.1 m
// shoulder height and animation contract unchanged; the leather ramp stays the recoloured body ramp.
export const meta = { brief: 'family-y-cap', pass: 'x1', notes: 'decorated: hand-shaded leather fur, round head with ears and light muzzle in S, rump and stub tail in N, blunt profile in W/E, darker legs, claws, ground shadow', mirror: false, recolour: 'leather' };

const GROUND = 3; // px above the frame's bottom: the paws stand on row 37 (the shape gate's pivot is row 39)
const SCALE = 0.8; // on all fours the bear stands ~1.1 m at the hump (its 1.6 m is the reared height)

function layout(ctx) {
  const [w, h] = ctx.size, X = v => (v * w * SCALE) / 32, ground = h - GROUND;
  const opts = { height: X(21), ground, proportions: { spine: 0.74, neck: 0.2, head: 0.3, tail: 0.14, leg_up: 0.17, leg_lo: 0.15, barrel: 0.6, legSep: 0.22, hindAt: 0.06, foreAt: 0.86 } };
  const rig = ctx.lib.rigs.body('quadruped', ctx, opts);
  const P0 = rig.pose(ctx.state, ctx.t);
  // the bear carries its head low and forward: the neck bends down from the shoulders, the head levels out
  const P = rig.pose(ctx.state, ctx.t, { angles: { neck: P0.angles.neck - 72, head: P0.angles.head + 58, tail: P0.angles.tail + 40 } });
  const { sx, front, side } = rig, headR = X(3.6), showFace = front > -0.3;
  const skull = P.at('head', 0.35), muzzle = P.at('head', 1, X(0.6), 0, -X(0.4));
  const open = ctx.state === 'attack' && ctx.t > 0.4 && ctx.t < 0.85;
  return { w, h, X, rig, P, sx, front, side, headR, showFace, skull, muzzle, open, ground };
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), c = pal.leather;
  const { X, rig, P, sx, front, side, headR, showFace, skull, muzzle, open } = L;
  const R = Math.round, barrel = rig.lengths.spine, deep = X(7);
  const isSide = side > 0.5, isFront = !isSide && front > 0, isBack = !isSide && front <= 0;
  const fur = (band) => ({ mat: c, shade: 'flat', band });
  const lx = -1; // light from the upper left (direction camera.light)
  const pieces = [];
  // four thick pillar legs: the upper leg in the body's fur, the forearm, paw and claws a band darker
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const far = P.depth(`leg${e}_up`) < 0, r = X(e[0] === 'F' ? 2.3 : 2.5), foot = P.end(`leg${e}_lo`);
    const knee = P.end(`leg${e}_up`), pw = X(2.3) * (0.6 + 0.4 * side) + X(0.6) * (1 - side);
    const px = foot[0] + sx * X(0.8), py = foot[1] - X(0.3);
    const kids = [
      { type: 'capsule', name: 'leg', a: P.start(`leg${e}_up`), b: knee, r: r * 1.15, r1: r, ...fur(far ? 2 : 1) },
      { type: 'capsule', name: 'leg', a: knee, b: foot, r, r1: r * 0.9, ...fur(2) },
      { type: 'ellipse', name: 'paw', cx: px, cy: py, rx: pw, ry: X(1.1), ...fur(2) },
    ];
    if (!far) kids.push({ type: 'capsule', name: 'leg', a: P.start(`leg${e}_up`), b: knee, r: r * 0.45, r1: r * 0.3, translate: [lx * r * 0.35, 0], ...fur(1) });
    pieces.push({ z: P.depth(`leg${e}_up`), g: { type: 'group', name: 'legs', underlay: true, children: kids }, claws: far || isBack ? null : [px, py, pw] });
  }
  // stub tail: a small round tuft tucked against the rump (no point)
  const tailP = P.at('spine', 0.02, -X(1.2), 0, isBack ? X(4) : X(2.2));
  pieces.push({ z: isBack ? 0.9 : P.depth('tail') - 0.01, g: { type: 'group', name: 'tail', underlay: !isBack, children: [
    { type: 'circle', name: 'tail', cx: tailP[0], cy: tailP[1], r: X(isBack ? 1.1 : 1.3), ...fur(isBack ? 0 : 1) },
    ...(isBack ? [] : [{ type: 'circle', name: 'tail', cx: tailP[0] + lx * X(0.4), cy: tailP[1] - X(0.4), r: X(0.7), ...fur(0) }]),
  ] } });
  // the barrel: a deep, short trunk; the rump rounded at the back, the chest deep at the front
  const rump = P.at('spine', 0.12, 0, 0, X(0.4)), chest = P.at('spine', 0.85, 0, 0, -X(0.2)), mid = P.at('spine', 0.5);
  const long = barrel / 2 + X(1);
  const fw = isSide ? 1 : 0.8; // front and back views a little narrower, so the hump and head read against the shoulders
  const rx = (X(8.6) * (1 - side) + long * side) * fw, ry = deep * (isSide ? 1 : 0.8);
  // front: the shoulders sit lower so the ears stand clear beside the hump and the legs show below the chest
  const dn = isFront ? X(2) : 0;
  for (const q of [rump, chest, mid]) q[1] += dn;
  const hump = P.at('spine', 0.72, 0, 0, deep + X(1.6));
  const hrx = isSide ? X(4.6) : isFront ? X(3.6) : X(6), hry = isFront ? X(3.6) : X(3.2);
  const body = [
    { type: 'ellipse', name: 'rump', cx: rump[0], cy: rump[1], rx: (X(8) * (1 - side) + X(5.4) * side) * fw, ry: ry * 0.95, ...fur(1) },
    { type: 'ellipse', name: 'torso', cx: mid[0], cy: mid[1], rx, ry, ...fur(1) },
    { type: 'ellipse', name: 'chest', cx: chest[0], cy: chest[1], rx: (X(8.6) * (1 - side) + X(5.6) * side) * fw, ry: ry * 1.05, ...fur(1) },
    { type: 'ellipse', name: 'hump', cx: hump[0], cy: hump[1], rx: hrx, ry: hry, ...fur(1) },
    // fur light: the top of the hump and back catch the upper-left light, the belly falls into shade
    { type: 'ellipse', name: 'hump', cx: hump[0] + lx * hrx * 0.3, cy: hump[1] - hry * 0.45, rx: hrx * (isSide ? 0.55 : 0.35), ry: hry * 0.3, ...fur(0) },
    { type: 'ellipse', name: 'belly', cx: mid[0], cy: mid[1] + ry * 0.62, rx: rx * 0.72, ry: ry * 0.32, ...fur(2) },
  ];
  if (isSide) body.splice(4, 0, { type: 'ellipse', name: 'torso', cx: mid[0] - sx * X(1), cy: mid[1] - ry * 0.55, rx: rx * 0.7, ry: ry * 0.22, ...fur(0) });
  else if (isFront) body.splice(4, 0, { type: 'ellipse', name: 'torso', cx: mid[0] + lx * rx * 0.45, cy: mid[1] - ry * 0.35, rx: rx * 0.28, ry: ry * 0.4, ...fur(0) });
  pieces.push({ z: 0, g: { type: 'group', name: 'body', underlay: true, children: body } });
  // the head
  const head = [], face = [];
  if (isFront) {
    // S: a round head hung low under the hump, two ear bumps standing out past the shoulders' line, a light snout
    const hc = [chest[0], chest[1] - dn - X(3.2)], hr = X(4.4);
    for (const k of [-1, 1]) {
      const ex = hc[0] + k * hr * 1.0, ey = hc[1] - hr * 1.0;
      head.push({ type: 'circle', name: 'ear', cx: ex, cy: ey, r: X(1.9), ...fur(1) });
      face.push({ type: 'rect', name: 'ear-in', x: R(ex - 0.5), y: R(ey - 0.3), w: 1, h: 1, ...fur(2) });
    }
    head.push({ type: 'circle', name: 'skull', cx: hc[0], cy: hc[1], r: hr, ...fur(1) });
    head.push({ type: 'ellipse', name: 'skull', cx: hc[0] + lx * hr * 0.3, cy: hc[1] - hr * 0.45, rx: hr * 0.5, ry: hr * 0.3, ...fur(0) });
    const mz = [hc[0], hc[1] + hr * 0.48];
    head.push({ type: 'ellipse', name: 'snout', cx: mz[0], cy: mz[1], rx: X(2.4), ry: X(1.8), ...fur(0) });
    if (open) head.push({ type: 'ellipse', name: 'jaw', cx: mz[0], cy: mz[1] + X(1.6), rx: X(1.8), ry: X(1.1), ...fur(2) });
    const ey = R(hc[1] - hr * 0.12);
    for (const k of [-1, 1]) face.push({ type: 'rect', name: 'eye', x: R(hc[0] + k * hr * 0.42 - 0.5), y: ey, w: 1, h: 1, color: 'outline' });
    face.push({ type: 'rect', name: 'nose', x: R(mz[0] - 1), y: R(mz[1] - X(1.1)), w: 2, h: 1, color: 'outline' });
    if (open) face.push({ type: 'rect', name: 'mouth', x: R(mz[0] - 1), y: R(mz[1] + X(1.2)), w: 2, h: 1, color: 'accent.2' });
  } else if (isSide) {
    // W/E: the skull low before the hump, a round ear, a blunt light muzzle with a black nose
    const e = P.at('head', 0.05, -X(0.8), 0, headR * 1.05);
    head.push({ type: 'circle', name: 'ear', cx: e[0], cy: e[1], r: X(1.8), ...fur(1) });
    face.push({ type: 'rect', name: 'ear-in', x: R(e[0] + sx * 0.2 - 0.5), y: R(e[1]), w: 1, h: 1, ...fur(2) });
    head.push({ type: 'circle', name: 'skull', cx: skull[0], cy: skull[1], r: headR, ...fur(1) });
    head.push({ type: 'ellipse', name: 'skull', cx: skull[0] + lx * headR * 0.15, cy: skull[1] - headR * 0.5, rx: headR * 0.6, ry: headR * 0.3, ...fur(0) });
    const mz = P.at('head', 0.78, 0, 0, -headR * 0.25);
    head.push({ type: 'ellipse', name: 'snout', cx: mz[0], cy: mz[1], rx: X(2.3), ry: X(2), ...fur(0) });
    if (open) head.push({ type: 'ellipse', name: 'jaw', cx: mz[0] - sx * X(0.4), cy: mz[1] + X(2), rx: X(2), ry: X(1.1), ...fur(2) });
    face.push({ type: 'rect', name: 'nose', x: R(mz[0] + sx * X(2.2) - 0.5 - (sx > 0 ? 1 : 0)), y: R(mz[1] - X(1.2)), w: 2, h: 1, color: 'outline' });
    face.push({ type: 'rect', name: 'eye', x: R(skull[0] + sx * headR * 0.45 - 0.5), y: R(skull[1] - headR * 0.25), w: 1, h: 1, color: 'outline' });
    if (open) face.push({ type: 'rect', name: 'mouth', x: R(mz[0] - 0.5), y: R(mz[1] + X(1.3)), w: 2, h: 1, color: 'accent.2' });
  }
  if (head.length) {
    const hz = isFront ? 1 : Math.max(P.depth('head'), P.depth('neck')) + 0.02;
    const neck = isSide ? [{ type: 'capsule', name: 'neck', a: P.start('neck'), b: P.end('neck'), r: X(3.4), r1: X(3), ...fur(1) }] : [];
    pieces.push({ z: Math.max(hz, 0.5), g: { type: 'group', name: 'head', underlay: true, children: [...neck, ...head] }, face });
  }
  for (const p of pieces.sort((a, b) => a.z - b.z)) {
    s.add(p.g);
    if (p.face) for (const f of p.face) s.add(f);
    if (p.claws) {
      const [px, py, pw] = p.claws, n = isSide ? 2 : 3, y = R(py + X(0.6));
      for (let i = 0; i < n; i++) {
        const x = isSide ? R(px + sx * (pw - 0.5) - (sx > 0 ? 1 : 0) - sx * i * 1.5) : R(px - 1.5 + i * 1.5);
        s.add({ type: 'rect', name: 'claw', x, y, w: 1, h: 1, color: 'stone.0' });
      }
    }
  }
  return ctx.lib.proc(s)
    .add('materialNoise', { part: ['torso', 'rump', 'chest', 'hump'], amount: 0.12, scale: 2, seed: ctx.variant ?? 0 })
    .add('groundShadow', { cx: ctx.size[0] / 2, cy: L.ground, rx: isSide ? X(11) : X(8) })
    .render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.skull.map(Math.round), hand: L.muzzle.map(Math.round) };
  delete a.tail;
  return a;
};
