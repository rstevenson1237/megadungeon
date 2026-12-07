// boss-sister-gloam base.v10 (2a decorated pass on the approved shape base.v6, volume draft base.v9): carries over the draft's
// volume in this file's own terms (robe 'normal', mantle and hood 'sphere', sleeves 'cyl', staff shaft and crook 'cyl'; rim light
// on the hood and mantle; the face one ramp step lighter), then, inside the same outline: red eyes, a dark inner rim round the
// hood opening, a darker step on the lower face, grey gloves for the hands, a clasp on the mantle's V. No outline change.
// boss-sister-gloam base.v6 (u2, from base.v5) — SHAPE DRAFT redraw for Robert's art redo, wave 8 (he rejected the v5
// outline: a box front and back, straight arms, the staff lost in profile, a weak attack, a chibi hood). Redrawn:
// - robe: one A-line from sloped shoulders (no square corners) to a hem 1.5x the shoulder width, ragged across the
//   whole hem with five uneven points (four in profile) reaching the ground over the feet; the back view's points dip
//   lower, and the profile's back points trail (the side cape flow of v5 kept);
// - signature: a ragged shoulder mantle (a capelet with points over each shoulder and a V at the front) and a
//   hooked crook staff head cradling the orb, so she reads apart from the ring-staff casters;
// - arms: bent sleeves (elbows pushed out, forearms forward, taper to the wrist); the staff hand is held forward and
//   out to the side, so the staff shows in every facing with the orb above the hood;
// - attack: the staff is a line through the hand that turns with the arm: ready, raised high overhead (tilted back)
//   on the wind-up, swept forward on the strike and past the body, low, on the follow-through;
// - head: a smaller hood (head 0.82x of v5, narrower), so the body is longer; s and n are drawn as 3/4 turns
//   (sw, ne), e stays a profile.
// Flat materials, no proc layers, no decals. Frame (64 x 80), states, frames, facings and anchors unchanged; feet on
// the pivot row.
// --- history ---
// v5 (u1): flowing robe with a tapered, ragged hem. v4 (r4): rescaled to 2.9 m in the 64 x 80 large frame. v3 (r3):
// decoration pass. v2 (r2): feet on the pivot row, slimmer. v1 (r1): mitre, bell sleeves, ring staff.
export const meta = { brief: 'boss-sister-gloam', pass: 'g2a', notes: 'shape draft: A-line robe, mantle, crook staff, bent sleeves, real attack; flat materials', recolour: 'cloth' };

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
  const ov = { angles: { armR_up: sp.up, armR_lo: sp.lo, ...(ctx.state === 'walk' ? {} : { armL_up: 188, armL_lo: 45 }) } };
  const rig = ctx.lib.rigs.body('biped', ctx, { facing: TURN[ctx.facing] ?? ctx.facing, ground, height: Math.round((HM * metre - 7 * k) * 0.97), proportions: { head: hr * 0.78 } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, t, ov), headH = rig.lengths.head / 0.92;
  const headW = headH * 1.0 * (1 - 0.12 * side), bodyW = X(7) * (1 - 0.3 * side);
  const profile = side > 0.9, hcx = P.at('head', 0.5)[0], top = P.end('head')[1], hand = P.end('armR_lo');
  const fx = sx * headW * 0.24, fw = headW * (0.66 - 0.3 * side);
  const showFace = front > -0.3, ey = Math.round(top + headH * 0.55), eh = 1;
  const eyes = !showFace ? [] : (profile ? [hcx + fx + fw * 0.15] : [hcx + fx - fw * 0.28, hcx + fx + fw * 0.2]).map(Math.round);
  const mouth = showFace ? [profile ? eyes[0] : Math.round(hcx + fx - 0.5), ey + 2] : null;
  return { w, h, X, rig, P, sp, sx, front, side, ground, headH, headW, bodyW, profile, hcx, top, hand, fx, fw, showFace, eyes, ey, eh, mouth };
}

export function render(ctx) {
  const { pal } = ctx.dir, P = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), cloth = pal[P.cloth];
  const { X, P: pose, sp, sx, front, side, ground, headH, headW, bodyW, profile, hcx, top, hand, fx, fw, showFace, eyes, ey, eh } = L;
  const neck = pose.start('neck'), hip = pose.start('spine'), T = 2 * Math.PI * (ctx.t ?? 0);
  // legs and feet (under the robe; they show only through a stride)
  const legR = (profile ? 0.5 : 0.3) * bodyW / 2;
  const limb = (a, b, r, mat) => ({ type: 'capsule', a: pose.start(a), b: pose.end(b), r, mat, shade: 'flat', band: 1 });
  s.add({ type: 'group', name: 'legs', underlay: true, children: pose.far(['legL_up', 'legR_up']).flatMap(n => [limb(n, n, legR, pal.leather), limb(n.replace('_up', '_lo'), n.replace('_up', '_lo'), legR, pal.leather)]) });
  // the held item: a staff is a line through the hand, tilted by phi, turning with the arm; a crook head cradles the orb
  const out = X(1.4); // the staff sits out to the side of the hand, so it clears the body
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
    s.add({ type: 'group', name: 'staff', underlay: true, children: [
      { type: 'line', name: 'shaft', x0: butt[0], y0: butt[1], x1: topP[0], y1: topP[1], w: Math.max(1.2, X(1.2)), mat: pal.leather, shade: 'cyl' },
      { type: 'tube', name: 'crook', pts: [at(-X(0.5), 0), at(X(2), X(0.3)), at(X(3.6), X(2)), at(X(3), X(4)), at(X(1), X(4.6)), at(-X(0.6), X(4))], w: Math.max(1.2, X(1.3)), w1: Math.max(1, X(0.9)), mat: pal.metal, shade: 'cyl' },
      { type: 'circle', name: 'orb', cx: at(X(1.6), X(2.2))[0], cy: at(X(1.6), X(2.2))[1], r: Math.max(1.2, X(1.2)), mat: pal.glow, shade: 'flat', band: 0 },
    ] });
  };
  // bent sleeves: shoulder, an elbow pushed out to its side, the hand; the sleeve tapers from the shoulder to the wrist
  const arm = n => {
    const sd = n === 'R' ? 1 : -1, sh0 = pose.start(`arm${n}_up`), el = pose.at(`arm${n}_up`, 1, 0, sd * X(1.4), 0), hd = pose.end(`arm${n}_lo`);
    return { type: 'group', name: 'arm', underlay: true, children: [
      { type: 'tube', name: 'sleeve', pts: [sh0, el, hd], w: Math.max(2.4, X(2.6)), w1: Math.max(1.6, X(1.7)), mat: cloth, shade: 'cyl' },
      { type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: Math.max(0.8, X(1.1)), mat: pal.metal, shade: 'flat', band: 1 },
    ] };
  };
  const arms = pose.far(['armL_up', 'armR_up']).map(n => n[3]);
  if (front < -0.2) item(); // behind the body from the back
  if (profile || front < -0.2) s.add(arm(arms[0]));
  // the robe: one A-line from sloped shoulders to a ragged hem 1.5x the shoulder width; the deeper points flow
  const sh = X(5) * (profile ? 0.8 : 1 - 0.15 * side), sw = sh * 1.5 * (profile ? 0.95 : 1), hemTop = ground - X(3.2);
  const trail = -sx * X(3.2) * side * (profile ? 1 : 0.6);
  const sway = ctx.state === 'walk' ? X(1.2) * Math.sin(T) : ctx.state === 'attack' ? -sx * X(1.6) * Math.sin(Math.PI * Math.min(1, (ctx.t ?? 0) * 1.4)) : X(0.5) * Math.sin(T);
  const back = front < -0.5, tips = profile ? [0.75, 1, 0.55, 0.95] : back ? [0.7, 1.05, 0.8, 1.15, 0.65] : [0.9, 0.5, 1, 0.6, 0.85];
  const n = tips.length, drop = X(3.2) + (back ? X(0.5) : 0);
  const flowAt = f => (trail + sway) * f, cxr = hip[0] + (neck[0] - hip[0]) * 0.2;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), bk = side > 0.3 ? (sx > 0 ? 1 - u : u) * 0.45 * side : 0, f = tips[i] + bk;
    const flare = i === 0 ? -X(1.2) : i === n - 1 ? X(1.2) : 0, x = cxr - sw + 2 * sw * u + flare;
    pts.push([x + flowAt(f), Math.min(ground, hemTop + drop * f)]);
    if (i < n - 1) pts.push([cxr - sw + 2 * sw * (i + 0.5) / (n - 1) + flowAt(0.2), hemTop - X(1.2) * ((i + 1) % 2) - (back ? 0 : X(0.4))]);
  }
  const shY = neck[1] + X(3.5), nW = X(2), r0 = pts[pts.length - 1], l0 = pts[0];
  const midY = (shY + hemTop) / 2, bow = X(0.7);
  let d = `M${neck[0] - nW} ${neck[1]} L${neck[0] + nW} ${neck[1]} Q${neck[0] + sh - X(0.5)} ${neck[1] + X(0.6)} ${neck[0] + sh} ${shY}`;
  d += ` Q${(neck[0] + sh + r0[0]) / 2 + bow + flowAt(0.3)} ${midY} ${r0[0]} ${r0[1]}`;
  for (let i = pts.length - 2; i >= 1; i--) d += ` L${pts[i][0]} ${pts[i][1]}`;
  d += ` L${l0[0]} ${l0[1]} Q${(neck[0] - sh + l0[0]) / 2 - bow + flowAt(0.3)} ${midY} ${neck[0] - sh} ${shY} Q${neck[0] - sh + X(0.5)} ${neck[1] + X(0.6)} ${neck[0] - nW} ${neck[1]} Z`;
  s.add({ type: 'path', name: 'robe', underlay: true, d, mat: cloth, shade: 'normal' });
  s.add({ type: 'rect', name: 'belt', x: hip[0] - bodyW / 2, y: hip[1] - X(2), w: bodyW, h: Math.max(1, X(1)), mat: pal.leather, shade: 'flat', band: 2 });
  // arms in front of the robe (both from the front, the near one in profile), then the staff in the hand
  if (front >= -0.2) item();
  if (profile) s.add(arm(arms[1]));
  else if (front < -0.2) s.add(arm(arms[1]));
  else { s.add(arm(arms[0])); s.add(arm(arms[1])); }
  // the mantle: a ragged capelet over the shoulders — points over each shoulder, a V at the front (a lower V behind)
  const my = neck[1] - X(0.6);
  let md;
  if (profile) {
    const f = sx, bx = -sx;
    md = `M${neck[0] + f * X(2)} ${my} L${neck[0] + f * X(3.2)} ${my + X(4.5)} L${neck[0] + f * X(1)} ${my + X(3.6)} L${neck[0] + bx * X(0.8)} ${my + X(6)}`
      + ` L${neck[0] + bx * X(2.6) + trail * 0.4} ${my + X(4.8)} L${neck[0] + bx * X(4.2) + trail * 0.6} ${my + X(7.5)} L${neck[0] + bx * X(3.2)} ${my + X(1.5)} Z`;
  } else {
    const mw = sh + X(2.6), v = back ? X(8.5) : X(7.5), o = neck[0] + fx * 0.3;
    md = `M${o - X(2.2)} ${my} L${o + X(2.2)} ${my} L${o + mw} ${my + X(4.6)} L${o + mw * 0.72} ${my + X(4)} L${o + mw * 0.55} ${my + X(6.4)}`
      + ` L${o + mw * 0.28} ${my + X(5)} L${o} ${my + v} L${o - mw * 0.28} ${my + X(5.2)} L${o - mw * 0.55} ${my + X(6.8)} L${o - mw * 0.72} ${my + X(4.2)} L${o - mw} ${my + X(4.8)} Z`;
  }
  s.add({ type: 'path', name: 'mantle', underlay: true, d: md, mat: cloth, shade: 'sphere' });
  // the head: a smaller hood, its peak tipped back, over the face
  const hb = top + headH * 0.98, hwid = headW / 2 + X(0.8), pk = [hcx - sx * X(1.6), top - X(3)];
  s.add({ type: 'group', name: 'head', underlay: true, children: [
    { type: 'ellipse', name: 'hair', cx: hcx, cy: top + headH * 0.5, rx: headW / 2, ry: headH * 0.5, mat: pal.hair, shade: 'flat' },
    ...(P.hood ? [{ type: 'path', name: 'hood', d: `M${hcx - hwid} ${hb} Q${hcx - hwid - X(0.4)} ${top + headH * 0.05} ${pk[0]} ${pk[1]} Q${hcx + hwid + X(0.4)} ${top + headH * 0.05} ${hcx + hwid} ${hb} Z`, mat: cloth, shade: 'sphere' }] : []),
    ...(showFace ? [{ type: 'path', name: 'face', d: `M${hcx + fx - fw / 2} ${top + headH * 0.42} Q${hcx + fx} ${top + headH * 0.25} ${hcx + fx + fw / 2} ${top + headH * 0.42} V${top + headH * 0.72} Q${hcx + fx} ${top + headH * 1.0} ${hcx + fx - fw / 2} ${top + headH * 0.72} Z`, mat: pal.skin, shade: 'flat', band: 0 }] : []),
  ] });
  for (const ex of eyes) s.add({ type: 'rect', name: 'eye', x: ex, y: ey, w: 1, h: eh, color: 'glow.1' });
  const pr = ctx.lib.proc(s), fcx = hcx + fx;
  if (showFace) {
    // cheek and jaw: one step darker along the lower face, a dark mouth line
    // cheek and jaw: one step darker along the lower face
    pr.add('decal', { name: 'jaw', part: 'face', mat: 'skin', band: 1, shape: { type: 'ellipse', cx: fcx, cy: top + headH * 0.78, rx: fw * 0.5, ry: headH * 0.1 } });
    // the hood's inner rim: a darker step round the opening
    if (P.hood) pr.add('decal', { name: 'rim', part: 'hood', mat: P.cloth, band: 2, shape: { type: 'ellipse', cx: fcx, cy: top + headH * 0.62, rx: fw / 2 + 1.4, ry: headH * 0.46 } });
  }
  // a clasp at the mantle's V
  const my2 = neck[1] - X(0.6);
  pr.add('decal', { name: 'clasp', part: 'mantle', mat: 'accent', band: 1, shape: { type: 'rect', x: Math.round(neck[0] + fx * 0.3 - 1), y: Math.round(my2 + X(2.2)), w: 2, h: 2 } });
  for (const part of ['hood', 'mantle']) pr.add('rimLight', { part });
  return pr.render();
}

// Named points per frame: the finishing pass paints the face at eye/eye2/mouth (only where the face is visible);
// `hand` is exported in pack.json so effects and held props follow it in game (sprite.anchor('hand')).
export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: [Math.round(L.hcx + L.sx * L.w * 0.08), Math.round(L.top + L.headH * 0.5)] };
  delete a.ground;
  L.eyes.forEach((x, i) => { a[i ? 'eye2' : 'eye'] = [x, L.ey]; });
  if (L.mouth) a.mouth = L.mouth;
  return a;
};
