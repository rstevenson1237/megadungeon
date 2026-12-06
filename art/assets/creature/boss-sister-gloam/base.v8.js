// base.v8: the same source as base.v7, recorded under Robert's choice (Robert chose Approve both, clear the gate on the wave 8 final card (2026-12-02)).
// boss-sister-gloam base.v7 (x1, from base.v6, the shape Robert approved on 2026-12-02) - the one decorated pass.
// Outline notes fixed first (reviewers of base.v6: "s/n are one straight-sided triangle from hood tip to hem with no
// head, neck or shoulder break, so she reads as a cone or ghost; the hood swallows the head; the free arm is a hand
// blob at the waist with no elbow"):
// - the hood is a softer, rounded cowl (a lower, curved peak) whose base is notched in over the neck, so the head
//   reads as a round head inside a hood and breaks from the shoulders;
// - the mantle has curved, rounded shoulders, and the robe pinches in a little at the waist before the bell;
// - a larger face opening, shadowed inside the hood (a dark lining), with a lit chin and cold pale eye glints;
// - the free arm bends at an elbow pushed out past the robe, with a hanging bell cuff that breaks the contour; both
//   sleeves have the cuff;
// - the staff shaft is 2 px wide (no 1 px gaps on the diagonals), the crook is thicker;
// - the walk alternates the hem points frame to frame and bobs the body 1 px on the passing frames.
// Kept: the crook staff head, the ragged A-line hem, the flowing side cape, the rig, bone lengths, frame (64 x 80),
// ground pivot and animation contract.
// Then decoration (inside the line): the robe, mantle and hood lit on their upper-left rims and shaded down their
// right sides in three steps of the cloth ramp, robe folds fanning from the waist, a soiled hem band, AO under the
// mantle, a leather belt with a metal buckle, cylindrical sleeves and staff shaft, a ground shadow. The one bright
// accent is the orb in the crook: a pale cold glow (cloth's light step with a metal-light core); the crook stays in
// mid and dark metal so nothing else is as bright. Colours from ctx.dir only (R11); the cloth ramp (the family
// recolour ramp) stays the largest area.
// --- history ---
// v6 (u2): shape redraw: A-line robe, ragged mantle, crook staff, bent sleeves, a real attack, smaller hood.
// v5 (u1): flowing robe with a tapered, ragged hem. v4 (r4): rescaled to 2.9 m in the 64 x 80 large frame. v3 (r3):
// decoration pass. v2 (r2): feet on the pivot row, slimmer. v1 (r1): mitre, bell sleeves, ring staff.
export const meta = { brief: 'boss-sister-gloam', pass: 'x1', notes: 'decorated: notched round hood, curved shoulders, waist pinch, elbowed free arm with cuff, cold orb glow', recolour: 'cloth' };

export const params = {
  cloth: { type: 'swap', options: ['cloth', 'leather', 'accent'], default: 'cloth' },
  item: { type: 'choice', options: ['blade', 'staff', 'none'], default: 'staff' },
  hood: { type: 'toggle', default: true, p: 0.35 },
};

const TURN = { s: 'sw', e: 'e', n: 'ne', w: 'w' };
// piecewise-linear keys over t
const key = (ks, t) => {
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) { const [t0, a] = ks[i - 1], [t1, b] = ks[i], u = (t - t0) / (t1 - t0 || 1); return a + (b - a) * u; }
  return ks[ks.length - 1][1];
};

// the arm and staff pose per state: staff-arm angles (rig side plane: 180 down, 270 forward, 360 up) and the staff's
// tilt (0 upright, 90 pointing forward)
function staffPose(state, t) {
  if (state === 'attack') return {
    up: key([[0, 195], [0.25, 345], [0.5, 280], [0.75, 225], [1, 195]], t),
    lo: key([[0, 62], [0.25, 15], [0.5, 10], [0.75, 0], [1, 62]], t),
    phi: key([[0, 8], [0.25, -30], [0.5, 40], [0.75, 135], [1, 8]], t),
  };
  if (state === 'walk') return { up: 195 + 5 * Math.sin(2 * Math.PI * t), lo: 62, phi: 8 + 3 * Math.sin(2 * Math.PI * t) };
  return { up: 195, lo: 62, phi: 8 };
}

function layout(ctx) {
  const [w, h] = ctx.size, HM = 2.9, k = HM / 2.3, X = v => (v * w) / 64 * k, metre = ctx.dir.scale.metre ?? 16, hr = ctx.dir.scale.proportions?.headRatio ?? 0.4;
  const ground = h - 1, t = ctx.t ?? 0, sp = staffPose(ctx.state, t);
  const ov = { angles: { armR_up: sp.up, armR_lo: sp.lo, ...(ctx.state === 'walk' ? {} : { armL_up: 196, armL_lo: 78 }) } };
  const rig = ctx.lib.rigs.body('biped', ctx, { facing: TURN[ctx.facing] ?? ctx.facing, ground, height: Math.round((HM * metre - 7 * k) * 0.97), proportions: { head: hr * 0.78 } });
  const { sx, front, side } = rig, P0 = rig.pose(ctx.state, t, ov), headH = rig.lengths.head / 0.92;
  // the walk bobs the body (not the legs) up 1 px on the passing frames
  const bob = ctx.state === 'walk' ? -Math.round(Math.abs(Math.sin(2 * Math.PI * t))) : 0;
  const lift = (b, p) => (/^leg/.test(b) ? [p[0], p[1]] : [p[0], p[1] + bob]);
  const P = { start: b => lift(b, P0.start(b)), end: b => lift(b, P0.end(b)), at: (b, ...a) => lift(b, P0.at(b, ...a)), far: l => P0.far(l) };
  const headW = headH * 1.0 * (1 - 0.12 * side), bodyW = X(7) * (1 - 0.3 * side);
  const profile = side > 0.9, hcx = P.at('head', 0.5)[0], top = P.end('head')[1], hand = P.end('armR_lo');
  const fx = sx * headW * 0.2, fw = headW * (0.74 - 0.3 * side);
  const showFace = front > -0.3, ey = Math.round(top + headH * 0.55), eh = 1;
  const eyes = !showFace ? [] : (profile ? [hcx + fx + fw * 0.2] : [hcx + fx - fw * 0.26, hcx + fx + fw * 0.2]).map(Math.round);
  const mouth = showFace ? [profile ? eyes[0] : Math.round(hcx + fx - 0.5), ey + 2] : null;
  return { w, h, X, rig, P0, P, bob, sp, sx, front, side, ground, headH, headW, bodyW, profile, hcx, top, hand, fx, fw, showFace, eyes, ey, eh, mouth };
}

export function render(ctx) {
  const { pal } = ctx.dir, P = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), cloth = pal[P.cloth];
  const { X, P: pose, sp, sx, front, side, ground, headH, headW, bodyW, profile, hcx, top, fx, fw, showFace, eyes, ey } = L;
  const neck = pose.start('neck'), hip = pose.start('spine'), t = ctx.t ?? 0, T = 2 * Math.PI * t;
  const pt = p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  const smooth = pts => {
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
    let d = `M${pt(m(pts[n - 1], pts[0]))}`;
    for (let i = 0; i < n; i++) d += ` Q${pt(pts[i])} ${pt(m(pts[i], pts[(i + 1) % n]))}`;
    return d + ' Z';
  };
  const decals = [], R = Math.round, one = v => Math.max(1, R(v));
  // legs and feet (under the robe; they show only through a stride)
  const legR = (profile ? 0.5 : 0.3) * bodyW / 2;
  const limb = (a, b, r, mat) => ({ type: 'capsule', a: pose.start(a), b: pose.end(b), r, mat, shade: 'flat', band: 1 });
  s.add({ type: 'group', name: 'legs', underlay: true, children: pose.far(['legL_up', 'legR_up']).flatMap(n => [limb(n, n, legR, pal.leather), limb(n.replace('_up', '_lo'), n.replace('_up', '_lo'), legR, pal.leather)]) });
  // the held item: a staff is a line through the hand, tilted by phi, turning with the arm; a crook head cradles the orb
  const out = X(1.4); // the staff sits out to the side of the hand, so it clears the body
  let orbC = null;
  const item = () => {
    if (P.item === 'none') return;
    const base = pose.at('armR_lo', 1, profile ? X(1.8) : 0, out, 0), ph = sp.phi * Math.PI / 180;
    const tipP = pose.at('armR_lo', 1, (profile ? X(1.8) : 0) + Math.sin(ph), out, Math.cos(ph));
    let ux = tipP[0] - base[0], uy = tipP[1] - base[1]; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
    if (P.item === 'blade') {
      const len = X(14), a = base, b = [base[0] + ux * len, base[1] + uy * len];
      s.add({ type: 'capsule', name: 'blade', underlay: true, a, b, r: X(1), r1: 0.6, mat: pal.metal, shade: 'flat' });
      return;
    }
    const fixed = ctx.state !== 'attack';
    let upL = fixed ? X(profile ? 20.5 : 17.5) : X(11.5);
    let loL = X(7);
    if (fixed && uy > -0.2) loL = 0; else if (fixed) loL = Math.max(0, (ground - 1 - base[1]) / -uy);
    // keep the crook inside the frame on the long sweeps (no pixels on the edge columns)
    const m = X(8.5), reach = ux < 0 ? (base[0] - m) / -ux : ux > 0 ? (L.w - 1 - m - base[0]) / ux : upL;
    upL = Math.max(X(6), Math.min(upL, reach));
    const topP = [base[0] + ux * upL, base[1] + uy * upL], butt = [base[0] - ux * loL, base[1] - uy * loL];
    const nx = -uy, ny = ux, hk = (profile ? sx : (base[0] < hip[0] ? -1 : 1)); // the hook curls outward
    const at = (a, b) => [topP[0] + ux * a + nx * b * hk, topP[1] + uy * a + ny * b * hk];
    orbC = at(X(1.6), X(2.2));
    s.add({ type: 'group', name: 'staff', underlay: true, children: [
      { type: 'line', name: 'shaft', x0: butt[0], y0: butt[1], x1: topP[0], y1: topP[1], w: 2, mat: pal.leather, shade: 'flat', band: 1 },
      { type: 'tube', name: 'crook', pts: [at(-X(0.5), 0), at(X(2), X(0.3)), at(X(3.6), X(2)), at(X(3), X(4)), at(X(1), X(4.6)), at(-X(0.6), X(4))], w: Math.max(1.8, X(1.5)), w1: Math.max(1.3, X(1.1)), mat: pal.metal, shade: 'flat', band: 1 },
      { type: 'circle', name: 'orb', cx: orbC[0], cy: orbC[1], r: Math.max(1.5, X(1.35)), mat: pal.cloth, shade: 'flat', band: 0 },
    ] });
    // the shaft lit on its light side (one pixel along its left edge); the orb's cold core
    const vert = Math.abs(uy) > 0.5, ax = vert ? 1 : 0, ay = vert ? 0 : 1;
    decals.push({ name: 'shaft-lit', part: 'shaft', mat: 'leather', band: 0, shape: { type: 'poly', pts: [[butt[0] - ax, butt[1] - ay], [topP[0] - ax, topP[1] - ay], [topP[0], topP[1]], [butt[0], butt[1]]] } });
    decals.push({ name: 'orb-core', part: 'orb', mat: 'metal', band: 0, shape: { type: 'rect', x: R(orbC[0] - 1), y: R(orbC[1] - 1), w: 2, h: 2 } });
  };
  // bent sleeves: shoulder, an elbow pushed out to its side, the hand; the sleeve tapers from the shoulder to the
  // wrist and a bell cuff hangs under the forearm
  const arm = n => {
    const sd = n === 'R' ? 1 : -1, sh0 = pose.start(`arm${n}_up`), el = pose.at(`arm${n}_up`, 1, 0, sd * X(n === 'L' ? 4.2 : 1.4), 0), hd = pose.end(`arm${n}_lo`);
    const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const fl = Math.hypot(hd[0] - el[0], hd[1] - el[1]) || 1, dx = (hd[0] - el[0]) / fl;
    const c0 = lerp(el, hd, 0.35), c1 = lerp(el, hd, 0.9);
    const cuff = [c0, [c1[0], c1[1] - X(0.6)], [c1[0] + dx * X(0.6), c1[1] + X(1.2)], [c1[0] - dx * X(0.8), c1[1] + X(3.2)], [lerp(c0, c1, 0.4)[0], lerp(c0, c1, 0.4)[1] + X(1.6)]];
    return { type: 'group', name: 'arm', underlay: true, children: [
      { type: 'tube', name: 'sleeve', pts: [sh0, el, hd], w: Math.max(2.6, X(2.8)), w1: Math.max(1.6, X(1.7)), mat: cloth, shade: 'flat', band: 1 },
      { type: 'path', name: 'cuff', d: `M${cuff.map(pt).join(' L')} Z`, mat: cloth, shade: 'flat', band: 2 },
      { type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: Math.max(0.9, X(1)), mat: pal.skin, shade: 'flat', band: 1 },
    ] };
  };
  const arms = pose.far(['armL_up', 'armR_up']).map(n => n[3]);
  if (front < -0.2) item(); // behind the body from the back
  if (profile || front < -0.2) s.add(arm(arms[0]));
  // the robe: rounded shoulders, a slight waist pinch, then a bell to a ragged hem 1.5x the shoulder width; the deeper
  // points flow, and in the walk the hem points alternate frame to frame
  const sh = X(5) * (profile ? 0.8 : 1 - 0.15 * side), sw = sh * 1.5 * (profile ? 0.95 : 1), hemTop = ground - X(3.2);
  const trail = -sx * X(3.2) * side * (profile ? 1 : 0.6);
  const sway = ctx.state === 'walk' ? X(1.2) * Math.sin(T) : ctx.state === 'attack' ? -sx * X(1.6) * Math.sin(Math.PI * Math.min(1, t * 1.4)) : X(0.5) * Math.sin(T);
  const back = front < -0.5, tips = profile ? [0.75, 1, 0.55, 0.95] : back ? [0.7, 1.05, 0.8, 1.15, 0.65] : [0.9, 0.5, 1, 0.6, 0.85];
  const alt = ctx.state === 'walk' ? (Math.floor(t * 4 + 0.01) % 2 ? -1 : 1) : 0;
  const n = tips.length, drop = X(3.2) + (back ? X(0.5) : 0);
  const flowAt = f => (trail + sway) * f, cxr = hip[0] + (neck[0] - hip[0]) * 0.2;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), bk = side > 0.3 ? (sx > 0 ? 1 - u : u) * 0.45 * side : 0, f = Math.max(0.3, tips[i] + bk + alt * 0.22 * (i % 2 ? 1 : -1));
    const flare = i === 0 ? -X(1.2) : i === n - 1 ? X(1.2) : 0, x = cxr - sw + 2 * sw * u + flare;
    pts.push([x + flowAt(f), Math.min(ground, hemTop + drop * f)]);
    if (i < n - 1) pts.push([cxr - sw + 2 * sw * (i + 0.5) / (n - 1) + flowAt(0.2), hemTop - X(1.2) * ((i + 1) % 2) - (back ? 0 : X(0.4))]);
  }
  const shY = neck[1] + X(3.5), nW = X(2), r0 = pts[pts.length - 1], l0 = pts[0];
  const waistY = shY + (hemTop - shY) * 0.3, wsh = (sh + (sw - sh) * 0.3) * 0.86, wcx = neck[0] + (hip[0] - neck[0]) * 0.5 + flowAt(0.1), bellY = waistY + (hemTop - waistY) * 0.55;
  const robeD = (ox = 0, oy = 0) => {
    const p = q => pt([q[0] + ox, q[1] + oy]);
    let d = `M${p([neck[0] - nW, neck[1]])} L${p([neck[0] + nW, neck[1]])}`;
    d += ` C${p([neck[0] + nW + X(1.6), neck[1]])} ${p([neck[0] + sh, neck[1] + X(1)])} ${p([neck[0] + sh, shY])}`;
    d += ` Q${p([neck[0] + sh + X(0.2), (shY + waistY) / 2])} ${p([wcx + wsh, waistY])}`;
    d += ` Q${p([wcx + wsh + X(0.5) + flowAt(0.15), bellY])} ${p(r0)}`;
    for (let i = pts.length - 2; i >= 1; i--) d += ` L${p(pts[i])}`;
    d += ` L${p(l0)} Q${p([wcx - wsh - X(0.5) + flowAt(0.15), bellY])} ${p([wcx - wsh, waistY])}`;
    d += ` Q${p([neck[0] - sh - X(0.2), (shY + waistY) / 2])} ${p([neck[0] - sh, shY])} C${p([neck[0] - sh, neck[1] + X(1)])} ${p([neck[0] - nW - X(1.6), neck[1]])} ${p([neck[0] - nW, neck[1]])} Z`;
    return d;
  };
  s.add({ type: 'path', name: 'robe', underlay: true, d: robeD(), mat: cloth, shade: 'flat', band: 1 });
  s.add({ type: 'rect', name: 'belt', x: wcx - bodyW / 2, y: R(waistY) - 1, w: bodyW, h: 2, mat: pal.leather, shade: 'flat', band: 2 });
  // robe light: the upper-left rim lit, a shaded crescent down the right side, folds fanning from the waist, a soiled
  // hem band
  decals.push({ name: 'robe-lit', part: 'robe', mat: P.cloth, band: 0, shape: { type: 'path', d: robeD() } });
  decals.push({ name: 'robe-mid', part: 'robe', mat: P.cloth, band: 1, shape: { type: 'path', d: robeD(1.3, 1.1) } });
  const rEdge = [[neck[0] + sh, shY], [wcx + wsh, waistY], [wcx + wsh + X(1.2) + flowAt(0.3), bellY], [r0[0], r0[1]]];
  const inset = [X(1), X(1.3), X(1.9), X(2.6)];
  decals.push({ name: 'robe-shade', part: 'robe', mat: P.cloth, band: 2, shape: { type: 'poly', pts: [...rEdge.map(([x, y]) => [x + X(3), y]), [r0[0] + X(3), r0[1] + X(2)], ...rEdge.map(([x, y], i) => [x - inset[i], y]).reverse()] } });
  const strip = (x0, ya, x1, yb) => ({ type: 'poly', pts: [[x0, ya], [x0 + 1, ya], [x1 + 1, yb], [x1, yb]] });
  for (const [i, u] of (profile ? [-0.25, 0.35] : [-0.5, 0.1]).entries()) {
    const xa = R(wcx + u * wsh * 0.8), ya = R(waistY + X(2.2)), xb = R(cxr + flowAt(0.6) + u * sw * 0.8), yb = R(hemTop - X(0.8));
    decals.push({ name: `fold${i}`, part: 'robe', mat: P.cloth, band: 2, shape: strip(xa, ya, xb, yb) });
  }
  const hemPts = pts.map(([x, y]) => [x, y]);
  decals.push({ name: 'hem-soil', part: 'robe', mat: P.cloth, band: 2, shape: { type: 'poly', pts: [...hemPts, ...hemPts.slice().reverse().map(([x, y], i) => [x, y - X(i % 2 ? 0.8 : 1.2)])] } });
  if (!back && ctx.facing !== 's') decals.push({ name: 'buckle', part: 'belt', mat: 'metal', band: 1, shape: { type: 'rect', x: R(wcx - bodyW * 0.28), y: R(waistY) - 1, w: 2, h: 2 } });
  // arms in front of the robe (both from the front, the near one in profile), then the staff in the hand
  if (front >= -0.2) item();
  if (profile) s.add(arm(arms[1]));
  else if (front < -0.2) s.add(arm(arms[1]));
  else { s.add(arm(arms[0])); s.add(arm(arms[1])); }
  // the mantle: a ragged capelet over rounded shoulders — points over each shoulder, a V at the front (a lower V behind)
  const my = neck[1] - X(0.6);
  let md, mPts;
  if (profile) {
    const f = sx, bx = -sx;
    md = `M${neck[0] + f * X(1.2)} ${my} C${neck[0] + f * X(3)} ${my} ${neck[0] + f * X(3.7)} ${my + X(1.4)} ${neck[0] + f * X(3.5)} ${my + X(4.5)} L${neck[0] + f * X(1.2)} ${my + X(3.7)} L${neck[0] + bx * X(0.6)} ${my + X(6)}`
      + ` L${neck[0] + bx * X(2.4) + trail * 0.4} ${my + X(4.8)} L${neck[0] + bx * X(4.2) + trail * 0.6} ${my + X(7.5)} L${neck[0] + bx * X(3.6)} ${my + X(2.2)} Q${neck[0] + bx * X(3.2)} ${my - X(0.2)} ${neck[0] + bx * X(1.2)} ${my} Z`;
    mPts = { l: [neck[0] - X(3.5), my], r: [neck[0] + X(3.5), my + X(6)] };
  } else {
    const mw = sh + X(2), v = back ? X(8) : X(7), o = neck[0] + fx * 0.3;
    md = `M${o - X(2)} ${my} L${o + X(2)} ${my} C${o + X(4.2)} ${my - X(0.3)} ${o + mw} ${my + X(0.4)} ${o + mw} ${my + X(3)} L${o + mw * 0.95} ${my + X(5.2)} L${o + mw * 0.72} ${my + X(4.2)} L${o + mw * 0.52} ${my + X(6.2)}`
      + ` L${o + mw * 0.28} ${my + X(4.8)} L${o} ${my + v} L${o - mw * 0.28} ${my + X(5)} L${o - mw * 0.52} ${my + X(6.6)} L${o - mw * 0.72} ${my + X(4.4)} L${o - mw * 0.95} ${my + X(5.4)} L${o - mw} ${my + X(3)} C${o - mw} ${my + X(0.4)} ${o - X(4.2)} ${my - X(0.3)} ${o - X(2)} ${my} Z`;
    mPts = { l: [o - mw, my], r: [o + mw, my + v] };
  }
  s.add({ type: 'path', name: 'mantle', underlay: true, d: md, mat: cloth, shade: 'flat', band: 1 });
  // the mantle lit on its shoulders' upper-left curve, shaded on the right and under the points
  decals.push({ name: 'mantle-lit', part: 'mantle', mat: P.cloth, band: 0, shape: { type: 'poly', pts: [[mPts.l[0] - 1, my - X(1)], [neck[0] + X(1), my - X(1)], [neck[0] - X(1), my + X(1.3)], [mPts.l[0] + X(1.2), my + X(1.6)], [mPts.l[0] + X(0.6), my + X(4)], [mPts.l[0] - 1, my + X(4)]] } });
  decals.push({ name: 'mantle-shade', part: 'mantle', mat: P.cloth, band: 2, shape: { type: 'poly', pts: [[mPts.r[0] - X(1.6), my + X(1.6)], [mPts.r[0] + 2, my + X(1.2)], [mPts.r[0] + 2, my + X(9)], [neck[0] + X(1.5), my + X(9)], [neck[0] + X(1.5), my + X(5)]] } });
  // the head: a round head inside a softer, curved hood whose base is notched in over the neck
  const hb = top + headH * 1.02, hwid = headW / 2 + X(0.9), hbw = hwid * 0.74, pk = [hcx - sx * X(1.3) * (0.4 + side * 0.6), top - X(1.8)];
  const hood = [[hcx - hbw, hb], [hcx - hwid - X(0.2), top + headH * 0.62], [hcx - hwid + X(0.3), top + headH * 0.05], [(hcx - hwid * 0.3 + pk[0]) / 2, top - X(1.2)], pk, [(hcx + hwid * 0.3 + pk[0]) / 2, top - X(1.2)], [hcx + hwid - X(0.3), top + headH * 0.05], [hcx + hwid + X(0.2), top + headH * 0.62], [hcx + hbw, hb], [hcx, hb + X(0.6)]];
  const faceD = `M${pt([hcx + fx - fw / 2, top + headH * 0.42])} Q${pt([hcx + fx, top + headH * 0.18])} ${pt([hcx + fx + fw / 2, top + headH * 0.42])} L${pt([hcx + fx + fw / 2 - 0.3, top + headH * 0.74])} Q${pt([hcx + fx, top + headH * 1.04])} ${pt([hcx + fx - fw / 2 + 0.3, top + headH * 0.74])} Z`;
  s.add({ type: 'group', name: 'head', underlay: true, children: [
    { type: 'ellipse', name: 'hair', cx: hcx, cy: top + headH * 0.5, rx: headW / 2, ry: headH * 0.5, mat: pal.hair, shade: 'flat' },
    ...(P.hood ? [{ type: 'path', name: 'hood', d: smooth(hood), mat: cloth, shade: 'flat', band: 1 }] : []),
    ...(showFace ? [{ type: 'path', name: 'face', d: faceD, mat: pal.skin, shade: 'flat', band: 2 }] : []),
  ] });
  if (P.hood) {
    decals.push({ name: 'hood-lit', part: 'hood', mat: P.cloth, band: 0, shape: { type: 'path', d: smooth(hood) } });
    decals.push({ name: 'hood-mid', part: 'hood', mat: P.cloth, band: 1, shape: { type: 'path', d: smooth(hood.map(([x, y]) => [x + 1.2, y + 1.2])) } });
    decals.push({ name: 'hood-shade', part: 'hood', mat: P.cloth, band: 2, shape: { type: 'poly', pts: [[hcx + hwid * 0.45, top - X(3)], [hcx + hwid + 3, top - X(3)], [hcx + hwid + 3, hb + 2], [hcx + hwid * 0.2, hb + 2]] } });
    // the dark lining round the face opening, so the face sits in the hood's shadow
    if (showFace) decals.push({ name: 'hood-lining', part: 'hood', mat: P.cloth, band: 2, shape: { type: 'ellipse', cx: hcx + fx, cy: top + headH * 0.6, rx: fw / 2 + 1.1, ry: headH * 0.52 } });
  }
  // the face in shadow, a lit chin and cheek below the hood's edge, two cold pale glints for eyes
  if (showFace) {
    decals.push({ name: 'chin', part: 'face', mat: 'skin', band: 1, shape: { type: 'ellipse', cx: hcx + fx - (profile ? 0 : 0.5) + sx * side * 0.6, cy: top + headH * 0.92, rx: Math.max(1.2, fw * 0.32), ry: headH * 0.16 } });
    for (const ex of eyes) decals.push({ name: 'eye-glint', part: 'face', mat: P.cloth, band: 0, shape: { type: 'rect', x: ex, y: ey, w: 1, h: 1 } });
  }
  let pr = ctx.lib.proc(s).add('ao', { part: ['robe'] });
  for (const d of decals) pr = pr.add('decal', d);
  return pr.add('groundShadow', {}).render();
}

// Named points per frame: the finishing pass paints the face at eye/eye2/mouth (only where the face is visible);
// `hand` is exported in pack.json so effects and held props follow it in game (sprite.anchor('hand')).
export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P0), head: [Math.round(L.hcx + L.sx * L.w * 0.08), Math.round(L.top + L.headH * 0.5)] };
  delete a.ground;
  for (const k of Object.keys(a)) if (k !== 'head' && !/foot|toe|heel|ankle/i.test(k)) a[k] = [a[k][0], a[k][1] + L.bob];
  L.eyes.forEach((x, i) => { a[i ? 'eye2' : 'eye'] = [x, L.ey]; });
  if (L.mouth) a.mouth = L.mouth;
  return a;
};
