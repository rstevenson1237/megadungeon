// base.v5: the same source as base.v4, recorded under Robert's choice (Robert chose Approve 7, list Eshkal on the wave 7 card (2026-12-01)).
// boss-azhul-emberheart base.v4 (x1, from base.v3) - the one decorated pass on the shape Robert approved (base.v3,
// 2026-12-01), with the outline notes he chose to fix here (own 6.5, blind 6.5). Outline: the head is lifted on a short
// visible neck (rig neck 0.03 -> 0.06, neck/head tilt eased) and is bigger (skull 15 -> 19.5 U, wider squared jaw); the
// arms hang from lower shoulders (rig shoulder 0.86 -> 0.74) and the hump sits lower, so the head clears the shoulder
// line; the trunk is shorter (spine 0.37 -> 0.25) with a waist and a rounder chest, the legs about 15-20 % longer
// (0.23 -> 0.265 each); the folded wings are a little wider (spar 26 -> 30 U out) so the back views differ; enclosed
// pinholes of 4 px or fewer are sealed with the outline ink (sealPinholes). Same rig, frame, height, ground anchor and
// animation contract. Decoration: AO on torso, hump, skirt and head; light grain on the skirt and wing membrane; a rim
// light on the shadow side of torso, hump, head, thighs and upper arms; decals: ember-lit cracks out from the open heart
// (front), dark finger-bone ribs down each folded wing (back), a gold belt buckle and beaten gold rings on both horns
// (the boss-only gold), and the eyes are hot embers in dark sockets. The glowing heart and the staff's ember stay the
// one bright accent.
// boss-azhul-emberheart base.v3 (u1, from base.v2) SHAPE DRAFT after Robert's art redo (wave 7, 2026-11-30): "Lumpy
// blob of wings and arms; not bigger than its family". One thing changed, the silhouette's mass: the wide half-raised bat
// wings (the family pit fiend's signature, which read as the same creature and merged with the arms into one blob) are
// now FOLDED: two tall spires of wing-wrist rise above the shoulders, outside the head, and the folded membrane hangs
// narrow down his back (inside the waist from the front, a long tapered cloak from the side and behind). The arms are
// drawn on bent 3D points with the elbows bowed well out and the forearms angled forward, so there is sky between arm,
// waist and wing in every facing; the horns sweep up and back (tall, not ram curls) so they no longer tangle with the
// wing spires. Bulk: shoulders, hump and bowed arms keep him as wide as half his height. Same rig, height, frame and
// feet (ground anchor unchanged); each facing now turned to the iso three-quarter view so all four differ. Shape draft: flat materials only, no proc layers (ground shadow only), no decals.
// boss-azhul-emberheart base.v2 (r2, from base.v1) - the decoration pass on the owner-approved v1 shape: silhouette
// kept, changes inside the line only. Forms lit as round masses from the direction's light (up-left): torso normal,
// hump/head/hands sphere, limbs, tail, horns and the staff shaft cyl, the wing membrane linear (no flat slabs). The hide
// stays on the accent ramp (recolour: accent). Materials: horns, claws and hooves blackened horn (hair, cyl), the loin
// skirt leather (was hair), the staff's prongs metal with a lit edge and the ember given a white-hot core (glow.0) - the
// one bright accent - echoed by a white-hot heart core and glowing eyes. Decals: glowing cracks running out from the
// ember heart (front), a ridge of dark spine plates down the hump (back), a metal belt buckle. Proc: AO on the body
// masses, light material noise on the skirt and wings, a rim light on the shadow side of the body.
// boss-azhul-emberheart base.v1 (r1) SHAPE DRAFT: Azhul Emberheart, the ember fiend-caster of the lava forges (family
// p, a demon/fire/caster boss drawn 6.1 m tall, 2.6x the player). Silhouette and form only, flat materials, no proc
// layers. The family-p pit fiend (bat wings, ram horns, horned skull, goat legs, barbed tail) made his own and made
// massive: a great hunched hump of shoulders that the low-set head juts forward from, a barrel chest split open on a
// glowing ember heart, huge ram horns curling out past the shoulders, wide half-raised bat wings swept back (so they
// still widen the profile), a tattered flaring loin-skirt over thick digitigrade goat legs on hooves, and a tall
// blackened staff whose pronged head cages a big ember (the bright accent). The attack swings the staff in an arc:
// raised up and back, overhead, chopped forward and across (held contact frame), then back upright.
// The hide is the accent ramp (recolour: accent), the dominant ramp, so the row's ember token stays his main hue.
// From the template iso humanoid walker on the shared biped rig (`ctx.lib.rigs.body`); v3 turns each facing to the iso
// three-quarter view (TURN); parts are placed as 3D points on the rig, so they turn with it.
export const meta = { brief: 'boss-azhul-emberheart', pass: 'x1', notes: 'decorated: neck and bigger skull, shorter waisted trunk on longer goat legs, wider folded wings; AO, rim, grain, heart cracks, wing ribs, gold buckle and horn rings, ember eyes', recolour: 'accent', mirror: false };

export const params = {};

const HM = 6.1; // metres, from the brief
// the iso view's three-quarter facings: the rig's yaw for each map direction (s/w and n/e turn, so all four differ)
const TURN = { s: 'sw', e: 'se', n: 'ne', w: 'nw' };
// the staff swing, per attack frame: arm angles (relative to the spine), spine lean, and the staff's 3D direction
// (forward, side, up; side + is his right hand's side)
const SWING = [
  { spine: 8, armR_up: 35, armR_lo: 25, dir: [-0.6, 0.75, 0.35] },    // wind-up: raised up and back
  { spine: 0, armR_up: -20, armR_lo: 10, dir: [0.25, 0.85, 0.45] },     // overhead
  { spine: -16, armR_up: 228, armR_lo: -8, dir: [0.55, -0.8, -0.2] }, // contact: chopped forward and across, held
  { spine: -8, armR_up: 205, armR_lo: 25, dir: [0.35, 0.45, 0.85] }, // recovery: back upright
];

function layout(ctx) {
  const [w, h] = ctx.size, metre = ctx.dir.scale.metre ?? 16, ground = h - 1;
  // the rig's height runs to the crown; horns and wings add a little above it
  const H = Math.round(HM * metre * 0.9), U = H / 100;
  // heavy proportions: a long barrel torso, a small low head on a short neck, broad shoulders, thick legs set wide
  const rig = ctx.lib.rigs.body('biped', ctx, { facing: TURN[ctx.facing] ?? ctx.facing, ground, height: H, proportions: { hip: 0.02, spine: 0.25, neck: 0.06, head: 0.14, leg_up: 0.265, leg_lo: 0.265, arm_up: 0.2, arm_lo: 0.2, shoulder: 0.74, armSep: 0.27, legSep: 0.1 } });
  const frame = (ctx.logical ?? ctx.frame ?? 0) % 4, attack = ctx.state === 'attack';
  const base = rig.pose(ctx.state, ctx.t), angles = { neck: -8, head: 8 };
  if (attack) { const k = SWING[frame]; Object.assign(angles, { spine: k.spine - 4, armR_up: k.armR_up, armR_lo: k.armR_lo, armL_up: 196, armL_lo: 70 }); }
  else Object.assign(angles, { spine: (base.angles.spine ?? 0) - 4, armL_up: 192 + (base.angles.armL_up ?? 180) - 180, armL_lo: 58, armR_up: (base.angles.armR_up ?? 180) + 12, armR_lo: (base.angles.armR_lo ?? 0) + 30 });
  const P = rig.pose(ctx.state, ctx.t, { angles });
  const { sx, front, side } = rig, headH = 19.5 * U, headW = 18 * U * (1 - 0.12 * side);
  const profile = side > 0.9, hc = P.at('head', 0.5, 2 * U), top = hc[1] - headH * 0.5;
  const showFace = front > -0.3;
  // the arms on bent 3D points (body frame: forward, his right side, up; in U): elbows bowed out, forearms forward
  const o = P.at('spine', 1), V = (f, sd, up) => { const q = P.at('spine', 1, f * U, sd * U, up * U); return [q[0] - o[0], q[1] - o[1]]; };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sw = ctx.state === 'walk' ? Math.sin(ctx.t * Math.PI * 2) * 5 : ctx.state === 'idle' ? (ctx.t > 0.4 ? 1 : 0) : 0;
  const arms = {};
  for (const n of ['L', 'R']) {
    const k = n === 'R' ? 1 : -1, S = P.start(`arm${n}_up`), sg = n === 'R' ? -sw : sw;
    let E, Hd;
    if (attack && n === 'R') { E = P.at('armR_up', 1, 0, 4 * U); Hd = P.end('armR_lo'); }
    else if (attack) { E = add(S, V(6, -13, -12)); Hd = add(E, V(13, -5, -6)); } // the free claw thrust out for balance
    else { E = add(S, V(-2 + sg, k * 11, -17)); Hd = add(E, V(12 + sg, k * 2, -13 + Math.abs(sg) * 0.3)); }
    arms[n] = { S, E, H: Hd };
  }
  const grip = arms.R.H, at = (f, sd, up) => add(grip, V(f / U, sd / U, up / U));
  const dir = attack ? SWING[frame].dir : [0.05, 0.3, 1], dl = Math.hypot(...dir), d = dir.map(v => v / dl);
  // at rest the staff leans out to his right, clear of the head
  const lt = (attack ? 34 : 50) * U, lb = (attack ? 30 : 42) * U; // the grip slides down the shaft for the swing
  // the ember stays inside the frame at the top of the swing: the grip slides up the shaft instead
  let tl = lt, staffTip = at(d[0] * tl, d[1] * tl, d[2] * tl);
  while (tl > 16 * U && (staffTip[1] < 15 * U || staffTip[0] < 15 * U || staffTip[0] > w - 15 * U)) { tl -= U; staffTip = at(d[0] * tl, d[1] * tl, d[2] * tl); }
  const staffButt = at(-d[0] * lb, -d[1] * lb, -d[2] * lb);
  if (staffButt[1] > ground - 1) staffButt[1] = ground - 1;
  return { w, h, U, rig, P, sx, front, side, ground, headH, headW, profile, hc, top, showFace, staffTip, staffButt, frame, attack, arms };
}

// a closed curve through the points (quadratic midpoint spline); `sharp` indices stay corners
const smooth = (pts, sharp = []) => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
  let dd = '';
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    if (i === 0) dd += sharp.includes(0) ? `M${p.join(' ')}` : `M${m(pts[n - 1], p).join(' ')} Q${p.join(' ')} ${m(p, q).join(' ')}`;
    else dd += sharp.includes(i) ? ` L${p.join(' ')}` : ` Q${p.join(' ')} ${m(p, q).join(' ')}`;
  }
  return dd + ' Z';
};

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx);
  const { U, P: pose, sx, front, side, ground: G, headH, headW, profile, hc, top, showFace, staffTip, staffButt } = L;
  const hide = pal.accent, af = Math.abs(front), back = front < -0.2, decals = [];
  // a thin decal stroke along points (frame pixels), one pixel wide
  const line = pts => { const q = pts.map(p => p.map(Math.round)); return [...q, ...q.slice().reverse().map(([x, y]) => [x + 1, y])]; };
  const sway = ctx.state === 'walk' ? Math.sin(ctx.t * Math.PI * 4) * 1.2 * U : 0;
  // a 3D point on the body (forward, his right side, up; in U) from a bone, projected by the rig
  const Q = (f, sd, up, bone = 'spine', u = 0) => pose.at(bone, u, f * U, sd * U, up * U);
  // a horizontal slice through an elliptic body (half-width a across, half-depth b front to back, centre pushed
  // forward by o): its two screen edges at this turn
  const slice = (bone, u, up, a, b, o = 0) => { const c = Q(o, 0, up, bone, u), hw = Math.hypot(a * front, b * sx) * U; return [[c[0] - hw, c[1]], [c[0] + hw, c[1]]]; };
  const body = levels => { const L2 = levels.map(l => slice(...l)); return [...L2.map(p => p[1]), ...L2.slice().reverse().map(p => p[0])]; };

  // ---- the wings: folded. A tall spire of wing-wrist rises above each shoulder, outside the horns; the folded
  // membrane lies flat down his back, a tapered mantle to the thighs from behind, hidden by the body from the front
  const wing = sd => {
    const W = (f, x, up) => Q(f, sd * x, up, 'spine', 0.85);
    const root = W(-8, 6, 2), elbow = W(-12, 20, 14), wrist = W(-14, 30, 24), claw = W(-14, 32, 31);
    const fold = [W(-16, 25, 6), W(-17, 15, -18), W(-18, 7, -34)], inner = W(-14, 2, -18);
    // two finger-bones of the folded wing, dark ribs fanning down the membrane from the wrist
    if (back) decals.push({ name: `wing-ribs${sd > 0 ? 'R' : 'L'}`, part: 'wing-membrane', mat: 'leather', band: 2, shape: [fold[0], fold[1]].map(f => ({ type: 'poly', pts: line([wrist, [(wrist[0] + f[0]) / 2, (wrist[1] + f[1]) / 2], f]) })) });
    s.add({ type: 'group', name: 'wing', underlay: true, children: [
      { type: 'path', name: 'wing-membrane', d: smooth([root, elbow, wrist, ...fold, inner], [2, 5]), mat: pal.leather, shade: 'linear' },
      { type: 'tube', name: 'wing-spar', pts: [root, elbow, wrist], w: 3.4 * U, w1: 2.2 * U, mat: pal.leather, shade: 'cyl' },
      { type: 'tube', name: 'wing-claw', pts: [wrist, claw], w: 2.2 * U, w1: 0.6 * U, mat: pal.hair, shade: 'flat', band: 0 },
    ] });
  };
  const wings = () => { const order = sx >= 0 ? [-1, 1] : [1, -1]; for (const sd of order) wing(sd); };

  // ---- the barbed tail, swinging out behind toward his right
  const tail = () => {
    const sw = sway * 0.6 / U;
    s.add({ type: 'group', name: 'tail', underlay: true, children: [
      { type: 'tube', name: 'tail-whip', pts: [Q(-6, 3, -2), Q(-16, 10 + sw, -14), Q(-14, 20 + sw, -30), Q(-6, 27 + sw, -36)], w: 4 * U, w1: 1.4 * U, mat: hide, shade: 'cyl' },
      { type: 'poly', name: 'barb', pts: [Q(-7, 25 + sw, -37), Q(-2, 33 + sw, -37), Q(-6, 28 + sw, -32)], mat: hide, shade: 'sphere' },
    ] });
  };

  // ---- goat legs: a thick thigh to the knee, the shin back to a high hock, a cannon down to a cloven hoof
  const legs = () => {
    for (const n of pose.far(['legL_up', 'legR_up'])) {
      const lo = n.replace('_up', '_lo'), hip = pose.start(n), knee = pose.at(n, 1, 3 * U), hoof = pose.end(lo);
      const hock = pose.at(lo, 0.6, -8 * U), hoofC = [hoof[0] + sx * 1.2 * U, G - 1.8 * U];
      s.add({ type: 'group', name: 'leg', underlay: true, children: [
        { type: 'capsule', name: 'thigh', a: hip, b: knee, r: 8.5 * U, r1: 6.2 * U, mat: hide, shade: 'cyl' },
        { type: 'capsule', name: 'shin', a: knee, b: hock, r: 6 * U, r1: 3.8 * U, mat: hide, shade: 'cyl' },
        { type: 'capsule', name: 'cannon', a: hock, b: [hoofC[0], hoofC[1] - 1.5 * U], r: 3.4 * U, r1: 2.8 * U, mat: hide, shade: 'cyl' },
      ] });
      s.add({ type: 'ellipse', name: 'hoof', underlay: true, cx: hoofC[0], cy: hoofC[1], rx: (3.6 - 0.6 * af) * U, ry: 2.4 * U, mat: pal.hair, shade: 'sphere' });
    }
  };

  // ---- arms: thick, bent hard at the elbow (bowed out from the body), ending in big clawed hands
  const arm = n => {
    const { S: a, E: e, H: hnd } = L.arms[n];
    return { type: 'group', name: `arm${n}`, underlay: true, children: [
      { type: 'circle', name: 'shoulder', cx: a[0], cy: a[1], r: 5.6 * U, mat: hide, shade: 'sphere' },
      { type: 'capsule', name: 'upper-arm', a, b: e, r: 5.6 * U, r1: 4.2 * U, mat: hide, shade: 'cyl' },
      { type: 'capsule', name: 'forearm', a: e, b: hnd, r: 4.6 * U, r1: 3.2 * U, mat: hide, shade: 'cyl' },
      { type: 'circle', name: 'hand', cx: hnd[0], cy: hnd[1], r: 3.7 * U, mat: hide, shade: 'sphere' },
      ...[-1, 0, 1].map(k => ({ type: 'poly', name: 'claw', pts: [[hnd[0] + (k * 2.6 - 1) * U, hnd[1] + 2.4 * U], [hnd[0] + (k * 3.6) * U, hnd[1] + 6 * U], [hnd[0] + (k * 2.6 + 1) * U, hnd[1] + 2.6 * U]], mat: pal.hair, shade: 'flat', band: 1 })),
    ] };
  };

  // ---- the staff: a long blackened shaft, its head three curved prongs caging a big ember
  const staff = () => {
    const [tx, ty] = staffTip, [bx, by] = staffButt, ang = Math.atan2(tx - bx, by - ty) * 180 / Math.PI;
    const ember = L.attack && L.frame === 2 ? 6.6 : 5.6, hot = L.attack && L.frame === 2 ? 3.4 : 2.8;
    s.add({ type: 'group', name: 'staff', underlay: true, children: [
      { type: 'capsule', name: 'shaft', a: [bx, by], b: [tx, ty], r: 1.6 * U, r1: 1.4 * U, mat: pal.hair, shade: 'cyl' },
      { type: 'group', name: 'staff-head', rotate: ang, origin: [tx, ty], children: [
        { type: 'circle', name: 'ember', cx: tx, cy: ty - 7 * U, r: ember * U, mat: pal.glow, shade: 'flat', band: 1 },
        { type: 'circle', name: 'ember-core', cx: tx - 0.8 * U, cy: ty - 7.8 * U, r: hot * U, mat: pal.glow, shade: 'flat', band: 0 },
        { type: 'tube', name: 'prong', pts: [[tx, ty + U], [tx - 6 * U, ty - 4 * U], [tx - 6.5 * U, ty - 11 * U], [tx - 2.5 * U, ty - 16 * U]], w: 2.2 * U, w1: 0.8 * U, mat: pal.metal, shade: 'cyl' },
        { type: 'tube', name: 'prong', pts: [[tx, ty + U], [tx + 6 * U, ty - 4 * U], [tx + 6.5 * U, ty - 11 * U], [tx + 2.5 * U, ty - 16 * U]], w: 2.2 * U, w1: 0.8 * U, mat: pal.metal, shade: 'cyl' },
        { type: 'tube', name: 'prong', pts: [[tx, ty], [tx, ty - 2 * U]], w: 2.4 * U, w1: 2 * U, mat: pal.metal, shade: 'cyl' },
      ] },
    ] });
  };

  // ---- the torso: a barrel chest under a great hump of shoulders, narrowing to the waist (never a box)
  const torso = () => {
    const pts = body([
      ['spine', 0, 1, 7.5, 7, 0], ['spine', 0.28, 0, 9.5, 9, 2], ['spine', 0.52, 0, 14.5, 12, 3], ['spine', 0.7, 0, 22, 13, 2],
      ['spine', 0.82, 0, 22, 12, -1], ['spine', 0.94, 0, 14, 10, -3], ['spine', 1.02, 0, 7, 6, -4],
    ]);
    s.add({ type: 'path', name: 'torso', underlay: true, d: smooth(pts), mat: hide, shade: 'sphere' });
    // the shoulder hump: a rounded mound rising behind the low head, the same in every facing
    const hp = Q(-7, 0, -5, 'spine', 1);
    s.add({ type: 'ellipse', name: 'hump', underlay: true, cx: hp[0], cy: hp[1], rx: Math.hypot(14 * front, 8 * sx) * U, ry: 6.5 * U, mat: hide, shade: 'sphere' });
  };

  // ---- the loin-skirt: tattered hide flaring from the waist to a dagged, uneven hem over the thighs
  const skirt = () => {
    const lv = [['spine', 0, 3, 11, 9, 0], ['spine', 0, -5, 14, 10, 0], ['spine', 0, -10, 18, 12, -1]];
    const [l0, l1, l2] = lv.map(l => slice(...l)), hem = slice('spine', 0, -16, 23, 14, -1);
    const hemL = [hem[0][0] + sway, hem[0][1]], hemR = [hem[1][0] + sway, hem[1][1]], dags = [];
    for (let i = 1; i < 8; i++) { const u = i / 8; dags.push([hemR[0] + (hemL[0] - hemR[0]) * u, hemR[1] + (hemL[1] - hemR[1]) * u + (i % 2 ? -3.4 : 1.2) * U + (i === 4 ? -1.5 * U : 0)]); }
    const pts = [l0[1], l1[1], l2[1], hemR, ...dags, hemL, l2[0], l1[0], l0[0]];
    s.add({ type: 'path', name: 'skirt', underlay: true, d: smooth(pts, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), mat: pal.leather, shade: 'linear' });
    // a heavy belt cinching it, curving round the waist
    const b0 = slice('spine', 0, 4, 11.5, 9.5, 0), b1 = slice('spine', 0, 0, 12.5, 10, 0), dip = 1.5 * U * af;
    s.add({ type: 'path', name: 'belt', underlay: true, d: `M${b0[0][0]} ${b0[0][1]} Q${(b0[0][0] + b0[1][0]) / 2} ${b0[0][1] + dip} ${b0[1][0]} ${b0[1][1]} L${b1[1][0]} ${b1[1][1]} Q${(b1[0][0] + b1[1][0]) / 2} ${b1[0][1] + dip} ${b1[0][0]} ${b1[0][1]} Z`, mat: pal.leather, shade: 'flat', band: 2 });
    // a gold boss-buckle on the belt (bosses alone wear gold)
    if (front > 0.3) { const bc = [(b0[0][0] + b0[1][0] + b1[0][0] + b1[1][0]) / 4 + sx * 2 * U, (b0[0][1] + b1[0][1]) / 2 + dip].map(Math.round); decals.push({ name: 'buckle', part: 'belt', mat: 'gold', band: 1, shape: { type: 'rect', x: bc[0] - 2, y: bc[1] - 1, w: 4, h: 3 } }); }
  };

  // ---- the ember heart: the chest split open on a glowing core (front and turned views)
  const heart = () => {
    if (!showFace) return;
    const c = Q(Math.hypot(12, 0) * 0.92, 0, 0, 'spine', 0.62), k = 1 - 0.45 * side;
    s.add({ type: 'ellipse', name: 'heart-rim', underlay: true, cx: c[0], cy: c[1], rx: 6.2 * U * k, ry: 7.4 * U, mat: hide, shade: 'flat', band: 2 });
    s.add({ type: 'ellipse', name: 'heart', cx: c[0], cy: c[1] + 0.4 * U, rx: 3.8 * U * k, ry: 5 * U, mat: pal.glow, shade: 'flat', band: 1 });
    s.add({ type: 'ellipse', name: 'heart-core', cx: c[0] - 0.6 * U * k, cy: c[1] - 0.4 * U, rx: Math.max(1, 1.8 * U * k), ry: 2.6 * U, mat: pal.glow, shade: 'flat', band: 0 });
    // ember-lit cracks running out from the split chest across the hide (glow's deep step, so the core stays the brightest)
    const crack = (ang, len, bend) => {
      const a = ang * Math.PI / 180, r0 = 7, p = t => [c[0] + Math.sin(a) * (r0 + t * len) * U * k + bend * t * t * U, c[1] - Math.cos(a) * (r0 + t * len) * U];
      return line([p(0), p(0.5), p(1)]);
    };
    if (front > 0.3) decals.push({ name: 'cracks', part: ['heart-rim', 'torso'], mat: 'glow', band: 0, shape: [[-40, 4.5, -1], [35, 5, 1.2], [-145, 3.5, -0.8], [150, 3.5, 0.8]].map(([a, l, b]) => ({ type: 'poly', pts: crack(a, l, b) })) });
  };

  // ---- the head: a horned fiend skull set low on a thick neck, jutting forward from the hump
  const head = () => {
    const [cx, cy] = hc, hw = headW / 2, jut = sx * 2.2 * U;
    s.add({ type: 'capsule', name: 'neck', underlay: true, a: Q(-1, 0, 0, 'spine', 1), b: [cx, cy + 3 * U], r: 5.2 * U, r1: 4.4 * U, mat: hide, shade: 'cyl' });
    const skull = [[cx, top], [cx + hw * 0.95, top + headH * 0.12], [cx + hw * 1.05, top + headH * 0.45], [cx + hw * 0.92 + jut, top + headH * 0.8], [cx + hw * 0.62 + jut * 1.4, top + headH * 1.06], [cx - hw * 0.62 + jut * 1.4, top + headH * 1.06], [cx - hw * 0.92 + jut, top + headH * 0.8], [cx - hw * 1.05, top + headH * 0.45], [cx - hw * 0.95, top + headH * 0.12]];
    s.add({ type: 'path', name: 'head', underlay: true, d: smooth(skull), mat: hide, shade: 'sphere' });
    if (showFace) {
      const fx = sx * hw * 0.35, by = top + headH * 0.42;
      // a heavy brow ridge with its shadow, glowing eyes under it, a dark fanged mouth line on the squared jaw
      s.add({ type: 'path', name: 'brow', d: smooth([[cx + fx - hw * 0.9, by + U], [cx + fx - hw * 0.5, by - 2.2 * U], [cx + fx, by - 1 * U], [cx + fx + hw * 0.5, by - 2.2 * U], [cx + fx + hw * 0.9, by + U], [cx + fx, by + 0.4 * U]]), mat: hide, shade: 'flat', band: 0 });
      const ey = Math.round(by + 1.2 * U), eyes = profile ? [cx + fx + hw * 0.45] : [cx + fx - hw * 0.42, cx + fx + hw * 0.42];
      // each eye a hot ember in a dark socket under the brow, so the face reads at game size
      for (const ex of eyes) {
        s.add({ type: 'rect', name: 'socket', x: Math.round(ex) - 2, y: ey - 1, w: 4, h: 2, mat: hide, shade: 'flat', band: 2 });
        s.add({ type: 'rect', name: 'eye', x: Math.round(ex) - 1, y: ey, w: 2, h: 1, mat: pal.glow, shade: 'flat', band: 1 });
      }
      const my = Math.round(top + headH * 0.8), mw = profile ? hw * 0.6 : hw * 1.1, mx = cx + fx * 1.3 + jut;
      s.add({ type: 'rect', name: 'mouth', x: Math.round(mx - mw / 2), y: my, w: Math.max(2, Math.round(mw)), h: 1, color: 'outline' });
      for (const k of profile ? [0.25] : [-0.3, 0.3]) s.add({ type: 'rect', name: 'fang', x: Math.round(mx + k * mw), y: my, w: 1, h: 2, mat: pal.hair, shade: 'flat', band: 0 });
    }
    // tall horns from the crown, sweeping up and back (3D, so they turn with him)
    const rings = [];
    for (const sd of [-1, 1]) {
      const H3 = (f, x, up) => Q(f, sd * x, up, 'head', 0.5);
      // the horns spring from the top corners of the bigger skull, clear of the brow and eyes
      s.add({ type: 'tube', name: 'horn', underlay: true, pts: [H3(0, 5.5, 7), H3(-2, 8.5, 12), H3(-5, 11, 17), H3(-9, 12, 21), H3(-15, 11, 23)], w: 5.6 * U, w1: 1 * U, mat: pal.hair, shade: 'cyl' });
      // a beaten gold ring round each horn, a third of the way up
      const r0 = H3(-0.6, 6.6, 9), r1 = H3(-1.2, 7.4, 10.6), n = [r1[1] - r0[1], r0[0] - r1[0]], nl = Math.hypot(...n) || 1, hw2 = 2.6 * U;
      const o = [n[0] / nl * hw2, n[1] / nl * hw2];
      rings.push({ type: 'poly', pts: [[r0[0] - o[0], r0[1] - o[1]], [r0[0] + o[0], r0[1] + o[1]], [r1[0] + o[0], r1[1] + o[1]], [r1[0] - o[0], r1[1] - o[1]]] });
    }
    decals.push({ name: 'horn-rings', part: 'horn', mat: 'gold', band: 'keep', shape: rings });
  };

  // ---- draw order: back to front for the facing
  const arms = pose.far(['armL_up', 'armR_up']).map(n => n[3]); // far first
  if (!back) { wings(); tail(); }
  if (back) { staff(); }
  legs();
  if (side > 0.5) { s.add(arm(arms[0])); if (arms[0] === 'R' && !back) staff(); }
  torso();
  skirt();
  heart();
  if (back) { head(); tail(); wings(); s.add(arm(arms[0])); s.add(arm(arms[1])); }
  else {
    head();
    if (side > 0.5) { s.add(arm(arms[1])); if (arms[1] === 'R') staff(); }
    else { staff(); s.add(arm(arms[0])); s.add(arm(arms[1])); }
  }
  // decoration: soft AO where the masses meet, a light grain on the leather, a cool rim on the shadow side, then the marks
  let pr = ctx.lib.proc(s)
    .add('ao', { part: ['torso', 'hump', 'skirt', 'head'] })
    .add('materialNoise', { part: ['skirt', 'wing-membrane'], amount: 0.1, scale: 2, seed: ctx.variant ?? 0 })
    .add('rimLight', { part: ['torso', 'hump', 'head', 'thigh', 'upper-arm'], side: 'away' });
  for (const d of decals) pr = pr.add('decal', d);
  return sealPinholes(pr.add('groundShadow', {}).render(), ctx.dir.outline);
}

// Pinholes: where two outlined parts nearly touch (arm against waist, staff against hip) the raster leaves enclosed
// gaps of a pixel or two that read as holes punched in the body. Any enclosed transparent run of 4 px or fewer becomes
// the outline ink the two parts would share; real sky (between arm and waist, between the legs) is larger and stays open.
function sealPinholes(g, ink) {
  const { w, h, d } = g, open = i => d[i * 4 + 3] === 0, out = new Uint8Array(w * h), st = [];
  for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
  while (st.length) {
    const i = st.pop();
    if (out[i] || !open(i)) continue;
    out[i] = 1; const x = i % w;
    if (x > 0) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (i >= w) st.push(i - w); if (i < w * (h - 1)) st.push(i + w);
  }
  const seen = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (seen[i] || out[i] || !open(i)) continue;
    const comp = [], q = [i]; seen[i] = 1;
    while (q.length) {
      const j = q.pop(); comp.push(j); const x = j % w;
      for (const k of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, j - w, j + w]) if (k >= 0 && k < w * h && !seen[k] && !out[k] && open(k)) { seen[k] = 1; q.push(k); }
    }
    if (comp.length <= 4) for (const j of comp) g.set(j % w, (j / w) | 0, ink);
  }
  return g;
}

// Named points per frame: eye/eye2/mouth where the face is seen; `hand` is the staff hand; `staff` is the ember.
export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: [Math.round(L.hc[0]), Math.round(L.hc[1])], staff: L.staffTip.map(Math.round), heart: L.P.at('spine', 0.62).map(Math.round) };
  delete a.ground;
  if (L.showFace) {
    const hw = L.headW / 2, fx = L.sx * hw * 0.35, ey = Math.round(L.top + L.headH * 0.42 + 1.2 * L.U);
    if (L.profile) a.eye = [Math.round(L.hc[0] + fx + hw * 0.45), ey];
    else { a.eye = [Math.round(L.hc[0] + fx - hw * 0.42), ey]; a.eye2 = [Math.round(L.hc[0] + fx + hw * 0.42), ey]; }
    a.mouth = [Math.round(L.hc[0] + fx * 1.3 + L.sx * 2.2 * L.U), Math.round(L.top + L.headH * 0.8)];
  }
  return a;
};
