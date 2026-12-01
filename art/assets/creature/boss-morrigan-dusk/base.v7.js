// base.v7: the same source as base.v6, recorded under Robert's choice (Robert chose Approve 7, list Eshkal on the wave 7 card (2026-12-01)).
// boss-morrigan-dusk base.v6 (x2, from base.v5) — the blind reviewer's notes on base.v5 (6): the arms were stiff
// rectangular tubes with square joints and the hood a box (the no-boxy-bodies-or-heads rule), and the face void a flat
// near-black fill. Changed only those three: each arm is now one tapered, curved sleeve (a tube along two tangent-joined
// curves, wide at the shoulder, narrowing to the wrist, bending smoothly at the elbow) with the hand and the claw
// cluster kept; the hood is a rounded peaked cowl (a teardrop that rises to a soft point between the horns and drapes
// wider onto the shoulders) still carrying the horned crown and the gold circlet; the face void is the body ramp's
// darkest step with a thin lit lip along the opening's top, the ember eyes kept. The orb staff below the crown, the
// bell robe and cape, the rig, frame size, ground anchor and the animation contract are unchanged.
//
// boss-morrigan-dusk base.v5 (x1, from base.v4, the shape Robert approved on 2026-12-01) — DECORATE, with the outline
// notes fixed as far as they need (own 6, blind 6.5): the staff head no longer sits at crown height as a second horned
// head (the staff is shorter above the grip and ends in a plain glowing orb in a small metal cup, below the crown line);
// the arms bend clearly at the elbow, with thicker forearms (4-5 px) and the off hand raised to the waist in one claw
// cluster instead of hanging to the floor like a crutch; the cape and the robe are curved bells that flare to the hem
// instead of straight trapezoids; the hood has more cranium. Decoration: lit masses (normal shading on the robe, hood
// and cape, cyl on limbs, horns and staff), a dusk-blue cloth cape so the grass body stays the dominant hue, a gold
// circlet (boss only), ember eyes in the hood's void, the orb the one bright accent; proc: ao, faint cloth noise, a
// dark sash and a gold clasp on the robe front, fold lines on the cape, and a ground shadow. Rig, frame size, ground
// anchor (hem on the pivot row) and the animation contract are unchanged.
//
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
export const meta = { brief: 'boss-morrigan-dusk', pass: 'x2', notes: 'tapered curved sleeves bending at the elbow (claws kept), rounded peaked cowl under the horned crown, face void lifted to the body ramp darkest step with a thin rim', mirror: false, recolour: 'grass' };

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
// the off hand (claws): forward, up from the hip, out to her left (in H) — held at the waist, a little forward, so the
// arm bends at the elbow (v5: no longer hanging to the floor); raised in the cast
const OFF = {
  idle: [[0.12, 0.27, -0.3], [0.12, 0.28, -0.3]],
  walk: [[0.16, 0.27, -0.29], [0.11, 0.29, -0.3], [0.06, 0.27, -0.29], [0.11, 0.29, -0.3]],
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
  // v5: the staff ends lower (a plain orb in a cup at chin height, below the crown line); the butt reaches nearer the floor
  const zR = U(ZR), grip = B(...at3(0), zR), tip = B(...at3(0.34), zR), butt = B(...at3(-0.42), zR);
  const n3 = [t3[1], -t3[0]];
  const pt = (k, m) => { const a = at3(k); return B(a[0] + n3[0] * U(m), a[1] + n3[1] * U(m), zR); };
  const orb = pt(0.4, 0), cup = [pt(0.33, 0), pt(0.37, 0)], cupL = pt(0.375, 0.035), cupR = pt(0.375, -0.035);
  const claw = B(U(off[0]), U(off[1]), U(off[2]));
  return { w, h, H, U, rig, P, B, theta, front: rig.front, ground, zR, grip, tip, butt, orb, cup, cupL, cupR, claw, off, G3 };
}

const smooth = pts => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
  let d = `M${m(pts[n - 1], pts[0]).join(' ')}`;
  for (let i = 0; i < n; i++) d += ` Q${pts[i].join(' ')} ${m(pts[i], pts[(i + 1) % n]).join(' ')}`;
  return d + ' Z';
};
const poly = pts => `M${pts.map(p => p.map(v => v.toFixed(2)).join(' ')).join(' L')} Z`;
// a ringOutline drawn as a bell: its two sides (n points each) as smooth curves, the torn hem between them kept sharp
const bell = (pts, n) => {
  const f = p => p.map(v => v.toFixed(2)).join(' '), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const side = q => { let d = ''; for (let i = 1; i < q.length - 1; i++) d += ` Q${f(q[i])} ${f(m(q[i], q[i + 1]))}`; return d + ` L${f(q[q.length - 1])}`; };
  const L = pts.slice(0, n), R = pts.slice(pts.length - n), hem = pts.slice(n, pts.length - n);
  return `M${f(L[0])}${side(L)}${hem.map(p => ` L${f(p)}`).join('')} L${f(R[0])}${side(R)} Z`;
};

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
  // v5: limbs, horns, staff and tails are lit as tubes (cyl); masses below use normal shading
  const cap = (name, a, b, r, r1, mat = body) => ({ type: 'capsule', name, underlay: true, a, b, r, r1, mat, shade: 'cyl' });
  const ring = (fn, rf, rb, rs) => ({ at: (f, z) => fn(f, z), rf: U(rf), rb: U(rb), rs: U(rs) });
  const hipAt = (up, f0 = 0) => (f, z) => B(f + U(f0), U(up), z);
  const sway = P.walking ? Math.sin((ctx.t ?? 0) * Math.PI * 2) : 0;

  // the mantle of dusk: a tall cape hung from the shoulders behind her, close at the top, widening to a torn hem that
  // drags on the floor in long rags (the torn points sway with the walk)
  const rags = [0.0, 0.12, -0.02, 0.16, 0.0, 0.1, -0.03, 0.15, 0.02, 0.13, -0.02, 0.16, 0.01].map((v, i) => U(v + (i % 2 ? 0.01 * sway : 0)));
  // v5: a curved bell — close and slightly hollow under the shoulders, flaring hard toward the hem
  const mantleRings = [
    ring((f, z) => sp(0.97, f - U(0.03), z), 0.04, 0.07, 0.12),
    ring((f, z) => sp(0.82, f - U(0.05), z), 0.04, 0.1, 0.145),
    ring((f, z) => sp(0.5, f - U(0.08), z), 0.03, 0.12, 0.165),
    ring((f, z) => sp(0.15, f - U(0.1), z), 0.04, 0.13, 0.2),
    ring(hipAt(0.09, -0.11), 0.04, 0.13, 0.26),
    ring(hipAt(0.02, -0.12), 0.05, 0.15, 0.34),
  ];
  const mantle = ringOutline(mantleRings, rags, ground);

  // the shroud: narrow shoulders under the cape, a pinched waist, flaring to a ragged hem above the floor
  const shroud = ringOutline([
    ring((f, z) => sp(1.0, f, z), 0.05, 0.06, 0.08),
    ring((f, z) => sp(0.9, f, z), 0.08, 0.08, 0.15),
    ring((f, z) => sp(0.75, f, z), 0.08, 0.08, 0.12),
    ring((f, z) => sp(0.45, f, z), 0.055, 0.06, 0.065),
    ring((f, z) => sp(0.15, f, z), 0.065, 0.07, 0.08),
    ring(hipAt(-0.03), 0.1, 0.1, 0.12),
    ring(hipAt(-0.09), 0.14, 0.14, 0.17),
    ring(hipAt(-0.13), 0.18, 0.17, 0.23),
  ], [U(0.03), -U(0.005), U(0.045), U(0.01), U(0.035), -U(0.01), U(0.05), U(0.015), U(0.025), U(0.0)]);

  // ragged tails from the hem toward the floor, stepping with the rig's legs
  const tails = [['legL_lo', -0.06, -0.1, -0.04, -0.04, 0.035], ['legL_lo', 0.06, -0.03, 0.03, 0.0, 0.04], ['legR_lo', 0.05, 0.06, 0.0, 0.02, 0.04], ['legR_lo', -0.08, 0.12, -0.05, 0.05, 0.035]]
    .map(([leg, f0, z0, ft, zt, r]) => {
      const zl = leg === 'legL_lo' ? -U(0.08) : U(0.08), a = B(U(f0), U(-0.1), U(z0)), e = P.at(leg, 1, U(ft), U(zt) - zl, 0);
      return cap('tail', a, [e[0], ground - 1], U(r), U(0.006));
    });

  // the hood, a thin neck under it, and the crescent crown of two horns sweeping out and up from its temples
  // v5: more cranium — a fuller, rounder crown of the hood, deeper at the back
  // v6: a rounded peaked cowl — a teardrop that rises to a soft point between the horns, full over the cranium and
  // draping wider onto the shoulders (no straight sides, no flat top)
  const hood = ringOutline([
    ring((f, z) => hd(1.55, f - U(0.045), z), 0.006, 0.01, 0.006),
    ring((f, z) => hd(1.38, f - U(0.035), z), 0.04, 0.05, 0.045),
    ring((f, z) => hd(1.15, f - U(0.018), z), 0.08, 0.095, 0.085),
    ring((f, z) => hd(0.85, f, z), 0.1, 0.115, 0.108),
    ring((f, z) => hd(0.5, f, z), 0.108, 0.122, 0.118),
    ring((f, z) => hd(0.15, f, z), 0.112, 0.128, 0.125),
    ring((f, z) => hd(-0.2, f - U(0.01), z), 0.13, 0.15, 0.128), // the cowl drapes over the neck onto the shoulders
  ]);
  const neck = cap('neck', sp(0.95, 0, 0), hd(0.1, 0, 0), U(0.032), U(0.03), pal.cloth);
  const crown = [-1, 1].map(sg => {
    const pts = [hd(0.75, 0, sg * U(0.07)), hd(1.2, -U(0.01), sg * U(0.17)), hd(1.75, -U(0.02), sg * U(0.2)), hd(2.25, -U(0.02), sg * U(0.12))];
    return { type: 'group', name: 'crown-horn', underlay: true, children: [cap('horn', pts[0], pts[1], U(0.034), U(0.027), pal.metal), cap('horn', pts[1], pts[2], U(0.027), U(0.018), pal.metal), cap('horn', pts[2], pts[3], U(0.018), U(0.008), pal.metal)] };
  });
  const circlet = cap('circlet', hd(1.0, U(0.05), -U(0.08)), hd(1.0, U(0.05), U(0.08)), U(0.017), U(0.017), pal.gold);

  // the long arms, in the body's own frame: a shoulder at the top of the spine, an elbow bent out to the side and a
  // little back, the forearm down to the hand; a narrow sleeve, and on the off hand long claws spread down and forward
  const shoulderOf = sg => sp(0.9, 0, sg * U(0.15));
  const arm = side => {
    const sg = side === 'R' ? 1 : -1, sh = shoulderOf(sg);
    const hand = side === 'R' ? L.grip : L.claw;
    const h3 = side === 'R' ? [L.G3[0] / L.H, L.G3[1] / L.H, ZR] : L.off;
    // the elbow (v5): pushed well out past the hand and a little back, so the arm bends clearly
    const e3 = [h3[0] * 0.3 - 0.08, (0.5 + h3[1]) / 2 + 0.02, sg * (Math.abs(h3[2]) + 0.12)];
    const elbow = B(U(e3[0]), U(e3[1]), U(e3[2]));
    // v6: one tapered, curved sleeve instead of two capsules: shoulder -> elbow -> wrist along two quadratic curves
    // joined with one tangent, so the arm bends smoothly at the elbow; wide at the shoulder, narrowing to the wrist
    const mid = [(sh[0] + elbow[0]) / 2, (sh[1] + elbow[1]) / 2], ax = elbow[0] - sh[0], ay = elbow[1] - sh[1];
    const al = Math.hypot(ax, ay) || 1, bow = U(0.05) * (hand[0] > sh[0] ? -1 : 1);
    const c1 = [mid[0] - ay / al * bow, mid[1] + ax / al * bow];
    const c2 = [elbow[0] + (elbow[0] - c1[0]) * 0.55, elbow[1] + (elbow[1] - c1[1]) * 0.55];
    const f2 = p => p.map(v => v.toFixed(2)).join(' ');
    const sleeve = { type: 'tube', name: 'sleeve', underlay: true, d: `M${f2(sh)} Q${f2(c1)} ${f2(elbow)} Q${f2(c2)} ${f2(hand)}`, w: U(0.1), w1: U(0.058), mat: body, shade: 'cyl' };
    const parts = [sleeve];
    if (side === 'L') {
      // one clear claw cluster: three long iron talons fanned close, curling down from the hand
      const dx = hand[0] - elbow[0], dy = hand[1] - elbow[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l], n = [-d[1], d[0]];
      for (const k of [-1, 0, 1]) {
        const mid = [hand[0] + d[0] * U(0.06) + n[0] * k * U(0.03), hand[1] + d[1] * U(0.06) + n[1] * k * U(0.03) + U(0.02)];
        parts.push(cap('claw', hand, mid, U(0.018), U(0.012), pal.metal), cap('claw', mid, [mid[0] + d[0] * U(0.04) + n[0] * k * U(0.02), mid[1] + U(0.06)], U(0.012), U(0.004), pal.metal));
      }
      parts.push({ type: 'circle', name: 'palm', cx: hand[0], cy: hand[1], r: U(0.03), mat: body, shade: 'sphere' });
    } else parts.push({ type: 'circle', name: 'fist', cx: hand[0], cy: hand[1], r: U(0.03), mat: body, shade: 'sphere' });
    return { type: 'group', name: `arm-${side}`, underlay: true, children: parts };
  };
  const [farArm, nearArm] = P.far(['armL_up', 'armR_up']).map(n => n[3]);

  const staff = () => {
    s.add({ type: 'group', name: 'staff', underlay: true, children: [
      cap('shaft', L.butt, L.tip, U(0.018), U(0.016), pal.leather),
      cap('cup', L.cup[0], L.cup[1], U(0.024), U(0.034), pal.metal),
    ] });
    // a plain orb, the one bright accent
    s.add({ type: 'circle', name: 'orb', underlay: true, cx: L.orb[0], cy: L.orb[1], r: U(0.046), mat: pal.glow, shade: 'sphere' });
  };
  const mantleNode = { type: 'path', name: 'mantle', underlay: true, mat: pal.cloth, shade: 'normal', round: U(0.06), gain: 0.8, d: bell(mantle, mantleRings.length) };
  const behind = back || L.theta >= 190;

  if (!back) {
    // from the front the cape is a dark torn fringe behind her
    s.add(mantleNode);
    if (behind) staff();
    s.add(arm(farArm));
    for (const t of tails) s.add(t);
    s.add({ type: 'path', name: 'shroud', underlay: true, mat: body, shade: 'normal', round: U(0.07), d: smooth(shroud) });
    for (const c of crown) s.add(c);
    s.add(neck);
    s.add({ type: 'path', name: 'hood', underlay: true, mat: body, shade: 'normal', round: U(0.05), d: smooth(hood) });
    s.add(circlet);
    const v = hd(0.45, U(0.07), 0);
    // v6: the face void is the body ramp's darkest step (not near-black), under a thin lit lip along the opening's top
    const dark = `grass.${body.length - 1}`;
    s.add({ type: 'ellipse', name: 'void-rim', cx: v[0], cy: v[1] - 1, rx: U(0.05) + 1, ry: U(0.065) + 1, color: 'grass.0' });
    s.add({ type: 'ellipse', name: 'void', cx: v[0], cy: v[1] + 0.5, rx: U(0.05), ry: U(0.065), color: dark });
    for (const e of [-1, 1]) { const p = hd(0.52, U(0.1), e * U(0.03)); s.add({ type: 'rect', name: 'eye-point', x: Math.round(p[0]), y: Math.round(p[1]), w: 2, h: 1, color: 'glow.1' }); }
    s.add(arm(nearArm));
    if (!behind) staff();
  } else {
    // from behind the cape covers the shroud and the arms' roots; the arms reach out from under it
    staff();
    for (const t of tails) s.add(t);
    s.add({ type: 'path', name: 'shroud', underlay: true, mat: body, shade: 'normal', round: U(0.07), d: smooth(shroud) });
    s.add(arm(farArm));
    s.add(arm(nearArm));
    s.add(neck);
    s.add(mantleNode);
    for (const c of crown) s.add(c);
    s.add({ type: 'path', name: 'hood', underlay: true, mat: body, shade: 'normal', round: U(0.05), d: smooth(hood) });
  }
  // the procedural pass: ao under the hood and cape, a faint cloth weave, the marks (decals) and a ground shadow
  const strip = (o, t, w) => { const dx = t[0] - o[0], dy = t[1] - o[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
    return { type: 'poly', pts: [[o[0] + nx, o[1] + ny], [t[0] + nx * 0.6, t[1] + ny * 0.6], [t[0] - nx * 0.6, t[1] - ny * 0.6], [o[0] - nx, o[1] - ny]] }; };
  // long folds down the cape, from under the shoulders toward the hem
  const folds = [-0.1, 0.0, 0.1].map(z => strip(sp(0.6, -U(0.1), U(z)), B(-U(0.13), U(0.06), U(z * 2.4)), 0.7));
  let pr = ctx.lib.proc(s)
    .add('ao', { part: ['shroud', 'hood', 'mantle'] })
    .add('materialNoise', { part: ['shroud', 'mantle'], amount: 0.05, scale: 3, seed: ctx.variant ?? 0 });
  // the folds only where the cape's back is seen
  if (back) pr = pr.add('decal', { name: 'cape-folds', part: 'mantle', mat: 'cloth', band: 2, shape: folds });
  else {
    // a dark sash down the robe's front and a gold clasp where the cowl closes at the throat
    const sash = strip(sp(0.85, U(0.075), 0), B(U(0.12), -U(0.08), 0), U(0.022));
    const c = hd(-0.12, U(0.065), 0);
    pr = pr.add('decal', { name: 'sash', part: 'shroud', mat: 'cloth', band: 2, shape: sash })
      .add('decal', { name: 'clasp', part: 'hood', mat: 'gold', band: 1, shape: { type: 'circle', cx: c[0], cy: c[1], r: U(0.018) } });
  }
  return { grid: pr.add('groundShadow', {}).render(), L };
}

export function render(ctx) {
  return draw(ctx).grid;
}

// head, hand (the staff's grip) and orb (where spells leave)
export const anchors = ctx => {
  const L = layout(ctx), head = L.P.at('head', 0.5, 0, 0, 0);
  return { head: [Math.round(head[0]), Math.round(head[1])], hand: [Math.round(L.grip[0]), Math.round(L.grip[1])], orb: [Math.round(L.orb[0]), Math.round(L.orb[1])] };
};
