// family-y-cap base.v7 (x2, from base.v6) — the retry after the blind review ("reads as a gorilla, not a bear"). One
// thing changed: the bear's anatomy, redrawn as a bear in every facing, keeping the rig, the 32 x 40 frame, the ground
// anchor, the anchors and the animation contract. W/E: a long low body with a clear shoulder hump over the front legs,
// the back sloping to a round rump; the head carried low before the hump with a protruding light muzzle ending in a dark
// nose and a round ear on top; four straight pillar legs standing plantigrade on flat paws (no knuckle stance). S: a
// round head with two round ears standing proud of the shoulder line, a light protruding muzzle with a dark nose, two
// straight front pillars on flat paws. N: the hump and the ears over a round rump, a stub tail, the hind pillars. The
// fur is shaded in bands that follow the back's line (each mass is lit along its top and darkens downwards: lighter on
// the back, darker low, legs darkest), not pillowed. The leather ramp stays the recoloured body ramp.
export const meta = { brief: 'family-y-cap', pass: 'x2', notes: 'bear anatomy: protruding muzzle with dark nose, two round ears, shoulder hump, plantigrade pillar legs on flat paws; fur bands follow the back (light top, dark low)', mirror: false, recolour: 'leather' };

const GROUND = 3; // px above the frame's bottom: the ground shadow's row; the near paws reach row 39 (the shape gate's pivot), the far ones a row higher
const SCALE = 0.8; // on all fours the bear stands ~1.1 m at the hump (its 1.6 m is the reared height)
const ANG = P0 => ({ neck: P0.angles.neck - 72, head: P0.angles.head + 58, tail: P0.angles.tail + 40 });

function layout(ctx) {
  const [w, h] = ctx.size, X = v => (v * w * SCALE) / 32, ground = h - GROUND;
  const opts = { height: X(21), ground, proportions: { spine: 0.74, neck: 0.2, head: 0.3, tail: 0.14, leg_up: 0.17, leg_lo: 0.15, barrel: 0.6, legSep: 0.22, hindAt: 0.06, foreAt: 0.86 } };
  const rig = ctx.lib.rigs.body('quadruped', ctx, opts);
  const P0 = rig.pose(ctx.state, ctx.t);
  // the bear carries its head low and forward: the neck bends down from the shoulders, the head levels out
  const P = rig.pose(ctx.state, ctx.t, { angles: ANG(P0) });
  const N0 = rig.pose('idle', 0), N = rig.pose('idle', 0, { angles: ANG(N0) }); // the neutral stance, for offsets
  const { sx, front, side } = rig, headR = X(3.6), showFace = front > -0.3;
  const skull = P.at('head', 0.35), muzzle = P.at('head', 1, X(0.6), 0, -X(0.4));
  const open = ctx.state === 'attack' && ctx.t > 0.4 && ctx.t < 0.85;
  return { w, h, X, rig, P, N, sx, front, side, headR, showFace, skull, muzzle, open, ground };
}

export function render(ctx) {
  const s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx);
  const { P, N, sx, side, front, open } = L, k = L.w / 32, R = Math.round;
  const isSide = side > 0.5, isFront = !isSide && front > 0;
  const dir = isSide ? (sx > 0 ? 1 : -1) : 1;
  // the body's motion from the rig: its shift and bob against the neutral stance, the head's own lunge
  const dx = (P.start('spine')[0] - N.start('spine')[0]) * dir / k * (isSide ? 0.5 : 1), bob = (P.start('spine')[1] - N.start('spine')[1]) / k;
  const hdx = (P.end('head')[0] - N.end('head')[0]) * dir / k - dx, hdy = (P.end('head')[1] - N.end('head')[1]) / k - bob;
  // design coordinates: a 32 x 40 frame drawn facing east (W mirrors), the paws on row 37
  // drawn 1.12x about the paws' centre so the hump stands ~1.1 m (the height check); W/E sit 1.8 px back to fit the lunge
  const U = 1.12, ox = isSide ? -1.8 : 0;
  const gx = x => (16 + dir * (x + ox - 16) * U) * k, gy = y => (37 - (37 - y) * U) * k;
  const B = (x, y) => [gx(x + dx), gy(y + bob)];
  const fur = band => ({ mat: 'leather', shade: 'flat', band });
  const sh = (o, ox = 0, oy = 0) => {
    const q = { ...o };
    if ('cx' in q) { q.cx = gx(q.cx + dx + ox); q.cy = gy(q.cy + bob + oy); }
    if (q.a) { q.a = B(q.a[0] + ox, q.a[1] + oy); q.b = B(q.b[0] + ox, q.b[1] + oy); }
    for (const kk of ['r', 'r1', 'rx', 'ry']) if (q[kk] != null) q[kk] *= k * U;
    return q;
  };
  // a fur mass: lit along its top edge, mid below, dark low — bands follow the mass's own outline, never pillowed
  const mass = (name, shapes, light = 1.4, dark = 5.5, top = 0) => {
    const u = { type: 'union', shapes: shapes.map(o => sh(o)) };
    const cut = oy => ({ type: 'intersect', shapes: [u, { type: 'union', shapes: shapes.map(o => sh(o, 0, oy)) }] });
    return { type: 'group', name, underlay: true, children: [
      { ...u, name, ...fur(top) },
      { ...cut(light), name, ...fur(1) },
      { ...cut(dark), name, ...fur(2) },
    ] };
  };
  // a straight pillar leg on a flat, plantigrade paw; the walk swings the foot from the rig
  const leg = (e, x, top, groundY, band, r = 2) => {
    const lo = `leg${e}_lo`, up = `leg${e}_up`;
    const fdx = (P.end(lo)[0] - P.start(up)[0]) * dir / k - (N.end(lo)[0] - N.start(up)[0]) * dir / k;
    // the rig's feet are absolute: a paw leaves the ground only when its foot rises, never in the attack
    const lift = ctx.state === 'attack' ? 0 : Math.max(0, (N.end(lo)[1] - P.end(lo)[1]) / k);
    const fx = x + fdx - (ctx.state === 'attack' ? dx : 0), fy = groundY - lift; // in the lunge the paws stay planted
    const kids = [
      { type: 'capsule', name: 'leg', a: [gx(x + dx), gy(top + bob)], b: [gx(fx + dx), gy(fy - r - 0.2)], r: r * k * U, r1: (r - 0.1) * k * U, ...fur(band) },
      // the paw: flat on the ground, a little longer forward than the leg is wide
      { type: 'ellipse', name: 'paw', cx: gx(fx + dx + (isSide ? 0.7 : 0)), cy: gy(fy - 0.9), rx: (isSide ? r + 1.1 : r + 0.6) * k * U, ry: 1.1 * k * U, ...fur(2) },
    ];
    return { g: { type: 'group', name: 'legs', underlay: true, children: kids }, paw: [fx, fy, r] };
  };
  const claws = ([fx, fy, r], n) => {
    for (let i = 0; i < n; i++) {
      const x = isSide ? fx + 2.2 - i * 1.2 : fx - 1.2 + i * 1.2;
      s.add({ type: 'rect', name: 'claw', x: R(gx(x + dx) - 0.5), y: R(gy(fy - 1)), w: 1, h: 1, color: 'stone.0' });
    }
  };
  const px = (name, x, y, color, w = 1, h = 1) => s.add({ type: 'rect', name, x: R(gx(x + dx) - (dir < 0 ? w - 1 : 0) - 0.5), y: R(gy(y + bob) - 0.5), w, h, color });

  if (isSide) {
    // far legs first, a band darker and a pixel higher
    const farF = leg(sx > 0 ? 'FR' : 'FL', 17.4, 28, 37.6, 2), farB = leg(sx > 0 ? 'BR' : 'BL', 7.4, 28, 37.6, 2);
    s.add(farB.g); s.add(farF.g);
    // near legs: straight pillars on flat paws
    const nearB = leg(sx > 0 ? 'BL' : 'BR', 9.2, 29, 38.6, 1, 2.2), nearF = leg(sx > 0 ? 'FL' : 'FR', 19.4, 29, 38.6, 1, 2);
    s.add(nearB.g); s.add(nearF.g);
    // the body: round rump, back rising to the shoulder hump, deep chest
    s.add(mass('body', [
      { type: 'ellipse', cx: 9.5, cy: 26.6, rx: 5, ry: 4.9 },
      { type: 'ellipse', cx: 13.5, cy: 26.6, rx: 7, ry: 4.4 },
      { type: 'ellipse', cx: 16.8, cy: 24.2, rx: 4.6, ry: 4.4 },
      { type: 'ellipse', cx: 19.2, cy: 27.6, rx: 3.6, ry: 3.8 },
    ], 1.4, 5.8));
    // the head, low before the hump: a round skull, a round ear on top, a protruding muzzle
    const hx = hdx, hy = hdy;
    s.add(mass('head', [
      { type: 'capsule', a: [20.2 + hx * 0.4, 25.8 + hy * 0.4], b: [23 + hx, 28 + hy], r: 2.9 },
      { type: 'circle', cx: 22.3 + hx, cy: 24.7 + hy, r: 1.9 },
      { type: 'circle', cx: 23.8 + hx, cy: 27.6 + hy, r: 3.3 },
      { type: 'capsule', a: [26 + hx, 29.6 + hy], b: [28.2 + hx, 29.8 + hy], r: 1.7, r1: 1.5 },
    ], 1.2, 4.6, 1));
    // the light muzzle, the ear's hollow
    s.add({ ...sh({ type: 'ellipse', cx: 27.3 + hx, cy: 30.1 + hy, rx: 1.8, ry: 1 }), name: 'snout', ...fur(0) });
    if (open) s.add({ ...sh({ type: 'capsule', a: [25 + hx, 31.6 + hy], b: [27.6 + hx, 31.8 + hy], r: 0.9 }), name: 'jaw', ...fur(2), underlay: true });
    px('ear-in', 22.3 + hx, 24.8 + hy, 'leather.2');
    px('nose', 29.3 + hx, 29 + hy, 'outline', 1, 2);
    px('eye', 25.4 + hx, 27 + hy, 'outline');
    if (open) px('mouth', 26.6 + hx, 30.8 + hy, 'accent.2', 2, 1);
    claws(nearB.paw, 2); claws(nearF.paw, 2);
  } else if (isFront) {
    // S: the bulk behind, the front pillars, then the head standing proud of the shoulder line
    const hb = leg('BL', 10.4, 29, 37.6, 2, 1.6), hb2 = leg('BR', 21.6, 29, 37.6, 2, 1.6);
    s.add(hb.g); s.add(hb2.g);
    const fl = leg('FR', 12.3, 29, 38.6, 1, 2), fr = leg('FL', 19.7, 29, 38.6, 1, 2);
    s.add(fl.g); s.add(fr.g);
    s.add(mass('body', [
      { type: 'ellipse', cx: 16, cy: 24.8, rx: 7, ry: 3 },
      { type: 'ellipse', cx: 16, cy: 28, rx: 7.2, ry: 4.6 },
    ], 1.4, 5.6));
    const hy = Math.max(0, hdy) * 0.6;
    s.add(mass('head', [
      { type: 'circle', cx: 12.4, cy: 21.8 + hy, r: 1.9 },
      { type: 'circle', cx: 19.6, cy: 21.8 + hy, r: 1.9 },
      { type: 'circle', cx: 16, cy: 25.2 + hy, r: 4.1 },
    ], 1.2, 6.2));
    // the muzzle stands out of the face: light, with a darker chin under it and the nose on top
    s.add({ ...sh({ type: 'ellipse', cx: 16, cy: 27.4 + hy, rx: 2.4, ry: 1.8 }), name: 'snout', ...fur(0) });
    if (open) s.add({ ...sh({ type: 'ellipse', cx: 16, cy: 29.4 + hy, rx: 1.7, ry: 0.9 }), name: 'jaw', ...fur(2) });
    px('ear-in', 12.4, 22 + hy, 'leather.2'); px('ear-in', 19.6, 22 + hy, 'leather.2');
    px('nose', 15.5, 26.5 + hy, 'outline', 2, 1);
    px('eye', 13.6, 24.6 + hy, 'outline'); px('eye', 18.4, 24.6 + hy, 'outline');
    if (open) px('mouth', 15.5, 28.6 + hy, 'accent.2', 2, 1);
    claws(fl.paw, 3); claws(fr.paw, 3);
  } else {
    // N: the ears over the hump, the round rump with a stub tail, the hind pillars
    const ff = leg('FL', 11.2, 29, 37.6, 2, 1.6), ff2 = leg('FR', 20.8, 29, 37.6, 2, 1.6);
    s.add(ff.g); s.add(ff2.g);
    const bl = leg('BL', 12.3, 30, 38.6, 1, 2.1), br = leg('BR', 19.7, 30, 38.6, 1, 2.1);
    s.add(bl.g); s.add(br.g);
    s.add(mass('head', [
      { type: 'circle', cx: 12.9, cy: 20, r: 1.6 },
      { type: 'circle', cx: 19.1, cy: 20, r: 1.6 },
      { type: 'circle', cx: 16, cy: 22.2, r: 2.9 },
    ], 1.2, 5, 1));
    s.add(mass('body', [
      { type: 'ellipse', cx: 16, cy: 25.4, rx: 6, ry: 2.8 },
      { type: 'ellipse', cx: 16, cy: 28.2, rx: 7.2, ry: 4.8 },
    ], 1.4, 7));
    s.add({ ...sh({ type: 'ellipse', cx: 16, cy: 26.4, rx: 1.1, ry: 0.9 }), name: 'tail', ...fur(0) });
  }
  return ctx.lib.proc(s)
    .add('materialNoise', { part: ['body'], amount: 0.1, scale: 2, seed: ctx.variant ?? 0 })
    .add('groundShadow', { cx: ctx.size[0] / 2, cy: L.ground, rx: isSide ? L.X(11) : L.X(8) })
    .render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.skull.map(Math.round), hand: L.muzzle.map(Math.round) };
  delete a.tail;
  return a;
};
