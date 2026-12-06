// base.v9: the same source as base.v8, recorded under Robert's choice (Robert chose Approve 7, list Eshkal on the wave 7 card (2026-12-01)).
// boss-the-drowned-duke base.v8 (x2) — the one retry after the blind miss on base.v7 (blind 6: "a square block head;
// the grey anchor merges with the grey armour at 1x; the body is mostly neutral grey, so the family colour does not show"):
// - Head: an egg (round cranium, narrower jaw) of drowned pale skin on a visible neck, its far side shaded; wet weed hair
//   drawn as curved strands (a dark wet cranium with strands falling over it from behind, strands down both cheeks in front).
// - Colour: the frock coat now covers the torso, thighs and arms in the cloth (recolour) ramp; metal is kept for the trim
//   (gorget, small pauldrons, buttons, gauntlets, knee cops) and the anchor, so the family colour is the dominant area.
// - Anchor: smaller, hung low at his side, 14 px out from the hand (16 trailing behind him in profile), clear of chest and hips;
//   its stock is dark leather, not the red step. The attack swing is unchanged.
// Rig, frame (64 x 80), ground anchor (32, 78) and the animation contract unchanged.
export const meta = { brief: 'boss-the-drowned-duke', pass: 'x2', recolour: 'cloth', mirror: false, notes: 'drowned duke: egg-headed pale corpse with wet weed hair and an askew gold coronet, a sodden frock coat in the family colour with corroded trim, an anchor hung low at his side' };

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
  const hcx = P.at('head', 0.5)[0] + hx * (profile ? 1.5 : 2), hcy = P.at('head', 0.5)[1] + 0.5; // a little forward, on a visible neck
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
  const o = profile ? -hx : (hand[0] < L.w / 2 ? -1 : 1); // the anchor hand's side of the body (trailing in profile)
  const grip = attack ? hand : [hand[0] + o * (profile ? 16 : 14), hand[1] + 3]; // hung low at his side, clear of the body
  const decals = [];

  // the anchor: local +y runs from the grip toward the crown, rotated about the grip
  const anchor = () => {
    const lean = 4, rot = attack ? -hx * ang : -o * lean; // SVG rotation is clockwise: + turns the crown to screen-left
    const reach = 10.4 * Math.cos(lean * Math.PI / 180); // grip to crown bottom, vertically
    const k = attack ? 0 : Math.max(0, Math.min(8, (grip[1] + reach - (ground - 3)) / Math.cos(lean * Math.PI / 180)));
    const x = grip[0], y = grip[1] - k; // the geometry slides up along the shank: the hand grips nearer the crown
    const fl = [[-5, 3], [-4.6, 6.2], [-2.7, 8.4], [0, 9.2], [2.7, 8.4], [4.6, 6.2], [5, 3]].map(([u, v]) => [x + u, y + v]);
    s.add({ type: 'group', name: 'anchor', underlay: true, rotate: rot, origin: grip, children: [
      { type: 'rect', name: 'shank', x: x - 1, y: y - 8, w: 2.4, h: 17, ...cyl(pal.metal), axis: 'x' },
      { type: 'rect', name: 'stock', x: x - 4.5, y: y - 6.5, w: 9, h: 2, ...flat(pal.leather, 2) },
      { type: 'ring', name: 'ring', cx: x + 0.2, cy: y - 9.8, r: 2.3, w: 1.4, ...flat(pal.metal, 1) },
      { type: 'tube', name: 'flukes', ...flat(pal.metal, 1), w: 2.6, pts: fl },
      { type: 'poly', name: 'palm', ...flat(pal.metal, 2), pts: [[x - 6.4, y + 1.2], [x - 3.8, y + 2], [x - 5.4, y + 4.4]] },
      { type: 'poly', name: 'palm', ...flat(pal.metal, 2), pts: [[x + 6.4, y + 1.2], [x + 3.8, y + 2], [x + 5.4, y + 4.4]] },
      strand('anchorweed', [[x - 1, y - 4.5], [x - 2.5, y - 1.5], [x - 2, y + 1]], 1.2, 0.6, 2),
    ] });
    // the gripping gauntlet over the shank
    s.add({ type: 'ellipse', name: 'gauntlet', underlay: true, cx: grip[0], cy: grip[1] + 0.3, rx: 2.3, ry: 2.1, ...flat(pal.metal, 1) });
  };
  const arm = n => {
    const up0 = P.start(`arm${n}_up`), el = P.end(`arm${n}_up`), wr = n === 'R' ? grip : P.end(`arm${n}_lo`);
    s.add({ type: 'group', name: `arm${n}`, underlay: true, children: [
      { type: 'capsule', name: 'upperarm', a: up0, b: el, r: 2.2, r1: 1.8, ...cyl(cloth) },
      { type: 'capsule', name: 'forearm', a: el, b: wr, r: 1.9, r1: 1.6, ...cyl(cloth) },
      { type: 'capsule', name: 'cuff', r1: 1.7, a: [el[0] + (wr[0] - el[0]) * 0.62, el[1] + (wr[1] - el[1]) * 0.62], b: [el[0] + (wr[0] - el[0]) * 0.82, el[1] + (wr[1] - el[1]) * 0.82], r: 1.9, ...flat(cloth, 2) },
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
      { type: 'capsule', name: 'thigh', a, b: k, r: 2.6, r1: 2.1, ...cyl(cloth) },
      { type: 'capsule', name: 'shin', a: k, b: [ft[0], ft[1] - 2], r: 1.9, r1: 1.7, ...flat(pal.leather, 2) },
      { type: 'ellipse', name: 'kneecop', cx: k[0] + hx * 0.4, cy: k[1], rx: 1.8, ry: 1.6, ...flat(pal.metal, 1) },
      { type: 'path', name: 'boot', ...flat(pal.leather, 2), d: `M${ft[0] - 2} ${ft[1] - 4} H${ft[0] + 2} L${ft[0] + 2 + (hx > 0 ? 2.5 : 0.5)} ${ft[1] + 0.5} H${ft[0] - 2 - (hx < 0 ? 2.5 : 0.5)} Z` },
    ] });
  }
  // the frock coat's body: broad at the shoulders, narrow at the waist (narrower in profile), in the family colour
  const q = profile ? 0.62 : 1, T = (dx, y) => [neck[0] + hx * dx * q, y], waist = hip[1] - 1, sh = neck[1] + 1.5;
  const torso = smooth([T(-4, neck[1] - 2.5), T(4, neck[1] - 1), T(9.5, sh + 1), T(9, sh + 4.5), T(6.5, waist - 3), T(5, waist + 1), T(-5, waist + 1), T(-6.5, waist - 3), T(-9, sh + 4.5), T(-9.5, sh + 1)]);
  s.add({ type: 'path', name: 'torso', underlay: true, d: torso, mat: cloth, shade: 'normal', round: 3 });
  // the coat's skirt front below the fauld
  s.add({ type: 'path', name: 'coatfront', underlay: true, ...flat(cloth, 1),
    d: `M${hip[0] - 6.5} ${waist} H${hip[0] + 6.5} L${hip[0] + 7} ${waist + 4} L${hip[0] + 5} ${waist + 6.5} L${hip[0] + 3.5} ${waist + 4.5} L${hip[0] + 1} ${waist + 5.5} L${hip[0] - 1.5} ${waist + 4} L${hip[0] - 4} ${waist + 6.5} L${hip[0] - 7} ${waist + 3.5} Z` });
  s.add({ type: 'rect', name: 'belt', x: hip[0] - 6, y: waist - 1.5, w: 12, h: 2, ...flat(pal.leather, 2) });
  s.add({ type: 'rect', name: 'buckle', x: Math.round(hip[0] + hx * (profile ? 2 : 0.5)) - 1, y: waist - 1.5, w: 2, h: 2, ...flat(pal.gold, 1) });
  if (!back) {
    // the coat's front opening, a dark seam with tarnished buttons beside it, and a gorget at the neck
    const rx = Math.round(neck[0] + hx * (profile ? 3 : 1)), hgt = Math.max(2, waist - sh - 3);
    s.add({ type: 'rect', name: 'opening', x: rx, y: sh + 1, w: 1, h: hgt, color: 'cloth.2' });
    for (let b = 0; b < 3; b++) s.add({ type: 'rect', name: 'button', x: rx + hx, y: sh + 2 + b * 3, w: 1, h: 1, color: 'metal.0' });
  }
  s.add({ type: 'ellipse', name: 'gorget', cx: neck[0], cy: neck[1] + 0.5, rx: profile ? 3 : 4, ry: 1.8, ...flat(pal.metal, 2) });
  // sea stains on the sodden coat: weed-green blooms and a rust streak from the trim, kept as decals
  { const c = (dx, dy) => [neck[0] + hx * dx * q, sh + dy];
    const [ax, ay] = profile ? c(-3.5, 6) : c(-2.5, 6.5), [bx, by] = profile ? c(-3, 10) : c(3, 9.5), [rx, ry] = c(-2, 5);
    if (!profile) decals.push({ name: 'verdigris', part: 'torso', mat: 'grass', band: 1, shape: [
      { type: 'ellipse', cx: ax, cy: ay, rx: 1.3, ry: 1 }, { type: 'ellipse', cx: bx, cy: by, rx: 1.2, ry: 0.9 }] });
    if (!profile) decals.push({ name: 'rust', part: 'torso', mat: 'leather', band: 1, shape: { type: 'rect', x: Math.round(rx), y: Math.round(ry), w: 1, h: 5 } }); // in profile the arm covers it
  }
  // pauldrons with kelp hanging from them (the far one only from the front)
  for (const k of [-1, 1]) {
    if (profile && k === 1) continue;
    const ex = neck[0] + k * (profile ? -hx * 2 : 8.4), ey = sh + 0.4;
    s.add({ type: 'ellipse', name: 'pauldron', underlay: true, cx: ex, cy: ey, rx: 3.4, ry: 2.2, mat: pal.metal, shade: 'normal', round: 2 });
    for (const d of [-2.2, 0.2, 2.4]) s.add(strand('kelp', [[ex + d, ey + 1.5], [ex + d + 0.8, ey + 4.5 + Math.abs(d) * 0.4], [ex + d - 0.4, ey + 7.5 - Math.abs(d) * 0.6]], 1.4, 0.6, d > 0 ? 1 : 2));
  }
  // a thin neck under the jaw, in the shade of the head
  s.add({ type: 'capsule', name: 'neck', underlay: true, a: [neck[0], neck[1] + 1], b: [hcx - hx * 0.3, hcy + 3], r: 1.6, ...flat(pal.stone, 0) });
  // wet weed hair: curved strands with thin tips (band 2 dark and wet, band 1 where the light catches)
  const wet = (pts, wd = 1.6, band = 2) => strand('hair', pts.map(([u, v]) => [hcx + u, hcy + v]), wd, 0.6, band);
  // the head: an egg, a round cranium narrowing to the jaw (in profile the jaw leans toward the heading)
  const egg = profile
    ? [[-hx * 4.4, -2.4], [-hx * 3.6, -6], [hx * 0.4, -7.6], [hx * 4, -5.4], [hx * 4.6, -1.4], [hx * 4, 2.4], [hx * 2.4, 5.2], [-hx * 0.2, 5.6], [-hx * 2, 3.2], [-hx * 3.4, 0.8]]
    : [[-4.8, -3], [-4, -6.4], [0, -7.8], [4, -6.4], [4.8, -3], [3.6, 1.2], [1.8, 4.6], [0, 5.8], [-1.8, 4.6], [-3.6, 1.2]];
  const eggD = smooth(egg.map(([u, v]) => [hcx + u, hcy + v]));
  if (!back) {
    // drowned pale skin, its shaded side (away from the upper-left light) in grey
    s.add({ type: 'path', name: 'head', underlay: true, ...flat(pal.skin, 0), d: eggD });
    s.add({ type: 'path', name: 'faceshade', ...flat(pal.stone, 0), d: smooth((profile
      ? [[-hx * 3.2, 0.5], [-hx * 0.5, 3], [hx * 2, 5.2], [-hx * 0.6, 5.4], [-hx * 2.6, 3.2]]
      : [[2.6, -3.5], [4, -1.5], [3.6, 1.8], [2, 4.6], [0.6, 5.4], [1.8, 1.5]]).map(([u, v]) => [hcx + u, hcy + v])) });
    // strands from a parting on the crown, over the temples and down past the cheeks
    if (profile) {
      const k = -hx;
      s.add(wet([[hx * 1.6, -6.6], [k * 1.4, -6.4], [k * 3.4, -4], [k * 3.6, 0], [k * 2.6, 3.6]], 2.2));
      s.add(wet([[hx * 2.4, -5.8], [k * 0.2, -5], [k * 1.6, -2.6], [k * 1.4, 0.4]], 1.2, 1));
    } else {
      for (const k of [-1, 1]) {
        s.add(wet([[k * 0.4, -6.6], [k * 2.6, -5.4], [k * 3.6, -2.6], [k * 3.4, 0.6], [k * 3.8, 2.6]], 1.6));
        s.add(wet([[k * 0.6, -6.2], [k * 1.8, -4.8], [k * 2.4, -3.4]], 1.1, 1));
      }
    }
  } else {
    // from behind: the wet cranium, strands falling over it from the crown and past the nape
    s.add({ type: 'path', name: 'head', underlay: true, ...flat(pal.grass, 2), d: eggD });
    // strands follow the dome and gather toward the nape, so the round cranium and the narrow nape read
    for (const [u, band] of [[-2.6, 1], [-0.2, 0], [2.4, 1]]) {
      s.add(wet([[u * 0.3, -6.4], [u * 1.15, -3.6], [u * 1.05, 0], [u * 0.6, 3.6]], 1.2, band));
    }
  }
  if (L.showFace) {
    // hollow sockets, a nose shadow, a thin dark mouth
    const drawn = profile ? L.eyes.slice(0, 1) : L.eyes;
    for (const ex of drawn) s.add({ type: 'rect', name: 'socket', x: ex - (profile ? 0 : 0.5) - 0.5, y: L.ey - 0.5, w: profile ? 1 : 2, h: 2, color: 'cloth.2' });
    if (!profile) s.add({ type: 'rect', name: 'nose', x: Math.round(hcx + hx * 1.2), y: L.ey + 2, w: 1, h: 1, color: 'stone.0' });
    if (L.mouth) s.add({ type: 'rect', name: 'mouth', x: L.mouth[0] - (profile ? 1 : 1), y: L.mouth[1], w: 2, h: 1, color: 'cloth.2' });
  }
  // the gold coronet slipped askew on the skull (the bright accent)
  { const tilt = -hx * 12, cy0 = hcy - 7;
    s.add({ type: 'group', name: 'coronet', rotate: tilt, origin: [hcx, cy0], underlay: true, children: [
      { type: 'rect', name: 'circlet', x: hcx - 3, y: cy0, w: 6, h: 1.4, ...flat(pal.gold, 1) },
      ...[-2.2, 0, 2.2].map((dx, i) => ({ type: 'poly', name: 'point', ...flat(pal.gold, 0), pts: [[hcx + dx - 1.1, cy0 + 0.2], [hcx + dx, cy0 - (i === 1 ? 3.2 : 2.4)], [hcx + dx + 1.1, cy0 + 0.2]] })),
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
