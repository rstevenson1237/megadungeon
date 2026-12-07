// class-warlock base.v11 (route A', decorated pass on base.v7): the shape draft decorated. Changes: shaded materials
// (cyl/sphere/normal instead of flat); the coat moves from the olive hair ramp to the cloth ramp (dark robe, lifted a
// step on the lit side) with a red accent hem/trim and belt buckle; the tome is red accent leather with a glow sigil;
// horns drawn larger (+2 px) in the lightest metal step; glowing red eyes; face shaded. OUTLINE MOVED slightly: the
// coat hem is lengthened ~1.5 px (robe, not greatcoat) and the horns are taller; arm/dagger/head/collar unchanged.
// class-warlock base.v7 (u1, shape draft, from base.v6) — Robert rejected the outline of base.v6 (2026-11-21 23:46
// UTC: "coat is a symmetric bell, head and collar merge, tome and dagger vanish at 1x, side facings like the front").
// One thing changes, the silhouette, redrawn from base.v6 (circlet, collar, fitted coat, dagger and tome kept):
// - asymmetric: the right hand holds the curved dagger out from the body (elbow bent, blade hooking up and out), the
//   left elbow is cocked on the hip and the chained tome hangs on a short chain as a 4 px block outside the coat;
// - an egg head on a narrow neck, clear of the collar, which now flares as two separate points beside the jaw;
// - the coat is fitted at the chest, nipped at the waist and flares at the hips, with a front split and an uneven hem
//   (longer on the tome side), not a trapezoid;
// - e and w are true profiles (one shoulder, a narrow body leaning into the facing, the coat tail trailing behind,
//   one horn and both collar points in profile, the dagger held forward); s and n keep the 3/4 turn.
// Shape draft: flat materials, no procedural layers beyond the shared body's ground shadow, no decals, no finish.
//
// base.v6 (u1): horned circlet, high collar, fitted split coat, curved dagger, chained tome; no glow. base.v5 (x1):
// A-line robe, egg face under a hood, flame. base.v4: hood fills the head from behind. base.v3: horns halved.
// base.v2: short ram horns. base.v1: the Warlock on the shared body.
import { person, personAnchors, layout } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-warlock', pass: 'u1', notes: 'shape draft: asymmetric caster, dagger out, chained tome breaking the outline, two-point collar, nipped coat, true side profiles', mirror: false };

const isSide = ctx => ctx.facing === 'e' || ctx.facing === 'w';
const PROFILE_HEAD_DX = -1; // in profile the head sits forward of the shoulders (toward the facing)

const rotPt = ([x, y], [ox, oy], deg) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
};

export function render(ctx) {
  return person(ctx, k => (isSide(ctx) ? profile(k) : threeQuarter(k)));
}

// s (front 3/4) and n (back 3/4, the same drawing seen from behind)
function threeQuarter(k) {
  const { pal, X, Y, cx, baseCx, waist, shoulder, headY, knee, foot, P, back } = k;
  const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const rnd = mat => ({ mat, shade: 'normal', round: 2 });
  const cyl = mat => ({ mat, shade: 'cyl' });
  const turn = back ? X(0.5) : -X(0.5);
  const tomeSide = back ? -1 : 1; // the left hip: viewer's right from the front, viewer's left from behind

  // legs: thigh, a knee that reads, shin
  P.feet.forEach((dy, i) => {
    const s = i ? 1 : -1, hip = [cx + s * X(1.4), waist + Y(1)], kn = [baseCx + s * X(2.5), knee + dy * 0.5], an = [baseCx + s * X(2.6), foot - Y(1.6) + dy];
    k.add({ type: 'capsule', name: 'thigh', underlay: true, ...cyl(pal.leather), a: hip, b: kn, r: X(1.5), r1: X(1.2) });
    k.add({ type: 'capsule', name: 'shin', underlay: true, ...cyl(pal.leather), a: kn, b: an, r: X(1.2), r1: X(1) });
  });
  k.boots(pal.leather);

  // the coat: fitted chest, nipped waist, flared hips, uneven hem (longer on the tome side), split at the front
  const t = tomeSide;
  const xs = v => cx + t * X(v); // + toward the tome side
  const hemLong = foot - Y(2.2), hemShort = foot - Y(4);
  const coat = back
    ? [[xs(0), shoulder - Y(0.6)], [xs(4.4), shoulder], [xs(4), shoulder + Y(3)], [xs(2.9), waist], [xs(4.2), waist + Y(2.5)], [xs(5.6), hemLong], [xs(2), hemLong + Y(0.4)],
       [xs(-1), hemShort + Y(0.6)], [xs(-4.6), hemShort], [xs(-3.8), waist + Y(2.5)], [xs(-2.9), waist], [xs(-4), shoulder + Y(3)], [xs(-4.4), shoulder]]
    : [[xs(0), shoulder - Y(0.6)], [xs(4.4), shoulder], [xs(4), shoulder + Y(3)], [xs(2.9), waist], [xs(4.2), waist + Y(2.5)], [xs(5.6), hemLong], [xs(3), hemLong + Y(0.2)],
       [xs(0.6), waist + Y(3.4)], [xs(-1.4), hemShort + Y(0.4)], [xs(-4.6), hemShort], [xs(-3.8), waist + Y(2.5)], [xs(-2.9), waist], [xs(-4), shoulder + Y(3)], [xs(-4.4), shoulder]];
  k.add({ type: 'path', name: 'coat', underlay: true, ...rnd(pal.cloth), d: k.smooth(coat) });
  k.add({ type: 'rect', name: 'belt', underlay: true, x: cx - X(3.2), y: waist - Y(0.6), w: X(6.4), h: Y(1.2), mat: pal.accent, shade: 'cyl', axis: 'y' });
  k.add({ type: 'rect', name: 'buckle', x: Math.round(cx - 1), y: Math.round(waist - Y(0.6)), w: 2, h: Math.max(1, Math.round(Y(1.2))), ...flat(pal.metal, 0) });

  // the chained tome: a short chain from the belt, the book hanging clear of the coat at the left hip
  const bx = cx + t * X(7.2), by = waist + Y(2.4);
  k.add({ type: 'tube', name: 'tome-chain', ...flat(pal.metal, 1), pts: [[cx + t * X(2.8), waist], [cx + t * X(4.6), waist + Y(1)], [bx, by]], w: X(0.8) });
  k.add({ type: 'rect', name: 'tome', underlay: true, x: Math.round(bx - X(2)), y: Math.round(by), w: Math.round(X(4)), h: Math.round(Y(4)), mat: pal.accent, shade: 'bevel' });
  if (!back) k.add({ type: 'rect', name: 'sigil', x: Math.round(bx - X(0.5)), y: Math.round(by + Y(1.4)), w: 1, h: 1, color: pal.accent[0] });

  // the narrow neck and the egg head, clear of the collar
  k.add({ type: 'capsule', name: 'neck', ...cyl(pal.skin), a: [cx, headY + Y(3)], b: [cx, shoulder], r: X(1) });
  k.add({ type: 'path', name: 'hair', underlay: true, ...rnd(pal.hair), d: k.smooth([[cx - X(2.4) + turn, headY - Y(3.4)], [cx + turn, headY - Y(4.6)], [cx + X(2.6) + turn, headY - Y(3.6)], [cx + X(3) + turn, headY + Y(1.4)], [cx + X(1.6) + turn, headY + Y(3)], [cx - X(1.6) + turn, headY + Y(3)], [cx - X(3) + turn, headY + Y(1.4)]]) });
  k.head(headY, { wide: 2.5, crown: 4.2, jaw: 1.5, chin: 4.2, point: 0.5, eyes: 1.3, ears: false, nose: 1, hair: pal.hair, eye: pal.accent[0] });

  // the horned circlet: a thin band at the brow, two slim horns sweeping up and out
  k.add({ type: 'tube', name: 'circlet', ...flat(pal.metal, 0), pts: [[cx - X(2.7), headY - Y(1.8)], [cx, headY - Y(2.8)], [cx + X(2.7), headY - Y(1.8)]], w: X(1) });
  for (const s of [-1, 1]) k.add({ type: 'tube', name: 'circlet-horn', underlay: true, ...flat(pal.metal, 0), pts: [[cx + s * X(2), headY - Y(2.6)], [cx + s * X(3.6), headY - Y(4)], [cx + s * X(5.4), headY - Y(4.8)]], w: X(1.7), w1: X(0.6) });

  // the high collar: two stiff points rising beside the jaw, a gap between each point and the head
  for (const s of [-1, 1]) k.add({ type: 'poly', name: 'collar', underlay: true, ...rnd(pal.cloth), pts: [[cx + s * X(1.4), shoulder + Y(0.6)], [cx + s * X(4), shoulder - Y(0.2)], [cx + s * X(5.4), headY + Y(0.4)], [cx + s * X(3.4), shoulder - Y(1.8)], [cx + s * X(1.8), shoulder - Y(0.6)]] });

  // the right hand: elbow bent, the dagger held out from the body, its curved blade hooking up and outward
  k.main(() => {
    const hx = cx - X(9), hy = waist - Y(2.2);
    k.arm(-1, pal.cloth, hx, hy, { r: 1.2, wide: 4.4 });
    k.add({ type: 'path', name: 'dagger', underlay: true, ...flat(pal.metal, 0), d: k.smooth([[hx - X(0.4), hy - Y(0.6)], [hx - X(2), hy - Y(2.6)], [hx - X(2.4), hy - Y(5)], [hx - X(1.2), hy - Y(6.8)], [hx - X(1.2), hy - Y(4.6)], [hx + X(0.4), hy - Y(1.8)]]) });
    k.add({ type: 'rect', name: 'guard', x: Math.round(hx - X(1.4)), y: Math.round(hy - Y(1.4)), w: Math.round(X(2.6)), h: 1, ...flat(pal.metal, 1) });
  });
  // the left hand on the hip, its elbow cocked out above the tome
  k.off(() => k.arm(1, pal.cloth, cx + X(3.6), waist - Y(0.6), { r: 1.2, wide: 4.4 }));
  k.rear(() => k.add({ type: 'path', name: 'collar-back', underlay: true, ...rnd(pal.cloth), d: k.smooth([[cx - X(3.6), shoulder + Y(0.4)], [cx - X(2.6) + turn, headY + Y(2.4)], [cx + turn, headY + Y(3.4)], [cx + X(2.6) + turn, headY + Y(2.4)], [cx + X(3.6), shoulder + Y(0.4)]]) }));
}

// e and w: a true profile, drawn facing the viewer's left (e is it mirrored; w is it seen from behind, no face)
function profile(k) {
  const { pal, X, Y, cx, baseCx, waist, shoulder, headY, knee, foot, P, back } = k;
  const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const rnd = mat => ({ mat, shade: 'normal', round: 2 });
  const cyl = mat => ({ mat, shade: 'cyl' });
  const hx = cx + X(PROFILE_HEAD_DX), lean = -X(0.6);

  // legs: one ahead of the other, stepping along the facing (the pose's foot lift becomes a stride)
  const legs = P.feet.map((dy, i) => {
    const s = i ? 1 : -1, stride = (k.state === 'walk' ? -dy * X(2.2) : 0) + s * X(1.1);
    const hip = [cx + s * X(0.4), waist + Y(1)], kn = [baseCx + stride - X(0.8), knee + Math.abs(dy) * -0.5], ft = [baseCx + stride, foot - Y(1.6)];
    return { hip, kn, ft, far: i === 1 };
  });
  const drawLeg = l => {
    k.add({ type: 'capsule', name: 'thigh', underlay: true, ...(l.far ? flat(pal.leather, 3) : cyl(pal.leather)), a: l.hip, b: l.kn, r: X(1.5), r1: X(1.2) });
    k.add({ type: 'capsule', name: 'shin', underlay: true, ...(l.far ? flat(pal.leather, 3) : cyl(pal.leather)), a: l.kn, b: l.ft, r: X(1.2), r1: X(1) });
    k.add({ type: 'ellipse', name: 'boot', underlay: true, cx: l.ft[0] - X(0.8), cy: l.ft[1] + Y(0.6), rx: X(2.2), ry: Y(1.3), ...flat(pal.leather, l.far ? 3 : 2) });
  };
  drawLeg(legs[1]);
  drawLeg(legs[0]);

  // the coat in profile: chest forward, a nipped waist, the tail sweeping back behind the legs
  const tailSwing = k.state === 'walk' ? (P.feet[0] - P.feet[1]) * X(0.4) : 0;
  k.add({ type: 'path', name: 'coat', underlay: true, ...rnd(pal.cloth), d: k.smooth([
    [cx - X(1.6) + lean, shoulder - Y(0.6)], [cx + X(2.4), shoulder - Y(0.2)], [cx + X(3), shoulder + Y(3)], [cx + X(2), waist], [cx + X(3.6), waist + Y(2.6)],
    [cx + X(8.2) + tailSwing, foot - Y(2.4)], [cx + X(4.2), foot - Y(3.4)], [cx, waist + Y(4.4)], [cx - X(2.6), waist + Y(3)], [cx - X(2.4), waist], [cx - X(3.2) + lean, shoulder + Y(3)]]) });
  k.add({ type: 'rect', name: 'belt', underlay: true, x: cx - X(2.4), y: waist - Y(0.6), w: X(4.6), h: Y(1.2), ...flat(pal.leather, 2) });

  // the chained tome at the hip, hanging behind the near leg (from behind: the same, behind the far hip)
  const bx = cx + X(3), by = waist + Y(1.8);
  k.add({ type: 'tube', name: 'tome-chain', ...flat(pal.metal, 1), pts: [[cx + X(1.6), waist], [cx + X(2.8), waist + Y(1.4)], [bx, by]], w: X(0.8) });
  k.add({ type: 'rect', name: 'tome', underlay: true, x: Math.round(bx - X(1)), y: Math.round(by), w: Math.round(X(4)), h: Math.round(Y(4)), mat: pal.accent, shade: 'bevel' });

  // narrow neck forward to the egg head
  k.add({ type: 'capsule', name: 'neck', ...cyl(pal.skin), a: [hx + X(0.2), headY + Y(3)], b: [cx, shoulder], r: X(1) });
  const wd = X(2.4), cr = Y(4.2), ch = Y(4.2);
  k.add({ type: 'path', name: 'head', underlay: true, mat: pal.skin, shade: 'sphere', d: k.smooth([[hx, headY - cr], [hx + wd, headY - cr * 0.8], [hx + wd, headY + Y(1)], [hx + X(1.2), headY + ch * 0.85], [hx - X(1), headY + ch], [hx - wd + X(0.2), headY + Y(2)], [hx - wd, headY - cr * 0.7]]) });
  // swept-back hair from the brow to the nape (all of the head from behind)
  k.add({ type: 'path', name: 'hair', underlay: true, ...rnd(pal.hair), d: k.smooth(back
    ? [[hx - wd - X(0.2), headY - Y(1.4)], [hx, headY - cr - Y(0.4)], [hx + wd + X(0.4), headY - Y(2)], [hx + wd + X(1.2), headY + Y(2.6)], [hx + X(0.6), headY + Y(3.4)], [hx - wd, headY + Y(1.4)]]
    : [[hx - X(1), headY - Y(2)], [hx, headY - cr - Y(0.4)], [hx + wd + X(0.4), headY - Y(2)], [hx + wd + X(1.2), headY + Y(2.6)], [hx + X(1), headY + Y(2.2)], [hx + X(0.6), headY - Y(0.4)]]) });
  if (!back) {
    k.add({ type: 'rect', name: 'eye', x: Math.round(hx - X(1.2)), y: Math.round(headY), w: 1, h: 1, color: pal.accent[0] });
    k.add({ type: 'rect', name: 'nose', x: Math.round(hx - wd - X(0.8)), y: Math.round(headY + Y(0.6)), w: Math.round(X(1)), h: Math.round(Y(1.4)), ...flat(pal.skin, 1) });
  }
  // the circlet and its near horn, sweeping up and back
  k.add({ type: 'tube', name: 'circlet', ...flat(pal.metal, 0), pts: [[hx - wd, headY - Y(2)], [hx + wd + X(0.2), headY - Y(2.8)]], w: X(1) });
  k.add({ type: 'tube', name: 'circlet-horn', underlay: true, ...flat(pal.metal, 0), pts: [[hx - X(0.4), headY - Y(2.8)], [hx + X(1.4), headY - Y(4.2)], [hx + X(3.8), headY - Y(4.8)]], w: X(1.7), w1: X(0.6) });

  // the high collar in profile: a tall point at the nape and a short one under the jaw
  k.add({ type: 'poly', name: 'collar', underlay: true, ...rnd(pal.cloth), pts: [[cx - X(0.6), shoulder + Y(0.4)], [cx + X(2.4), shoulder - Y(0.2)], [hx + wd + X(2.6), headY - Y(0.6)], [cx + X(1.4), shoulder - Y(2.4)], [cx, shoulder - Y(1)]] });
  k.add({ type: 'poly', name: 'collar', underlay: true, ...rnd(pal.cloth), pts: [[cx - X(0.4), shoulder + Y(0.4)], [cx - X(2.6) + lean, shoulder - Y(0.2)], [hx - X(2.6), headY + Y(4)], [cx - X(1.4), shoulder - Y(1)]] });

  // the one visible arm: shoulder, elbow, hand held forward with the dagger; the pose turns it about the shoulder
  const sh = [cx - X(0.4), shoulder + Y(1.2)], el = [cx - X(1.6), waist - Y(2.6)], hd = [cx - X(5.4), waist - Y(3.4)];
  const children = [
    { type: 'capsule', name: 'upper-arm', underlay: true, ...cyl(pal.cloth), a: sh, b: el, r: X(1.3), r1: X(1.2) },
    { type: 'capsule', name: 'forearm', underlay: true, ...cyl(pal.cloth), a: el, b: hd, r: X(1.1), r1: X(1) },
    { type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: X(1.1), mat: pal.skin, shade: 'sphere' },
    { type: 'rect', name: 'guard', x: Math.round(hd[0] - X(0.4)), y: Math.round(hd[1] - Y(2)), w: 1, h: Math.round(Y(3)), ...flat(pal.metal, 1) },
    { type: 'path', name: 'dagger', underlay: true, ...flat(pal.metal, 0), d: k.smooth([[hd[0] - X(0.6), hd[1] - Y(0.4)], [hd[0] - X(3), hd[1] - Y(1.4)], [hd[0] - X(4.6), hd[1] - Y(3.4)], [hd[0] - X(4.4), hd[1] - Y(5.2)], [hd[0] - X(3.2), hd[1] - Y(3)], [hd[0] - X(0.4), hd[1] + Y(0.6)]]) },
  ];
  k.add({ type: 'group', name: 'main-hand', rotate: P.main, origin: sh, children });
}

// the hand anchor: in profile where the forward hand is, in 3/4 the dagger hand held out
export const anchors = ctx => {
  if (!isSide(ctx)) return personAnchors(ctx, { eyes: 1.3, hand: L => [L.cx - L.X(9), L.waist - L.Y(2.2)] });
  const a = personAnchors(ctx, { eyes: 1.3, face: false });
  const { w, X, Y, cx, headY, waist, shoulder, P } = layout(ctx), flip = ctx.facing === 'e', mainDeg = P.main;
  const put = ([x, y]) => { const px = Math.round(x), py = Math.round(y); return [flip ? w - 1 - px : px, py]; };
  a.hand = put(rotPt([cx - X(5.4), waist - Y(3.4)], [cx - X(0.4), shoulder + Y(1.2)], mainDeg));
  a.head = put([cx + X(PROFILE_HEAD_DX), headY - Y(1)]);
  if (ctx.facing === 'e') { a.eye = put([cx + X(PROFILE_HEAD_DX) - X(1.2), headY]); a.mouth = put([cx + X(PROFILE_HEAD_DX) - X(1.6), headY + Y(3)]); }
  return a;
};
