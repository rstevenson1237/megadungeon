// base.v5: the same source as base.v4, recorded under Robert's choice (Robert chose Approve 4, detail Gloam and Qorra on the wave 8 card (2026-12-02)).
// boss-the-lantern-man base.v4 (x1) — the ONE decorated pass, from base.v3 (whose SHAPE Robert approved 2026-12-02 02:08 UTC).
// Outline fixes the reviewers asked for (own 6.5, blind 6.5), rig, frame, ground anchor and animation contract kept:
//  (1) one pointed cowl in every frame: the hood is the convex hull of its rings and a single peak (no back seam, no
//      separate lobes), shaded as one mass; (2) the lantern stays outside the silhouette in the back facings: there the
//      crook is held further out ahead and to the side, and the raised attack frames lift it clear above the hood;
//  (3) the mantle is narrower and sits lower on the shoulders, the hump is smaller, the waist sits higher so the skirt is
//      longer, and the stoop is eased so the figure stands taller (toward the 66 px brief); (4) the arms taper (thick
//      upper arm, narrow wrist) with a round, soft elbow and a visible pale hand (claw hand and grip).
// Decoration: shroud, mantle and skirt shaded in bands from the upper-left light (cyl down the robe, sphere on the cowl),
// fold decals into the hem notches (dark folds, one lit fold) and a darker hem, a leather rope belt with a knot, metal
// cage with a lit edge, and the warm flame core inside the big lantern's pale glass (the one bright accent); proc
// layers: ambient occlusion under the cowl and mantle, a faint weave noise on the shroud, and the ground shadow.
// The body stays the recolour ramp (grass) and the largest area.
//
// boss-the-lantern-man base.v3 (u1) — SHAPE DRAFT from base.v2, the version the owner saw (Robert's art redo, wave 8):
// "A big, bright lantern as the focus (it is only a few pixels now); break up the plain robe column."
// What changed: (1) the lantern is the signature part — a tall cage about 3x v2's size (roughly 13 x 19 px with its cap
// and ring) hanging from a shorter, nearer hook, a big flat glow pane filling it; (2) the robe column is broken into
// tiers: a ragged shoulder mantle over the hump whose torn lower edge stands out from the body, a cinched waist with a
// rope belt and a hanging cord end, and a deeper torn hem whose strips split into separate tails. As a shape draft all
// materials are flat (hood band 0, mantle band 1, shroud band 2, cord and pole flat), the face is only the void and eye-points, and
// there are no proc layers or decals. Frame (64 x 80), rig, height, the ground anchor (row 79) and every pose but the raised attack frames (0 and 1, lowered a little so the lantern stays in the frame) are unchanged.
//
// boss-the-lantern-man base.v1 (r1) — SHAPE DRAFT, flat materials, no proc layers. The Lantern Man: the ghost ambusher of
// the catacombs, a unique boss of family-w-cap (the wraiths) drawn at 4.1 m on the shared biped rig (`ctx.lib.rigs.body`).
// From the family it keeps the deep empty hood, the legless shroud that thins into ragged tails on the floor and the long
// reaching claw-arms; what makes it the boss: a stooped, hunched body (a hump of shroud over the shoulders, the hood thrust
// forward on a long neck), and a tall shepherd's crook held out ahead of it with a lantern dangling from the hook — the lure
// it walks with. The attack raises the crook back over the hood and swings it down in an arc, the lantern flung forward
// (contact frame held). The shroud is built from rings around the rig's spine, so it is a pear (narrow chest, a barrel hump,
// flaring to an uneven hem) that turns with the body: the drawn facings are three-quarter views, s toward the lower left
// (front) and w toward the upper left (back); e and n are those mirrored, as the game shows them. The shroud is the
// recoloured ramp (recolour: grass, as the family), so the row's ochre becomes its main hue.
export const meta = { brief: 'boss-the-lantern-man', pass: 'x1', notes: 'decorated: one pointed cowl, lantern clear of the body in back views, lower narrower mantle and longer skirt, tapered arms with hands; banded shading, folds, flame core, ground shadow', mirror: false, recolour: 'grass' };

const YAW = { s: 'sw', w: 'nw', e: 'sw', n: 'nw' }; // e and n are the s and w drawings flipped
const FLIP = { e: true, n: true };
const HEIGHT_M = 4.1, RIG_K = 1.0, POLE = 0.3; // v3: the pole is shorter so the big lantern stays in the frame
const LW = 0.095, LH = 0.115; // v3: the lantern's half-width and half-height (v2: 0.04, 0.055)
// // the rig's height; the hood's peak rises above the head bone

// the grip (rig side plane: x forward, y down, from the hip) and the crook's angle (180 = up, + forward) per frame
const GRIP = {
  idle: [[0.2, -0.36, 140], [0.2, -0.35, 138]],
  walk: [[0.21, -0.37, 142], [0.19, -0.36, 138], [0.21, -0.37, 142], [0.19, -0.36, 138]],
  attack: [[0.02, -0.55, 196], [0.14, -0.53, 150], // v3: raised a little less so the big lantern stays inside the frame
           [0.12, -0.4, 72], [0.14, -0.42, 122]],
};
// v4: the back facings' extra reach (forward, down, crook angle) so the lantern sits outside the silhouette
const BACK = {
  idle: [[0.085, 0, 0], [0.08, 0, 0]],
  walk: [[0.085, 0, 0], [0.085, 0, 0], [0.085, 0, 0], [0.085, 0, 0]],
  attack: [[0.25, 0.12, -40], [0.08, 0, 0], [0.07, 0.06, 0], [0.1, 0, 0]], // the raised frame tips the lantern out ahead of the hood
};
const OFF = { idle: [[0.24, -0.2], [0.24, -0.19]], walk: [[0.26, -0.2], [0.22, -0.18], [0.2, -0.2], [0.22, -0.18]], attack: [[0.12, -0.22], [0.18, -0.24], [0.28, -0.18], [0.24, -0.2]] };

function layout(ctx) {
  const [w, h] = ctx.size, metre = ctx.dir.scale.metre ?? 16, ground = h - 1, H = Math.round(HEIGHT_M * metre * RIG_K);
  const U = v => v * H, flip = !!FLIP[ctx.facing];
  const rig = ctx.lib.rigs.body('biped', ctx, { facing: YAW[ctx.facing] ?? 'sw', ground, height: H,
    proportions: { head: 0.15, neck: 0.07, arm_up: 0.2, arm_lo: 0.21, leg_up: 0.1, leg_lo: 0.1, armSep: 0.17, legSep: 0.07 } });
  const state = GRIP[ctx.state] ? ctx.state : 'idle', fr = (ctx.logical ?? ctx.frame) % GRIP[state].length;
  const back0 = (YAW[ctx.facing] ?? 'sw') === 'nw';
  // v4: in the back facings the crook is held further out ahead so the lantern clears the hump and the hood
  const [bx, by, bt] = back0 ? BACK[state][fr] : [0, 0, 0];
  const [gx0, gy0, theta0] = GRIP[state][fr], gx = gx0 + bx, gy = gy0 + by, theta = theta0 + bt, [ox, oy] = OFF[state][fr % OFF[state].length];
  const base = rig.pose(ctx.state, ctx.t);
  // the stoop: the spine leans forward, the neck thrusts the hood further ahead, the head comes back level
  const P = rig.pose(ctx.state, ctx.t, {
    angles: { spine: (base.angles.spine ?? 0) - 8, neck: (base.angles.neck ?? 0) - 22, head: (base.angles.head ?? 0) + 18 }, // v4: stoop eased (v3: -16, -34, +26)
    ik: { armR_lo: { target: [U(gx), U(gy)], bend: -1 }, armL_lo: { target: [U(ox), U(oy)], bend: -1 } },
  });
  const zR = U(0.04);
  const B = (f, up, z) => P.at('hip', 0, f, z, up); // a body point: forward, up from the hip, and to the right
  const t3 = [Math.sin(theta * Math.PI / 180), -Math.cos(theta * Math.PI / 180)]; // the crook's direction (fwd, up)
  const G3 = [U(gx), -U(gy)], tip3 = [G3[0] + t3[0] * U(POLE), G3[1] + t3[1] * U(POLE)], butt3 = [G3[0] - t3[0] * U(0.18), G3[1] - t3[1] * U(0.18)];
  const grip = B(G3[0], G3[1], zR), tip = B(tip3[0], tip3[1], zR), butt = B(butt3[0], butt3[1], zR);
  // the crook's hook: out ahead of the tip and curling down; the lantern hangs from its end
  const hookA = B(tip3[0] + U(0.035), tip3[1] + U(0.03), zR), hookB = B(tip3[0] + U(0.06), tip3[1] - U(0.005), zR);
  const lanternTop = B(tip3[0] + U(0.06), tip3[1] - U(0.035), zR), lanternC = B(tip3[0] + U(0.06), tip3[1] - U(0.035 + LH * 1.5), zR);
  return { w, h, H, U, rig, P, B, flip, theta, front: rig.front, ground, zR, grip, tip, butt, hookA, hookB, lanternTop, lanternC };
}

// the convex hull of points (monotone chain), in drawing order
const hull = pts => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};

// a closed smooth path that keeps one vertex (the cowl's peak) sharp
const smoothPeak = (pts, peak) => {
  const k = pts.indexOf(peak), q = k < 0 ? pts : [...pts.slice(k), ...pts.slice(0, k)], n = q.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${q[0].join(' ')} L${m(q[0], q[1]).join(' ')}`;
  for (let i = 1; i < n; i++) d += ` Q${q[i].join(' ')} ${(i === n - 1 ? m(q[i], q[0]) : m(q[i], q[i + 1])).join(' ')}`;
  return d + ` L${q[0].join(' ')} Z`;
};

// a closed smooth path through points (quadratic curves between the midpoints)
const smooth = pts => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
  let d = `M${m(pts[n - 1], pts[0]).join(' ')}`;
  for (let i = 0; i < n; i++) d += ` Q${pts[i].join(' ')} ${m(pts[i], pts[(i + 1) % n]).join(' ')}`;
  return d + ' Z';
};

// the screen outline of a stack of rings (top first): each ring's leftmost and rightmost projected point, so the mass
// turns with the facing; `hem` adds the ragged lower edge of the last ring
function ringOutline(rings, hem = 0, rngJag = []) {
  const left = [], right = [], A = 16;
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
  const bottom = hem ? low.map((p, i) => [p[0], p[1] + (rngJag[i % rngJag.length] ?? 0) * hem]) : [];
  return [...left, ...bottom.slice(1, -1), ...right.reverse()];
}

function draw(ctx) {
  const { pal } = ctx.dir, L = layout(ctx), { U, P, B, front, ground } = L;
  // flipped facings (e, n) are drawn as s and w then mirrored, so their light is mirrored here to land upper-left on screen
  const s = ctx.lib.t2.scene(...ctx.size, { light: L.flip ? [1, -1] : [-1, -1] });
  const body = pal.grass, pole = pal.leather;
  const sp = (u, f, z) => P.at('spine', u, f, z, 0), hd = (u, f, z) => P.at('head', u, f, z, 0), nk = (u, f, z) => P.at('neck', u, f, z, 0);
  const cap = (name, a, b, r, r1, mat = body, extra = {}) => ({ type: 'capsule', name, underlay: true, a, b, r, r1, mat, shade: 'flat', band: 1, ...extra });

  // the shroud: a pear on the spine — narrow at the chest, a barrel hump over the shoulders, flaring to the hem
  const ring = (fn, cf, rf, rb, rs) => ({ at: (f, z) => fn(cf + f, z), rf: U(rf), rb: U(rb), rs: U(rs) });
  const lowHip = up => (f, z) => B(f, U(up), z);
  const shroud = ringOutline([
    ring((f, z) => nk(0.3, f, z), U(-0.01), 0.055, 0.08, 0.06),
    ring((f, z) => sp(0.93, f, z), U(-0.015), 0.08, 0.115, 0.11), // v4: the hump smaller, the shoulders sloped (v3 rb 0.17)
    ring((f, z) => sp(0.72, f, z), U(-0.01), 0.09, 0.12, 0.125),
    ring((f, z) => sp(0.55, f, z), 0, 0.075, 0.095, 0.09),
    ring((f, z) => sp(0.45, f, z), 0, 0.068, 0.088, 0.082), // v4: the cinched waist, higher (v3: sp 0.3) for a longer skirt
    ring((f, z) => sp(0.22, f, z), U(-0.01), 0.1, 0.12, 0.125),
    ring(lowHip(-0.1), U(-0.03), 0.16, 0.2, 0.21),
  ], 1, [U(0.06), -U(0.015), U(0.075), -U(0.01), U(0.05), -U(0.02), U(0.07), U(0.0)]); // v3: deeper torn strips
  // v3: the mantle — shoulders to mid-back, wider than the shroud there, its lower edge torn into points
  const mantle = ringOutline([
    ring((f, z) => nk(0.15, f, z), U(-0.01), 0.055, 0.08, 0.065), // v4: a narrower, lower capelet with sloped shoulders
    ring((f, z) => sp(0.88, f, z), U(-0.015), 0.09, 0.125, 0.125), //     (v3: neck 0.2, rb 0.2, rs 0.19)
    ring((f, z) => sp(0.7, f, z), U(-0.015), 0.11, 0.14, 0.15),
  ], 1, [U(0.05), -U(0.01), U(0.065), U(0.0), U(0.045), -U(0.01), U(0.06), U(0.015)]);

  // ragged tails from the hem to the floor, their tips stepping with the rig's feet
  const tails = [['legL_lo', -0.06, -0.12, -0.02, -0.06, 0.03], ['legL_lo', 0.06, -0.05, 0.02, 0.0, 0.035], ['legR_lo', 0.04, 0.06, -0.02, 0.02, 0.035], ['legR_lo', -0.08, 0.14, -0.06, 0.05, 0.03], ['legL_lo', -0.18, 0.02, -0.16, -0.02, 0.028]]
    .map(([leg, f0, z0, ft, zt, r]) => {
      const zl = leg === 'legL_lo' ? -U(0.07) : U(0.07), a = B(U(f0), U(-0.08), U(z0)), e = P.at(leg, 1, U(ft), U(zt) - zl, 0);
      return cap('tail', a, [e[0], Math.min(ground, e[1])], U(r), U(0.006), body, { shade: 'flat', band: 1 });
    });

  // the hood: a deep cowl on the thrust-forward head, its peak trailing back over the hump
  const hood = ringOutline([
    ring((f, z) => hd(1.0, f, z), U(-0.015), 0.06, 0.085, 0.07),
    ring((f, z) => hd(0.62, f, z), 0, 0.095, 0.11, 0.095),
    ring((f, z) => hd(0.15, f, z), U(-0.01), 0.09, 0.11, 0.095),
    ring((f, z) => nk(0.4, f, z), U(-0.02), 0.07, 0.11, 0.09),
  ]);
  // v4: one pointed cowl — the convex hull of the rings and a single peak, so it can never split into two lobes
  const peak = front < 0 ? hd(1.6, U(0.01), 0) : hd(1.45, -U(0.06), 0); // from the back the peak stands up over the crown
  const hoodPts = hull([peak, ...hood]);

  // v4: arms taper (thick upper arm, narrow wrist), a round soft elbow, a pale hand; each segment a shadow band with a
  // lit band laid toward the upper-left light (not an even tube)
  const lit = [L.flip ? 0.55 : -0.55, -0.55]; // the light's screen offset per px of radius (drawing space; flipped facings get a mirrored light)
  const seg = (name, a, b, r, r1) => {
    const o = (rr) => [lit[0] * rr * 0.6, lit[1] * rr * 0.6];
    return [cap(name, a, b, r, r1, body, { band: 2 }),
      { type: 'capsule', name: `${name}-lit`, a: [a[0] + o(r)[0], a[1] + o(r)[1]], b: [b[0] + o(r1)[0], b[1] + o(r1)[1]], r: r * 0.62, r1: r1 * 0.62, mat: body, shade: 'flat', band: 1 }];
  };
  const arm = side => {
    const up = `arm${side}_up`, lo = `arm${side}_lo`, hand = P.end(lo), elbow = P.end(up), sh = P.start(up);
    const parts = [...seg('upper-arm', sh, elbow, U(0.042), U(0.03)),
      { type: 'circle', name: 'elbow', cx: elbow[0], cy: elbow[1], r: U(0.034), mat: body, shade: 'flat', band: 2 },
      { type: 'circle', name: 'elbow-lit', cx: elbow[0] + lit[0] * U(0.012), cy: elbow[1] + lit[1] * U(0.012), r: U(0.02), mat: body, shade: 'flat', band: 1 },
      ...seg('forearm', elbow, hand, U(0.03), U(0.017))];
    const dx = hand[0] - elbow[0], dy = hand[1] - elbow[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l], n = [-d[1], d[0]];
    if (side === 'L') { // the reaching claw: a pale bony hand with three hooked fingers
      const palm = [hand[0] + d[0] * U(0.02), hand[1] + d[1] * U(0.02)];
      parts.push({ type: 'ellipse', name: 'hand', underlay: true, cx: palm[0], cy: palm[1], rx: U(0.026), ry: U(0.022), mat: body, shade: 'flat', band: 0 });
      for (const k of [-1, 0, 1]) parts.push(cap('claw', palm, [palm[0] + d[0] * U(0.07) + n[0] * k * U(0.032), palm[1] + d[1] * U(0.07) + n[1] * k * U(0.032) + U(0.02)], U(0.013), U(0.005), body, { band: 0 }));
    } else parts.push({ type: 'circle', name: 'hand', underlay: true, cx: hand[0], cy: hand[1], r: U(0.027), mat: body, shade: 'flat', band: 0 });
    return { type: 'group', name: `arm-${side}`, underlay: true, children: parts };
  };
  const [farArm, nearArm] = P.far(['armL_up', 'armR_up']).map(n => n[3]);

  // the crook and its lantern
  const crook = () => {
    const lw = U(LW), lh = U(LH), [lx, ly] = L.lanternC;
    s.add({ type: 'group', name: 'crook', underlay: true, children: [
      cap('pole', L.butt, L.tip, U(0.017), U(0.014), pole, { band: 1 }),
      cap('hook', L.tip, L.hookA, U(0.015), U(0.014), pole, { band: 1 }),
      cap('hook', L.hookA, L.hookB, U(0.014), U(0.012), pole, { band: 1 }),
    ] });
    // the lantern: a tall hexagonal cage (metal, lit on its light side), a peaked cap with a ring, a foot, pale glass and,
    // v4, a warm flame core — the one bright accent
    const cage = smooth([[lx - lw * 0.75, ly - lh], [lx + lw * 0.75, ly - lh], [lx + lw, ly - lh * 0.6], [lx + lw, ly + lh * 0.6], [lx + lw * 0.7, ly + lh], [lx - lw * 0.7, ly + lh], [lx - lw, ly + lh * 0.6], [lx - lw, ly - lh * 0.6]]);
    s.add({ type: 'group', name: 'lantern', underlay: true, children: [
      cap('chain', L.hookB, L.lanternTop, U(0.008), U(0.008), pal.metal, { band: 2 }),
      { type: 'path', name: 'lantern-cage', d: cage, mat: pal.metal, shade: 'cyl', axis: 'y' },
      { type: 'path', name: 'lantern-cap', d: smooth([[lx, ly - lh * 1.5], [lx + lw * 0.9, ly - lh * 0.95], [lx + lw * 0.9, ly - lh * 0.8], [lx - lw * 0.9, ly - lh * 0.8], [lx - lw * 0.9, ly - lh * 0.95]]), mat: pal.metal, shade: 'sphere' },
      { type: 'rect', name: 'lantern-foot', x: Math.round(lx - lw * 0.8), y: Math.round(ly + lh * 0.85), w: Math.round(lw * 1.6), h: 2, mat: pal.metal, shade: 'flat', band: 2 },
      { type: 'ellipse', name: 'lantern-light', cx: lx, cy: ly + lh * 0.05, rx: lw * 0.68, ry: lh * 0.72, mat: pal.glow, shade: 'flat', band: 0 },
      { type: 'path', name: 'flame', d: smooth([[lx, ly - lh * 0.5], [lx + lw * 0.2, ly - lh * 0.05], [lx + lw * 0.36, ly + lh * 0.3], [lx, ly + lh * 0.55], [lx - lw * 0.36, ly + lh * 0.3], [lx - lw * 0.2, ly - lh * 0.05]]), mat: pal.glow, shade: 'flat', band: 1 },
    ] });
  };

  // the crook goes behind the body seen from the back, and when it is raised back over the hood
  const back = front < 0, swingFront = back && ctx.state === 'attack' && ((ctx.logical ?? ctx.frame) % 4) === 2;
  const behind = (back || L.theta >= 180) && !swingFront; // v4: from the back the flung lantern (contact frame) passes in front of the claw
  if (behind) crook();
  s.add(arm(farArm));
  for (const t of tails) s.add(t);
  // v4: the shroud shaded in bands across the robe from the upper-left light
  s.add({ type: 'path', name: 'shroud', underlay: true, mat: body, shade: 'flat', band: 1, d: smooth(shroud) });
  // the rope belt cinches the (v4: higher) waist, sagging a little at the front; its knotted cord end hangs on the front
  const waist = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, c = Math.cos(a); waist.push(sp(0.45, c * U(c > 0 ? 0.068 : 0.088), Math.sin(a) * U(0.082))); }
  const wl = waist.reduce((p, q) => (q[0] < p[0] ? q : p)), wr = waist.reduce((p, q) => (q[0] > p[0] ? q : p)), wm = [(wl[0] + wr[0]) / 2, Math.max(wl[1], wr[1]) + U(0.015)];
  s.add({ type: 'group', name: 'belt', children: [
    { type: 'capsule', name: 'belt', a: wl, b: wm, r: U(0.017), mat: pole, shade: 'flat', band: 1 },
    { type: 'capsule', name: 'belt', a: wm, b: wr, r: U(0.017), mat: pole, shade: 'flat', band: 1 },
    ...(back ? [] : [{ type: 'circle', name: 'knot', cx: wm[0], cy: wm[1], r: U(0.022), mat: pole, shade: 'flat', band: 0 },
      { type: 'capsule', name: 'cord', a: wm, b: [wm[0] - U(0.02), wm[1] + U(0.15)], r: U(0.012), r1: U(0.009), mat: pole, shade: 'flat', band: 1 }]),
  ] });
  // the ragged mantle (v4: narrower and lower) over the shoulders, its torn edge proud of the shroud
  s.add({ type: 'path', name: 'mantle', underlay: true, mat: body, shade: 'flat', band: 1, d: smooth(mantle) });
  s.add({ type: 'path', name: 'hood', underlay: true, mat: body, shade: 'sphere', d: smoothPeak(hoodPts, peak) });
  if (!back) {
    const v = hd(0.5, U(0.07), 0);
    s.add({ type: 'ellipse', name: 'void', cx: v[0], cy: v[1], rx: U(0.045), ry: U(0.06), color: 'outline' });
    for (const e of [-1, 1]) { const p = hd(0.6, U(0.1), e * U(0.03));
      s.add({ type: 'rect', name: 'eye-point', x: Math.round(p[0]), y: Math.round(p[1]), w: 1, h: 1, color: 'glow.0' }); }
  }
  s.add(arm(nearArm));
  if (!behind) crook();
  if (!back && farArm === 'R') s.add({ type: 'circle', name: 'grip', underlay: true, cx: L.grip[0], cy: L.grip[1], r: U(0.027), mat: body, shade: 'flat', band: 0 });

  // decals on the skirt: dark folds running up from the hem notches on the shadow side, one lit fold on the light side,
  // and a darker torn hem band
  const sk = shroud.filter(p => p[1] > wm[1] + U(0.04));
  const hemY = Math.max(...sk.map(p => p[1])), hx0 = Math.min(...sk.map(p => p[0])), hx1 = Math.max(...sk.map(p => p[0]));
  const topY = wm[1] + U(0.06), tx0 = wl[0] + U(0.01), tx1 = wr[0] - U(0.01), fold = (t, w0, w1, y1) => {
    const tt = L.flip ? 1 - t : t, xa = tx0 + (tx1 - tx0) * tt, xb = hx0 + (hx1 - hx0) * tt;
    return { type: 'poly', pts: [[xa - w0 / 2, topY], [xa + w0 / 2, topY], [xb + w1 / 2, y1], [xb - w1 / 2, y1]] };
  };
  // the robe's light and shadow sides (upper-left light): a band down the shadow side, a narrow lit edge on the light side
  const bx0 = Math.min(...shroud.map(p => p[0])), bx1 = Math.max(...shroud.map(p => p[0])), by0 = Math.min(...mantle.map(p => p[1])) - 2;
  const sideRect = (a, b) => { // a..b across the body from the light side (mirrored in the flipped facings)
    const [u0, u1] = L.flip ? [1 - b, 1 - a] : [a, b], x0 = Math.round(bx0 + (bx1 - bx0) * u0), x1 = Math.round(bx0 + (bx1 - bx0) * u1);
    return { type: 'rect', x: x0 - (u0 === 0 ? 2 : 0), y: Math.round(by0), w: x1 - x0 + (u0 === 0 || u1 === 1 ? 2 : 0), h: Math.round(ground - by0) };
  };
  const pr = ctx.lib.proc(s)
    .add('ao', { part: ['hood', 'mantle', 'shroud'] })
    .add('materialNoise', { part: ['shroud'], amount: 0.05, scale: 3, seed: ctx.variant ?? 0 })
    .add('decal', { name: 'shade', part: ['shroud', 'mantle'], mat: 'grass', band: 2, shape: sideRect(0.6, 1) })
    .add('decal', { name: 'lit', part: ['shroud', 'mantle'], mat: 'grass', band: 0, shape: sideRect(0, 0.12) })
    .add('decal', { name: 'hem', part: 'shroud', mat: 'grass', band: 2, shape: { type: 'rect', x: Math.round(hx0) - 1, y: Math.round(hemY - U(0.075)), w: Math.round(hx1 - hx0) + 2, h: Math.round(U(0.1)) } })
    .add('decal', { name: 'folds', part: 'shroud', mat: 'grass', band: 2, shape: [fold(0.62, 1, 2, hemY - U(0.06)), fold(0.84, 1, 2, hemY - U(0.04))] })
    .add('decal', { name: 'lit-fold', part: 'shroud', mat: 'grass', band: 0, shape: [fold(0.3, 1, 2, hemY - U(0.09))] })
    .add('groundShadow', {});
  const grid = pr.render();
  return { grid, L };
}

export function render(ctx) {
  const { grid, L } = draw(ctx);
  return L.flip ? grid.flip('x') : grid;
}

// head and hand (the crook's grip; effects follow it), mirrored with the drawing for e and n
export const anchors = ctx => {
  const L = layout(ctx), fx = x => (L.flip ? L.w - 1 - Math.round(x) : Math.round(x));
  const head = L.P.at('head', 0.5, 0, 0, 0);
  return { head: [fx(head[0]), Math.round(head[1])], hand: [fx(L.grip[0]), Math.round(L.grip[1])], lantern: [fx(L.lanternC[0]), Math.round(L.lanternC[1])] };
};
