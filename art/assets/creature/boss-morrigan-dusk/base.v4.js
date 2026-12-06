// boss-morrigan-dusk base.v4 (u1, from base.v3, the version the owner saw) — SHAPE DRAFT. One change, the owner's note
// (Robert, 2026-11-30, art redo wave 7): "Sawtooth mantle hides the arms; four facings nearly identical." The silhouette
// is redrawn: the spread sawtooth wings are gone; the mantle of dusk is now a tall torn cape that hangs from the
// shoulders behind her (a bell that turns with the body, close at the shoulders, wider toward a deeply torn hem on the
// floor), so the long clawed arms (her exaggerated part, now longer) are drawn in the body's own 3D frame and held out
// clear of it: elbows bent out to the sides, the off hand hanging low with long claws spread down, the staff hand out to
// her right. Each facing is now drawn at its own turn instead of two mirrored pairs (s toward the lower left, e toward
// the lower right, w toward the upper left, n toward the upper right), so the staff stays in her right hand and the four
// silhouettes differ: from the front the cape shows only as a torn fringe behind her, from behind it covers the shroud
// and the arms reach out from under it. The crowned hood, neck, legless shroud with tails, staff, orb accent and the
// attack's overhead arc are kept; feet (the tails and torn hem) stay on the pivot row (ground = h - 1), so the ground
// anchor does not move. Flat materials (shape stage): no proc layers, no decals, no finish.
//
// boss-morrigan-dusk base.v3 (r3) — DECORATE from base.v2 (lit masses, a face in the hood, decals, proc noise and AO).
// boss-morrigan-dusk base.v2 (r2) — SHAPE REDRAW from base.v1 (horned head on a neck, tapered torso, sawtooth raven
// mantle, the crescent staff held out with its orb the one bright accent; hem tails on the pivot row).
// base.v1 (r1) — SHAPE DRAFT on the shared biped rig at 7.3 m: deep hood with two points of light, legless shroud
// thinning into ragged tails, crescent crown, staff with a glowing orb. The shroud is the recoloured ramp (grass, as
// the family).
export const meta = { brief: 'boss-morrigan-dusk', pass: 'u1', notes: 'shape draft: torn cape hanging behind, long clawed arms held clear of it, four facings each at its own turn', mirror: false, recolour: 'grass' };

// each facing its own three-quarter turn (s front-left, e front-right, w back-left, n back-right); no mirrored pairs
const YAW = { s: 'sw', e: 'se', w: 'nw', n: 'ne' };
const HEIGHT_M = 7.3, RIG_K = 0.82; // the rig's head top; the crown's horns rise above it to the brief's height

// the staff grip (forward, down from the hip, in H) and its angle (180 = straight up, + forward)
const GRIP = {
  idle: [[-0.04, -0.24, 186], [-0.04, -0.23, 186]],
  walk: [[0.0, -0.24, 182], [-0.06, -0.23, 188], [0.0, -0.24, 182], [-0.06, -0.23, 188]],
  attack: [[-0.04, -0.6, 205], [0.1, -0.64, 160], [0.24, -0.44, 100], [0.2, -0.38, 140]],
};
const ZR = 0.36; // the staff hand held out to her right
// the off hand (claws): forward, up from the hip, out to her left (in H) — low and wide at rest, raised in the cast
const OFF = {
  idle: [[0.0, -0.04, -0.46], [0.0, -0.03, -0.46]],
  walk: [[0.06, -0.03, -0.45], [0.0, -0.02, -0.46], [-0.06, -0.03, -0.45], [0.0, -0.02, -0.46]],
  attack: [[0.06, 0.12, -0.34], [0.14, 0.3, -0.32], [0.3, 0.4, -0.28], [0.22, 0.24, -0.32]],
};

function layout(ctx) {
  const [w, h] = ctx.size, metre = ctx.dir.scale.metre ?? 16, ground = h - 1, H = Math.round(HEIGHT_M * metre * RIG_K);
  const U = v => v * H;
  const rig = ctx.lib.rigs.body('biped', ctx, { facing: YAW[ctx.facing] ?? 'sw', ground, height: H,
    proportions: { head: 0.15, neck: 0.07, arm_up: 0.19, arm_lo: 0.19, leg_up: 0.1, leg_lo: 0.1, armSep: 0.2, legSep: 0.08 } });
  const state = GRIP[ctx.state] ? ctx.state : 'idle', fr = (ctx.logical ?? ctx.frame) % GRIP[state].length;
  const [gx, gy, theta] = GRIP[state][fr], off = OFF[state][fr % OFF[state].length];
  const P = rig.pose(ctx.state, ctx.t);
  const B = (f, up, z) => P.at('hip', 0, f, z, up); // a body point: forward, up from the hip, to her right (px)
  const t3 = [Math.sin(theta * Math.PI / 180), -Math.cos(theta * Math.PI / 180)];
  const G3 = [U(gx), -U(gy)], at3 = k => [G3[0] + t3[0] * U(k), G3[1] + t3[1] * U(k)];
  const zR = U(ZR), grip = B(...at3(0), zR), tip = B(...at3(0.5), zR), butt = B(...at3(-0.36), zR);
  const n3 = [t3[1], -t3[0]];
  const pt = (k, m) => { const a = at3(k); return B(a[0] + n3[0] * U(m), a[1] + n3[1] * U(m), zR); };
  const orb = pt(0.6, 0), hornA = [pt(0.5, 0.0), pt(0.53, 0.08), pt(0.64, 0.1), pt(0.7, 0.06)], hornB = [pt(0.5, 0.0), pt(0.53, -0.08), pt(0.64, -0.1), pt(0.7, -0.06)];
  const claw = B(U(off[0]), U(off[1]), U(off[2]));
  return { w, h, H, U, rig, P, B, theta, front: rig.front, ground, zR, grip, tip, butt, orb, hornA, hornB, claw, off, G3 };
}

const smooth = pts => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
  let d = `M${m(pts[n - 1], pts[0]).join(' ')}`;
  for (let i = 0; i < n; i++) d += ` Q${pts[i].join(' ')} ${m(pts[i], pts[(i + 1) % n]).join(' ')}`;
  return d + ' Z';
};
const poly = pts => `M${pts.map(p => p.map(v => v.toFixed(2)).join(' ')).join(' L')} Z`;

// the screen outline of a stack of rings (top first): each ring's extreme left and right points, so the mass turns with
// the facing; `jag` adds a ragged lower edge to the last ring
function ringOutline(rings, jag = [], floor = Infinity) {
  const left = [], right = [], A = 24;
  let low = [];
  rings.forEach((ring, ri) => {
    const pts = [];
    for (let i = 0; i < A; i++) {
      const a = (i / A) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      pts.push(ring.at(c * (c > 0 ? ring.rf : ring.rb), sn * ring.rs));
    }
    const l = pts.reduce((p, q) => (q[0] < p[0] ? q : p)), r = pts.reduce((p, q) => (q[0] > p[0] ? q : p));
    left.push(l); right.push(r);
    if (ri === rings.length - 1) low = pts.filter(p => p[1] >= (l[1] + r[1]) / 2 - 0.5).sort((p, q) => p[0] - q[0]);
  });
  const bottom = low.map((p, i) => [p[0], Math.min(floor, p[1] + (jag[i % jag.length] ?? 0))]);
  return [...left, ...bottom.slice(1, -1), ...right.reverse()];
}

function draw(ctx) {
  const { pal } = ctx.dir, L = layout(ctx);
  const s = ctx.lib.t2.scene(...ctx.size, { light: ctx.dir.camera.light }), { U, P, B, front, ground } = L;
  const body = pal.grass, back = front < 0;
  const sp = (u, f, z) => P.at('spine', u, f, z, 0), hd = (u, f, z) => P.at('head', u, f, z, 0);
  const cap = (name, a, b, r, r1, mat = body, band = 1) => ({ type: 'capsule', name, underlay: true, a, b, r, r1, mat, shade: 'flat', band });
  const ring = (fn, rf, rb, rs) => ({ at: (f, z) => fn(f, z), rf: U(rf), rb: U(rb), rs: U(rs) });
  const hipAt = (up, f0 = 0) => (f, z) => B(f + U(f0), U(up), z);
  const sway = P.walking ? Math.sin((ctx.t ?? 0) * Math.PI * 2) : 0;

  // the mantle of dusk: a tall cape hung from the shoulders behind her, close at the top, widening to a torn hem that
  // drags on the floor in long rags (the torn points sway with the walk)
  const rags = [0.0, 0.12, -0.02, 0.16, 0.0, 0.1, -0.03, 0.15, 0.02, 0.13, -0.02, 0.16, 0.01].map((v, i) => U(v + (i % 2 ? 0.01 * sway : 0)));
  const mantle = ringOutline([
    ring((f, z) => sp(0.97, f - U(0.03), z), 0.04, 0.07, 0.13),
    ring((f, z) => sp(0.8, f - U(0.05), z), 0.04, 0.1, 0.17),
    ring((f, z) => sp(0.4, f - U(0.08), z), 0.03, 0.13, 0.22),
    ring(hipAt(0.12, -0.1), 0.04, 0.12, 0.27),
    ring(hipAt(0.02, -0.12), 0.05, 0.13, 0.31),
  ], rags, ground);

  // the shroud: narrow shoulders under the cape, a pinched waist, flaring to a ragged hem above the floor
  const shroud = ringOutline([
    ring((f, z) => sp(1.0, f, z), 0.05, 0.06, 0.08),
    ring((f, z) => sp(0.9, f, z), 0.08, 0.08, 0.15),
    ring((f, z) => sp(0.75, f, z), 0.08, 0.08, 0.12),
    ring((f, z) => sp(0.45, f, z), 0.055, 0.06, 0.065),
    ring((f, z) => sp(0.15, f, z), 0.065, 0.07, 0.08),
    ring(hipAt(-0.06), 0.12, 0.12, 0.15),
    ring(hipAt(-0.13), 0.15, 0.15, 0.19),
  ], [U(0.03), -U(0.005), U(0.045), U(0.01), U(0.035), -U(0.01), U(0.05), U(0.015), U(0.025), U(0.0)]);

  // ragged tails from the hem toward the floor, stepping with the rig's legs
  const tails = [['legL_lo', -0.06, -0.1, -0.04, -0.04, 0.035], ['legL_lo', 0.06, -0.03, 0.03, 0.0, 0.04], ['legR_lo', 0.05, 0.06, 0.0, 0.02, 0.04], ['legR_lo', -0.08, 0.12, -0.05, 0.05, 0.035]]
    .map(([leg, f0, z0, ft, zt, r]) => {
      const zl = leg === 'legL_lo' ? -U(0.08) : U(0.08), a = B(U(f0), U(-0.1), U(z0)), e = P.at(leg, 1, U(ft), U(zt) - zl, 0);
      return cap('tail', a, [e[0], ground - 1], U(r), U(0.006));
    });

  // the hood, a thin neck under it, and the crescent crown of two horns sweeping out and up from its temples
  const hood = ringOutline([
    ring((f, z) => hd(1.1, f, z), 0.02, 0.03, 0.025),
    ring((f, z) => hd(0.9, f, z), 0.07, 0.08, 0.075),
    ring((f, z) => hd(0.6, f, z), 0.095, 0.1, 0.09),
    ring((f, z) => hd(0.28, f, z), 0.08, 0.09, 0.075),
    ring((f, z) => hd(0.02, f, z), 0.045, 0.06, 0.045),
  ]);
  const neck = cap('neck', sp(0.95, 0, 0), hd(0.1, 0, 0), U(0.032), U(0.03), pal.cloth, 1);
  const crown = [-1, 1].map(sg => {
    const pts = [hd(0.75, 0, sg * U(0.07)), hd(1.2, -U(0.01), sg * U(0.17)), hd(1.75, -U(0.02), sg * U(0.2)), hd(2.25, -U(0.02), sg * U(0.12))];
    return { type: 'group', name: 'crown-horn', underlay: true, children: [cap('horn', pts[0], pts[1], U(0.034), U(0.027), pal.metal, 1), cap('horn', pts[1], pts[2], U(0.027), U(0.018), pal.metal, 1), cap('horn', pts[2], pts[3], U(0.018), U(0.008), pal.metal, 1)] };
  });
  const circlet = cap('circlet', hd(0.8, U(0.05), -U(0.08)), hd(0.8, U(0.05), U(0.08)), U(0.022), U(0.022), pal.metal, 1);

  // the long arms, in the body's own frame: a shoulder at the top of the spine, an elbow bent out to the side and a
  // little back, the forearm down to the hand; a narrow sleeve, and on the off hand long claws spread down and forward
  const shoulderOf = sg => sp(0.9, 0, sg * U(0.15));
  const arm = side => {
    const sg = side === 'R' ? 1 : -1, sh = shoulderOf(sg);
    const hand = side === 'R' ? L.grip : L.claw;
    const h3 = side === 'R' ? [L.G3[0] / L.H, L.G3[1] / L.H, ZR] : L.off;
    // the elbow: halfway between the shoulder (about 0.5 up from the hip) and the hand, pushed out and back
    const e3 = [h3[0] * 0.4 - 0.06, (0.5 + h3[1]) / 2 + 0.04, sg * (Math.abs(h3[2]) + 0.06)];
    const elbow = B(U(e3[0]), U(e3[1]), U(e3[2]));
    const parts = [cap('upper-arm', sh, elbow, U(0.04), U(0.032)), cap('forearm', elbow, hand, U(0.034), U(0.026))];
    if (side === 'L') {
      const dx = hand[0] - elbow[0], dy = hand[1] - elbow[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l], n = [-d[1], d[0]];
      for (const k of [-1, 0, 1]) parts.push(cap('claw', hand, [hand[0] + d[0] * U(0.13) + n[0] * k * U(0.06), hand[1] + d[1] * U(0.13) + n[1] * k * U(0.06) + U(0.02)], U(0.016), U(0.004), body, 1));
      parts.push({ type: 'circle', name: 'palm', cx: hand[0], cy: hand[1], r: U(0.03), mat: body, shade: 'flat', band: 1 });
    } else parts.push({ type: 'circle', name: 'fist', cx: hand[0], cy: hand[1], r: U(0.03), mat: body, shade: 'flat', band: 1 });
    return { type: 'group', name: `arm-${side}`, underlay: true, children: parts };
  };
  const [farArm, nearArm] = P.far(['armL_up', 'armR_up']).map(n => n[3]);

  const staff = () => {
    s.add({ type: 'group', name: 'staff', underlay: true, children: [
      cap('shaft', L.butt, L.tip, U(0.016), U(0.014), pal.leather, 1),
      ...[L.hornA, L.hornB].flatMap(hn => [cap('crescent', hn[0], hn[1], U(0.02), U(0.017), pal.metal, 1), cap('crescent', hn[1], hn[2], U(0.017), U(0.012), pal.metal, 1), cap('crescent', hn[2], hn[3], U(0.013), U(0.008), pal.metal, 1)]),
    ] });
    s.add({ type: 'circle', name: 'orb', underlay: true, cx: L.orb[0], cy: L.orb[1], r: U(0.042), mat: pal.glow, shade: 'flat', band: 0 });
  };
  const mantleNode = { type: 'path', name: 'mantle', underlay: true, mat: body, shade: 'flat', band: 2, d: poly(mantle) };
  const behind = back || L.theta >= 190;

  if (!back) {
    // from the front the cape is a dark torn fringe behind her
    s.add(mantleNode);
    if (behind) staff();
    s.add(arm(farArm));
    for (const t of tails) s.add(t);
    s.add({ type: 'path', name: 'shroud', underlay: true, mat: body, shade: 'flat', band: 1, d: smooth(shroud) });
    for (const c of crown) s.add(c);
    s.add(neck);
    s.add({ type: 'path', name: 'hood', underlay: true, mat: body, shade: 'flat', band: 1, d: smooth(hood) });
    s.add(circlet);
    const v = hd(0.45, U(0.07), 0);
    s.add({ type: 'ellipse', name: 'void', cx: v[0], cy: v[1], rx: U(0.05), ry: U(0.065), color: 'outline' });
    for (const e of [-1, 1]) { const p = hd(0.52, U(0.1), e * U(0.03)); s.add({ type: 'rect', name: 'eye-point', x: Math.round(p[0]), y: Math.round(p[1]), w: 2, h: 1, color: 'glow.0' }); }
    s.add(arm(nearArm));
    if (!behind) staff();
  } else {
    // from behind the cape covers the shroud and the arms' roots; the arms reach out from under it
    staff();
    for (const t of tails) s.add(t);
    s.add({ type: 'path', name: 'shroud', underlay: true, mat: body, shade: 'flat', band: 1, d: smooth(shroud) });
    s.add(arm(farArm));
    s.add(arm(nearArm));
    s.add(neck);
    s.add(mantleNode);
    for (const c of crown) s.add(c);
    s.add({ type: 'path', name: 'hood', underlay: true, mat: body, shade: 'flat', band: 1, d: smooth(hood) });
  }
  return { grid: s.render(), L };
}

export function render(ctx) {
  return draw(ctx).grid;
}

// head, hand (the staff's grip) and orb (where spells leave)
export const anchors = ctx => {
  const L = layout(ctx), head = L.P.at('head', 0.5, 0, 0, 0);
  return { head: [Math.round(head[0]), Math.round(head[1])], hand: [Math.round(L.grip[0]), Math.round(L.grip[1])], orb: [Math.round(L.orb[0]), Math.round(L.orb[1])] };
};
