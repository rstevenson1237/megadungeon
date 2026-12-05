// boss-the-drowned-duke base.v6 (u1) — SHAPE DRAFT from base.v5 (the version the owner saw), one change: the shape, after
// Robert's note (2026-11-30, art redo wave 7): "Doesn't read as drowned; one grey pillar for legs, boxy torso."
// - Two legs with a gap: leather breeches, a corroded knee cop on each knee and an iron boot, on a longer leg rig (the
//   legs were 7 px stubs merged into one grey pillar). The rig ground moves from row 76 to 78 so the feet sit on the pivot row (79 with the line): the ground anchor drops 2 px, (32, 76) to (32, 78).
// - No box: a hunched, bloated drowned body (sloped shoulders, a swollen paunch bulging toward the heading, a waist),
//   a rotting frock coat whose torn tails hang behind the legs, sagging epaulettes with weed fringes, long arms with
//   elbows and swollen hands, weed trailing from the forearms.
// - Drowned head: bare, bloated and pale (no helm), sunk forward on a thick neck, lank weed hair hanging past the jaw,
//   a slack mouth; a gold ducal coronet slipped askew on the scalp is the bright accent.
// - Signature: a huge anchor gripped by its shank, flukes dragging on the ground; the attack swings it overhead
//   (raised behind, over the top, slammed down ahead, recovery).
// - Every facing a 3/4 turn (s and e toward the viewer, w and n away), each drawn (meta.mirror = false), so all four differ.
// Flat materials, no proc layers but the ground shadow, no decals: the decoration of v5 waits for the shape's approval.
export const meta = { brief: 'boss-the-drowned-duke', pass: 'u1', recolour: 'cloth', mirror: false, notes: 'shape draft: hunched bloated drowned duke, rotting frock coat, two legs, askew gold coronet, huge dragged anchor' };

export const params = {
  cloth: { type: 'swap', options: ['cloth', 'leather', 'accent'], default: 'cloth' },
};

const FACE = { s: 'sw', e: 'se', w: 'nw', n: 'ne' }; // map facings as 3/4 turns of the rig (s heads screen down-left)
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
  const neck = P.start('neck'), hip = P.start('spine'), headH = rig.lengths.head;
  const hcx = P.at('head', 0.5)[0] + hx * 2.5, hcy = P.at('head', 0.5)[1] + 1.5; // the head sunk forward and down
  const hand = P.end('armR_lo'), sw = (SWING[ctx.state] ?? SWING.idle), ang = sw[f % sw.length];
  const showFace = !back, eyes = showFace ? [hcx + hx * 1.2 - 2, hcx + hx * 1.2 + 2].map(Math.round) : [], ey = Math.round(hcy - 0.5);
  const mouth = showFace ? [Math.round(hcx + hx * 1.2), Math.round(hcy + headH * 0.3)] : null;
  return { w, h, ground, rig, P, sx, front, back, hx, neck, hip, headH, hcx, hcy, hand, ang, showFace, eyes, ey, mouth };
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), cloth = pal[ctx.params.cloth];
  const { P, back, hx, neck, hip, headH, hcx, hcy, hand, ang, ground } = L;
  const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const strand = (name, pts, wd = 1.4, w1 = 0.8) => ({ type: 'tube', name, ...flat(pal.grass, 1), pts, w: wd, w1 });
  const farArm = P.far(['armL_up', 'armR_up']).map(n => n[3]), rightFar = farArm[0] === 'R';

  // the anchor: gripped on its shank, local +y runs from the grip toward the flukes, rotated about the hand
  const anchor = () => {
    // gripped mid-shank: ring 13 px above the hand, crown 13 px below. Idle and walk: it leans out from the body with its
    // crown on the ground (dragged); attack: swung about the grip (raised behind, over the top, slammed down ahead)
    const o = hand[0] < L.w / 2 ? -1 : 1, lean = Math.max(18, Math.acos(Math.max(0, Math.min(1, (ground - hand[1]) / 14))) * 180 / Math.PI);
    const rot = ctx.state === 'attack' ? -hx * ang : -o * lean; // SVG rotation is clockwise: + turns the crown to screen-left
    const x = hand[0] + (ctx.state === 'attack' ? 0 : o * 3.5), y = hand[1];
    const fl = [[-8, 4], [-7.5, 8.5], [-4.5, 12], [0, 13.5], [4.5, 12], [7.5, 8.5], [8, 4]].map(([u, v]) => [x + u, y + v]);
    s.add({ type: 'group', name: 'anchor', underlay: true, rotate: rot, origin: hand, ...flat(pal.metal, 1), children: [
      { type: 'rect', name: 'shank', x: x - 1.5, y: y - 11, w: 3, h: 24, ...flat(pal.metal, 1) },
      { type: 'rect', name: 'stock', x: x - 7, y: y - 9, w: 14, h: 2.6, ...flat(pal.metal, 2) },
      { type: 'ring', name: 'ring', cx: x, cy: y - 13.5, r: 3.2, w: 1.8, ...flat(pal.metal, 1) },
      { type: 'tube', name: 'flukes', ...flat(pal.metal, 1), w: 3.2, pts: fl },
      { type: 'poly', name: 'palm', ...flat(pal.metal, 1), pts: [[x - 10, y + 2], [x - 6, y + 3], [x - 8.5, y + 6.5]] },
      { type: 'poly', name: 'palm', ...flat(pal.metal, 1), pts: [[x + 10, y + 2], [x + 6, y + 3], [x + 8.5, y + 6.5]] },
      strand('anchorweed', [[x - 5.5, y - 7], [x - 6, y - 3.5], [x - 5, y - 0.5]], 1.3, 0.6),
      strand('anchorweed', [[x + 5, y - 7], [x + 5.5, y - 3], [x + 4.5, y + 0.5]], 1.3, 0.6),
    ] });
  };
  const arm = n => {
    const up0 = P.start(`arm${n}_up`), el = P.end(`arm${n}_up`), wr = P.end(`arm${n}_lo`);
    s.add({ type: 'group', name: `arm${n}`, underlay: true, children: [
      { type: 'capsule', name: 'upperarm', a: up0, b: el, r: 2.2, r1: 1.8, ...flat(cloth, 1) },
      { type: 'capsule', name: 'forearm', a: el, b: wr, r: 1.9, r1: 1.6, ...flat(cloth, 1) },
      { type: 'circle', name: 'elbow', cx: el[0], cy: el[1], r: 2.1, ...flat(cloth, 2) },
      { type: 'ellipse', name: 'hand', cx: wr[0], cy: wr[1] + 0.5, rx: 2.3, ry: 2.1, ...flat(pal.skin, 0) },
    ] });
    // weed trailing from the forearm, hanging straight down whatever the arm does
    const m = [(el[0] + wr[0]) / 2, (el[1] + wr[1]) / 2 + 1];
    s.add(strand('weed', [m, [m[0] - hx * 0.5, m[1] + 4], [m[0] + hx * 0.4, m[1] + 7]], 1.3, 0.6));
  };

  const anchorBehind = rightFar || ctx.state !== 'attack'; // planted beside him it stands behind the body; swung, it follows the arm
  if (anchorBehind) anchor();
  arm(farArm[0]);

  // coat tails behind the legs: torn, hanging to the knees, flaring away from the heading (the gap between the legs stays open)
  { const tb = -hx * 1.5, y0 = hip[1] - 2, hy = hip[1] + 6;
    s.add({ type: 'path', name: 'coattails', underlay: true, ...flat(cloth, 2),
      d: `M${hip[0] - 6} ${y0} H${hip[0] + 6} L${hip[0] + 7 + tb * 3} ${hy - 2} L${hip[0] + 5 + tb * 3} ${hy + 3} L${hip[0] + 3 + tb * 3} ${hy} L${hip[0] + 1 + tb * 3} ${hy + 5} L${hip[0] - 1 + tb * 3} ${hy + 1} L${hip[0] - 4 + tb * 3} ${hy + 4} L${hip[0] - 6 + tb * 3} ${hy - 1} L${hip[0] - 8 + tb * 3} ${hy + 2} Z` });
  }
  // legs, far side first, each its own underlay: breeches, a knee cop at the knee, an iron boot
  for (const n of P.far(['legL_up', 'legR_up'])) {
    const lo = n.replace('_up', '_lo'), a = P.start(n), k = P.end(n), ft = P.end(lo);
    s.add({ type: 'group', name: 'leg', underlay: true, children: [
      { type: 'capsule', name: 'thigh', a, b: k, r: 2.6, r1: 2.1, ...flat(pal.leather, 0) },
      { type: 'capsule', name: 'shin', a: k, b: [ft[0], ft[1] - 2], r: 1.9, r1: 1.6, ...flat(pal.leather, 0) },
      { type: 'ellipse', name: 'kneecop', cx: k[0] + hx * 0.4, cy: k[1], rx: 2.3, ry: 2, ...flat(pal.metal, 1) },
      { type: 'path', name: 'boot', ...flat(pal.metal, 2), d: `M${ft[0] - 2} ${ft[1] - 4} H${ft[0] + 2} L${ft[0] + 2 + (hx > 0 ? 2.5 : 0.5)} ${ft[1] + 0.5} H${ft[0] - 2 - (hx < 0 ? 2.5 : 0.5)} Z` },
    ] });
  }
  // the bloated body: sloped shoulders, a swollen paunch toward the heading, a pinched waist, a hunched back
  const T = (dx, y) => [neck[0] + hx * dx, y], waist = hip[1] - 1, sh = neck[1] + 1.5;
  const torso = smooth([T(-4.5, neck[1] - 3), T(3, neck[1] + 0.5), T(9, sh + 1.5), T(10.5, sh + 5.5), T(10.5, sh + 9.5), T(6, waist + 1), T(-4.5, waist + 1), T(-6.5, sh + 7), T(-10.5, sh + 2.5), T(-8.5, neck[1] - 2)]);
  s.add({ type: 'path', name: 'torso', underlay: true, d: torso, ...flat(cloth, 1) });
  // the coat's skirt front: short ragged flaps over the hips, the legs show below
  s.add({ type: 'path', name: 'coatfront', underlay: true, ...flat(cloth, 1),
    d: `M${hip[0] - 6.5} ${waist} H${hip[0] + 6.5} L${hip[0] + 7} ${waist + 4} L${hip[0] + 5} ${waist + 6.5} L${hip[0] + 3.5} ${waist + 4.5} L${hip[0] + 1} ${waist + 5.5} L${hip[0] - 1.5} ${waist + 4} L${hip[0] - 4} ${waist + 6.5} L${hip[0] - 7} ${waist + 3.5} Z` });
  s.add({ type: 'rect', name: 'sash', x: hip[0] - 7, y: waist - 1, w: 14, h: 2, ...flat(pal.leather, 2) });
  // sagging epaulettes with weed fringes
  for (const k of [-1, 1]) {
    const ex = neck[0] + k * 8.6, ey = sh + 0.6;
    s.add({ type: 'ellipse', name: 'epaulette', underlay: true, cx: ex, cy: ey, rx: 4.2, ry: 2.6, ...flat(cloth, 0) });
    for (const d of [-2, 0, 2]) s.add(strand('fringe', [[ex + d, ey + 1.5], [ex + d + k * 0.4, ey + 4 + Math.abs(d) * 0.4], [ex + d - k * 0.2, ey + 6 - Math.abs(d) * 0.5]], 1.1, 0.6));
  }
  // a thick neck under the sunken head
  s.add({ type: 'capsule', name: 'neck', underlay: true, a: [neck[0], neck[1] + 1], b: [hcx - hx * 0.5, hcy + 2], r: 2.4, ...flat(pal.skin, 0) });
  // lank weed hair behind the head from the front, over it from behind
  const hair = k => strand('hair', [[hcx + k * 4.6, hcy - 2.5], [hcx + k * 6.4, hcy + 2.5], [hcx + k * 6, hcy + 8]], 2.2, 0.8);
  if (!back) { s.add(hair(-1)); s.add(hair(1)); }
  s.add({ type: 'path', name: 'head', underlay: true, ...flat(pal.skin, 0),
    d: smooth([[hcx - 3.8, hcy - 4.5], [hcx, hcy - 7.2], [hcx + 3.8, hcy - 4.5], [hcx + 5.8, hcy + 1.5], [hcx + 4.5, hcy + 5], [hcx, hcy + 6], [hcx - 4.5, hcy + 5], [hcx - 5.8, hcy + 1.5]]) });
  if (back) {
    s.add({ type: 'path', name: 'weedhair', underlay: true, ...flat(pal.grass, 1),
      d: `M${hcx - 4.8} ${hcy - 3} Q${hcx} ${hcy - 7} ${hcx + 4.8} ${hcy - 3} L${hcx + 5} ${hcy + 6} L${hcx + 3} ${hcy + 3.5} L${hcx + 1.5} ${hcy + 7.5} L${hcx - 0.5} ${hcy + 4} L${hcx - 2.5} ${hcy + 8} L${hcx - 3.5} ${hcy + 4} L${hcx - 5} ${hcy + 6.5} Z` });
  }
  // the gold coronet slipped askew on the bloated scalp (the bright accent)
  { const tilt = -hx * 14, cy0 = hcy - 5.6;
    s.add({ type: 'group', name: 'coronet', rotate: tilt, origin: [hcx, cy0], underlay: true, children: [
      { type: 'rect', name: 'circlet', x: hcx - 4.2, y: cy0, w: 8.4, h: 1.8, ...flat(pal.gold, 0) },
      ...[-3.2, 0, 3.2].map((dx, i) => ({ type: 'poly', name: 'point', ...flat(pal.gold, 0), pts: [[hcx + dx - 1.4, cy0 + 0.2], [hcx + dx, cy0 - (i === 1 ? 4 : 3)], [hcx + dx + 1.4, cy0 + 0.2]] })),
    ] });
  }
  for (const ex of L.eyes) s.add({ type: 'rect', name: 'eye', x: ex, y: L.ey, w: 1, h: 1, color: 'glow.0' });
  if (L.mouth) s.add({ type: 'ellipse', name: 'mouth', cx: L.mouth[0] + 0.5, cy: L.mouth[1] + 0.5, rx: 1.2, ry: 0.9, color: 'outline' });
  if (farArm[1]) arm(farArm[1]);
  if (!anchorBehind) anchor();
  return ctx.lib.proc(s).add('groundShadow', {}).render();
}

// the head, the hand gripping the anchor, the face where it shows
export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: [Math.round(L.hcx), Math.round(L.hcy)] };
  delete a.ground;
  L.eyes.forEach((x, i) => { a[i ? 'eye2' : 'eye'] = [x, L.ey]; });
  if (L.mouth) a.mouth = L.mouth;
  return a;
};
