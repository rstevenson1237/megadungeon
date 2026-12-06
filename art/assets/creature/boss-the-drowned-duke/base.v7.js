// boss-the-drowned-duke base.v7 (x1) — the decorated pass on the shape Robert approved (base.v6, 2026-12-01), with the
// reviewer's outline notes fixed (own 7, blind 6.5: "a pale crowned man, not a drowned death knight; the anchor shaft
// merges with the robe and legs; S and E idles near twins"):
// - Head: a gaunt drowned skull (bone stone, hollow sockets, a nasal hollow, a toothed jaw, its far side shadowed) in place
//   of the blank pale egg; lank weed hair kept, the gold coronet kept askew as the one bright accent.
// - Torso: tapered corroded plate (metal cuirass, broad at the pauldrons, narrow at the fauld) over the rotting frock
//   coat (cloth stays the body ramp: sleeves, skirt, tails); kelp hangs from the pauldrons; gauntlets, not bare hands.
// - Anchor: held out clear of the body, nearly upright, 10 px out from the hand (12 ahead in profile) with its crown well
//   off the floor (gripped higher on a shorter shank, smaller flukes), so the shaft line shows; the attack swing is unchanged.
// - E is a true profile (rig facing 'e', narrow torso, one socket, jaw forward), so S and E no longer twin.
// Decoration: cyl limbs and shank, a normal-shaded cuirass and pauldrons, a two-tone bone skull, metal noise, verdigris
// and rust decals on the plate, a leather-banded stock, a ground shadow. Rig, frame (64 x 80), ground anchor (32, 78) and the animation contract unchanged.
export const meta = { brief: 'boss-the-drowned-duke', pass: 'x1', recolour: 'cloth', mirror: false, notes: 'drowned death knight: weed-haired skull with askew gold coronet, corroded tapered plate over a rotting frock coat, kelp, anchor held clear' };

export const params = {
  cloth: { type: 'swap', options: ['cloth', 'leather', 'accent'], default: 'cloth' },
};

const FACE = { s: 'sw', e: 'e', w: 'nw', n: 'ne' }; // s heads screen down-left; e is a true profile
const SWING = { idle: [14, 16], walk: [20, 14, 8, 14], attack: [-155, 165, 25, 10] }; // anchor angle from hanging, + = ahead

function smooth(pts) {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
  let d = `M${m(pts[n - 1], pts[0]).join(' ')}`;
  for (let i = 0; i < n; i++) d += ` Q${pts[i].join(' ')} ${m(pts[i], pts[(i + 1) % n]).join(' ')}`;
  return d + ' Z';
}

function layout(ctx) {
  const [w, h] = ctx.size, ground = h - 2, f = ctx.frame ?? 0;
  const rig = ctx.lib.rigs.body('biped', ctx, { facing: FACE[ctx.facing] ?? ctx.facing, ground, height: 45,
    proportions: { hip: 0.02, spine: 0.27, neck: 0.06, head: 0.22, leg_up: 0.2, leg_lo: 0.19, legSep: 0.14 } });
  const P = rig.pose(ctx.state, ctx.t), { sx, front } = rig, back = front < 0, hx = sx < 0 ? -1 : 1; // hx: heading on screen
  const profile = ctx.facing === 'e';
  const neck = P.start('neck'), hip = P.start('spine'), headH = rig.lengths.head;
  const hcx = P.at('head', 0.5)[0] + hx * (profile ? 1.5 : 2.5), hcy = P.at('head', 0.5)[1] + 1.5; // sunk forward and down
  const hand = P.end('armR_lo'), sw = (SWING[ctx.state] ?? SWING.idle), ang = sw[f % sw.length];
  const showFace = !back;
  const eyes = showFace ? (profile ? [hcx + hx * 2.2, hcx + hx * 0.4] : [hcx + hx * 1.2 - 2, hcx + hx * 1.2 + 2]).map(Math.round) : [];
  const ey = Math.round(hcy - 0.5);
  const mouth = showFace ? [Math.round(hcx + hx * (profile ? 2.6 : 1.2)), Math.round(hcy + headH * 0.32)] : null;
  return { w, h, ground, rig, P, sx, front, back, hx, profile, neck, hip, headH, hcx, hcy, hand, ang, showFace, eyes, ey, mouth };
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), cloth = pal[ctx.params.cloth];
  const { P, back, hx, profile, neck, hip, headH, hcx, hcy, hand, ang, ground } = L;
  const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const cyl = mat => ({ mat, shade: 'cyl' });
  const strand = (name, pts, wd = 1.4, w1 = 0.8, band = 1) => ({ type: 'tube', name, ...flat(pal.grass, band), pts, w: wd, w1 });
  const farArm = P.far(['armL_up', 'armR_up']).map(n => n[3]), rightFar = farArm[0] === 'R';
  const attack = ctx.state === 'attack';
  const o = profile ? hx : (hand[0] < L.w / 2 ? -1 : 1); // the anchor hand's side of the body (ahead of it in profile)
  const grip = attack ? hand : [hand[0] + o * (profile ? 12 : 10), hand[1] - 1]; // held out clear of the body when carried
  const decals = [];

  // the anchor: local +y runs from the grip toward the crown, rotated about the grip
  const anchor = () => {
    const lean = 4, rot = attack ? -hx * ang : -o * lean; // SVG rotation is clockwise: + turns the crown to screen-left
    const reach = 12.6 * Math.cos(lean * Math.PI / 180); // grip to crown bottom, vertically
    const k = attack ? 0 : Math.max(0, Math.min(8, (grip[1] + reach - (ground - 3)) / Math.cos(lean * Math.PI / 180)));
    const x = grip[0], y = grip[1] - k; // the geometry slides up along the shank: the hand grips nearer the crown
    const fl = [[-6.5, 3.5], [-6, 7.5], [-3.5, 10.2], [0, 11.2], [3.5, 10.2], [6, 7.5], [6.5, 3.5]].map(([u, v]) => [x + u, y + v]);
    s.add({ type: 'group', name: 'anchor', underlay: true, rotate: rot, origin: grip, children: [
      { type: 'rect', name: 'shank', x: x - 1.5, y: y - 10, w: 3, h: 21, ...cyl(pal.metal), axis: 'x' },
      { type: 'rect', name: 'stock', x: x - 5.5, y: y - 8.5, w: 11, h: 2.4, ...flat(pal.leather, 1) },
      { type: 'ring', name: 'ring', cx: x, cy: y - 12.2, r: 2.8, w: 1.6, ...flat(pal.metal, 1) },
      { type: 'tube', name: 'flukes', ...flat(pal.metal, 1), w: 3.2, pts: fl },
      { type: 'poly', name: 'palm', ...flat(pal.metal, 2), pts: [[x - 8.2, y + 1.5], [x - 4.8, y + 2.5], [x - 7, y + 5.5]] },
      { type: 'poly', name: 'palm', ...flat(pal.metal, 2), pts: [[x + 8.2, y + 1.5], [x + 4.8, y + 2.5], [x + 7, y + 5.5]] },
      strand('anchorweed', [[x - 1.5, y - 6], [x - 3, y - 2.5], [x - 2.5, y + 1]], 1.3, 0.6),
    ] });
    // the gripping gauntlet over the shank
    s.add({ type: 'ellipse', name: 'gauntlet', underlay: true, cx: grip[0], cy: grip[1] + 0.3, rx: 2.3, ry: 2.1, ...flat(pal.metal, 1) });
  };
  const arm = n => {
    const up0 = P.start(`arm${n}_up`), el = P.end(`arm${n}_up`), wr = n === 'R' ? grip : P.end(`arm${n}_lo`);
    s.add({ type: 'group', name: `arm${n}`, underlay: true, children: [
      { type: 'capsule', name: 'upperarm', a: up0, b: el, r: 2.2, r1: 1.8, ...cyl(cloth) },
      { type: 'capsule', name: 'forearm', a: el, b: wr, r: 1.9, r1: 1.6, ...cyl(cloth) },
      { type: 'capsule', name: 'vambrace', a: [el[0] + (wr[0] - el[0]) * 0.35, el[1] + (wr[1] - el[1]) * 0.35], b: [el[0] + (wr[0] - el[0]) * 0.8, el[1] + (wr[1] - el[1]) * 0.8], r: 1.9, ...flat(pal.metal, 1) },
      { type: 'circle', name: 'elbow', cx: el[0], cy: el[1], r: 2, ...flat(pal.metal, 2) },
      { type: 'ellipse', name: 'gauntlet', cx: wr[0], cy: wr[1] + 0.5, rx: 2.3, ry: 2.1, ...flat(pal.metal, 1) },
    ] });
    const m = [(el[0] + wr[0]) / 2, (el[1] + wr[1]) / 2 + 1];
    s.add(strand('weed', [m, [m[0] - hx * 0.5, m[1] + 4], [m[0] + hx * 0.4, m[1] + 7]], 1.3, 0.6, 2));
  };

  const anchorBehind = rightFar || !attack;
  if (anchorBehind) anchor();
  arm(farArm[0]);

  // coat tails behind the legs: torn, hanging to the knees, flaring away from the heading
  { const tb = -hx * 1.5, y0 = hip[1] - 2, hy = hip[1] + 6;
    s.add({ type: 'path', name: 'coattails', underlay: true, ...flat(cloth, 2),
      d: `M${hip[0] - 6} ${y0} H${hip[0] + 6} L${hip[0] + 7 + tb * 3} ${hy - 2} L${hip[0] + 5 + tb * 3} ${hy + 3} L${hip[0] + 3 + tb * 3} ${hy} L${hip[0] + 1 + tb * 3} ${hy + 5} L${hip[0] - 1 + tb * 3} ${hy + 1} L${hip[0] - 4 + tb * 3} ${hy + 4} L${hip[0] - 6 + tb * 3} ${hy - 1} L${hip[0] - 8 + tb * 3} ${hy + 2} Z` });
  }
  // legs, far side first: rotted breeches, a corroded knee cop, an iron boot
  for (const n of P.far(['legL_up', 'legR_up'])) {
    const lo = n.replace('_up', '_lo'), a = P.start(n), k = P.end(n), ft = P.end(lo);
    s.add({ type: 'group', name: 'leg', underlay: true, children: [
      { type: 'capsule', name: 'thigh', a, b: k, r: 2.6, r1: 2.1, ...cyl(pal.leather) },
      { type: 'capsule', name: 'shin', a: k, b: [ft[0], ft[1] - 2], r: 1.9, r1: 1.6, ...flat(pal.metal, 2) },
      { type: 'ellipse', name: 'kneecop', cx: k[0] + hx * 0.4, cy: k[1], rx: 2.3, ry: 2, ...flat(pal.metal, 1) },
      { type: 'path', name: 'boot', ...flat(pal.metal, 2), d: `M${ft[0] - 2} ${ft[1] - 4} H${ft[0] + 2} L${ft[0] + 2 + (hx > 0 ? 2.5 : 0.5)} ${ft[1] + 0.5} H${ft[0] - 2 - (hx < 0 ? 2.5 : 0.5)} Z` },
    ] });
  }
  // the cuirass: tapered corroded plate, broad at the shoulders, narrow at the fauld (narrower in profile)
  const q = profile ? 0.62 : 1, T = (dx, y) => [neck[0] + hx * dx * q, y], waist = hip[1] - 1, sh = neck[1] + 1.5;
  const torso = smooth([T(-4, neck[1] - 2.5), T(4, neck[1] - 1), T(9.5, sh + 1), T(9, sh + 4.5), T(6.5, waist - 3), T(5, waist + 1), T(-5, waist + 1), T(-6.5, waist - 3), T(-9, sh + 4.5), T(-9.5, sh + 1)]);
  s.add({ type: 'path', name: 'torso', underlay: true, d: torso, mat: pal.metal, shade: 'normal', round: 3 });
  // the coat's skirt front below the fauld
  s.add({ type: 'path', name: 'coatfront', underlay: true, ...flat(cloth, 1),
    d: `M${hip[0] - 6.5} ${waist} H${hip[0] + 6.5} L${hip[0] + 7} ${waist + 4} L${hip[0] + 5} ${waist + 6.5} L${hip[0] + 3.5} ${waist + 4.5} L${hip[0] + 1} ${waist + 5.5} L${hip[0] - 1.5} ${waist + 4} L${hip[0] - 4} ${waist + 6.5} L${hip[0] - 7} ${waist + 3.5} Z` });
  s.add({ type: 'rect', name: 'fauld', x: hip[0] - 6.5, y: waist - 1.5, w: 13, h: 2.4, ...flat(pal.metal, 2) });
  if (!back) {
    // the breastplate's ridge, lit on the light side, and a gorget at the neck
    const rx = neck[0] + hx * (profile ? 3 : 1);
    s.add({ type: 'rect', name: 'ridge', x: Math.round(rx), y: sh + 2, w: 1, h: Math.max(2, waist - sh - 5), color: 'metal.0' });
  }
  s.add({ type: 'ellipse', name: 'gorget', cx: neck[0], cy: neck[1] + 0.5, rx: profile ? 3 : 4, ry: 1.8, ...flat(pal.metal, 2) });
  // corrosion on the plate: verdigris blooms and a rust streak, kept as decals
  { const c = (dx, dy) => [neck[0] + hx * dx * q, sh + dy];
    const [ax, ay] = profile ? c(-6, 4) : c(-3.5, 4), [bx, by] = profile ? c(-5, 8) : c(2.5, 8.5), [rx, ry] = c(-2, 5);
    decals.push({ name: 'verdigris', part: 'torso', mat: 'grass', band: 1, shape: [
      { type: 'ellipse', cx: ax, cy: ay, rx: 1.6, ry: 1.2 }, { type: 'ellipse', cx: bx, cy: by, rx: 1.4, ry: 1 }] });
    if (!profile) decals.push({ name: 'rust', part: 'torso', mat: 'leather', band: 1, shape: { type: 'rect', x: Math.round(rx), y: Math.round(ry), w: 1, h: 5 } }); // in profile the arm covers it
  }
  // pauldrons with kelp hanging from them (the far one only from the front)
  for (const k of [-1, 1]) {
    if (profile && k === 1) continue;
    const ex = neck[0] + k * (profile ? -hx * 2 : 8.6), ey = sh + 0.6;
    s.add({ type: 'ellipse', name: 'pauldron', underlay: true, cx: ex, cy: ey, rx: 4.2, ry: 2.6, mat: pal.metal, shade: 'normal', round: 2 });
    for (const d of [-2.2, 0.2, 2.4]) s.add(strand('kelp', [[ex + d, ey + 1.5], [ex + d + 0.8, ey + 4.5 + Math.abs(d) * 0.4], [ex + d - 0.4, ey + 7.5 - Math.abs(d) * 0.6]], 1.4, 0.6, d > 0 ? 1 : 2));
  }
  // a gaunt neck of bone under the sunken skull
  s.add({ type: 'capsule', name: 'neck', underlay: true, a: [neck[0], neck[1] + 1], b: [hcx - hx * 0.5, hcy + 2], r: 1.7, ...flat(pal.stone, 1) });
  // lank weed hair behind the skull from the front, over it from behind
  const hair = k => strand('hair', [[hcx + k * 4.2, hcy - 2.5], [hcx + k * 5.8, hcy + 2.5], [hcx + k * 5.4, hcy + 8]], 2, 0.8, 1);
  if (!back) { if (profile) s.add(hair(-hx)); else { s.add(hair(-1)); s.add(hair(1)); } }
  // the skull: a high cranium narrowing to a gaunt jaw (in profile the jaw juts toward the heading)
  const sk = profile
    ? [[hcx - 4.2, hcy - 4], [hcx, hcy - 6.8], [hcx + 3.6, hcy - 4.5], [hcx + hx * 4.5, hcy + 0.5], [hcx + hx * 3.8, hcy + 4.8], [hcx + hx * 1, hcy + 5.8], [hcx - hx * 2.5, hcy + 3.5], [hcx - hx * 4.6, hcy]]
    : [[hcx - 3.8, hcy - 4.5], [hcx, hcy - 7], [hcx + 3.8, hcy - 4.5], [hcx + 4.5, hcy + 0.5], [hcx + 2.5, hcy + 4], [hcx + 1.5, hcy + 6], [hcx - 1.5, hcy + 6], [hcx - 2.5, hcy + 4], [hcx - 4.5, hcy + 0.5]];
  s.add({ type: 'path', name: 'head', underlay: true, ...flat(pal.stone, 0), d: smooth(sk) });
  // the shadowed side of the skull, away from the light (upper left)
  s.add({ type: 'path', name: 'skullshade', ...flat(pal.stone, 1), d: smooth(profile
    ? [[hcx - hx * 1, hcy + 3], [hcx + hx * 3.6, hcy + 4.6], [hcx + hx * 1, hcy + 5.6], [hcx - hx * 2.4, hcy + 3.4]]
    : [[hcx + 3.4, hcy - 3], [hcx + 4.6, hcy + 0.5], [hcx + 2.8, hcy + 4], [hcx + 1.4, hcy + 5.6], [hcx + 2.2, hcy + 1]]) });
  if (L.showFace) {
    // hollow sockets, a nasal hollow, a lipless toothed mouth
    const drawn = profile ? L.eyes.slice(0, 1) : L.eyes;
    for (const ex of drawn) {
      s.add({ type: 'rect', name: 'socket', x: ex - (profile ? 0 : 0.5) - 0.5, y: L.ey - 0.5, w: 2, h: 2, color: 'stone.2' });
    }
    if (!profile) s.add({ type: 'rect', name: 'nose', x: Math.round(hcx + hx * 1.2), y: L.ey + 2, w: 1, h: 1, color: 'stone.2' });
    if (L.mouth) {
      s.add({ type: 'rect', name: 'mouth', x: L.mouth[0] - (profile ? 1 : 1.5), y: L.mouth[1], w: profile ? 2 : 3, h: 1, color: 'stone.2' });
      s.add({ type: 'rect', name: 'tooth', x: L.mouth[0] - (profile ? 0 : 0.5), y: L.mouth[1], w: 1, h: 1, color: 'stone.0' });
    }
  }
  if (back) {
    s.add({ type: 'path', name: 'weedhair', underlay: true, ...flat(pal.grass, 1),
      d: `M${hcx - 4.6} ${hcy - 3} Q${hcx} ${hcy - 7} ${hcx + 4.6} ${hcy - 3} L${hcx + 5} ${hcy + 6} L${hcx + 3} ${hcy + 3.5} L${hcx + 1.5} ${hcy + 7.5} L${hcx - 0.5} ${hcy + 4} L${hcx - 2.5} ${hcy + 8} L${hcx - 3.5} ${hcy + 4} L${hcx - 5} ${hcy + 6.5} Z` });
  }
  // the gold coronet slipped askew on the skull (the bright accent)
  { const tilt = -hx * 14, cy0 = hcy - 5.6;
    s.add({ type: 'group', name: 'coronet', rotate: tilt, origin: [hcx, cy0], underlay: true, children: [
      { type: 'rect', name: 'circlet', x: hcx - 4.2, y: cy0, w: 8.4, h: 1.8, ...flat(pal.gold, 1) },
      ...[-3.2, 0, 3.2].map((dx, i) => ({ type: 'poly', name: 'point', ...flat(pal.gold, 0), pts: [[hcx + dx - 1.4, cy0 + 0.2], [hcx + dx, cy0 - (i === 1 ? 4 : 3)], [hcx + dx + 1.4, cy0 + 0.2]] })),
    ] });
  }
  if (farArm[1]) arm(farArm[1]);
  if (!anchorBehind) anchor();
  let p = ctx.lib.proc(s).add('materialNoise', { part: 'torso', amount: 0.12 });
  for (const d of decals) p = p.add('decal', d);
  return p.add('groundShadow', {}).render();
}

// the head, the hand gripping the anchor, the face where it shows
export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: [Math.round(L.hcx), Math.round(L.hcy)] };
  delete a.ground;
  L.eyes.forEach((x, i) => { a[i ? 'eye2' : 'eye'] = [x, L.ey]; });
  if (L.mouth) a.mouth = L.mouth;
  return a;
};
