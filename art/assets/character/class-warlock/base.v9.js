// base.v9: the same source as base.v8, recorded under Robert's choice (Robert approved this version on the wave 4 card ('Approve all 3', 2026-11-26) and on 2026-11-30 20:12 UTC asked to approve the blocked items and ship them: ship base.v8).
// class-warlock base.v8 (x1, DECORATED) — from base.v7, the shape Robert approved (2026-11-26 14:55 UTC). This pass
// decorates that silhouette and fixes the shape reviewer's three outline notes, each moving the outline 1-2 px only:
// - the tome is smaller (3 x 4 px), hangs at the hip instead of the knee, and a chain arcs from the belt to its spine,
//   so it reads as a book: a red grimoire (accent ramp) with a dark spine, a pale page edge and a metal clasp;
// - the coat tapers to the waist and flares to the hem along curved sides (no straight trapezoid flanks);
// - in the e/w profiles the horns stick out of the head as 1-2 px points, and the face shows a nose, a jaw line over a
//   shadowed neck and an ear (from behind, w: the cheek, jaw, ear and nose tip in lit skin past the swept hair).
// Decoration: the coat is lit at the centre and darker at the sides (decal side panels that pinch at the waist), with a
// dark front placket and a crimson lining in the split; a metal buckle; skin faces lit from the top left with an eye
// pixel and a shadowed neck; from behind, dark hair with lit strands swept to the nape, skin ears and nape; boots and
// sleeves rounded; the dagger and the circlet keep the light metal step so they hold against the dark coat.
//
// base.v7 header follows.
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
//
// base.v6 (u1): horned circlet, high collar, fitted split coat, curved dagger, chained tome; no glow. base.v5 (x1):
// A-line robe, egg face under a hood, flame. base.v4: hood fills the head from behind. base.v3: horns halved.
// base.v2: short ram horns. base.v1: the Warlock on the shared body.
import { person, personAnchors, layout } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-warlock', pass: 'x1', notes: 'decorated: hip tome on a chain arc, waisted flared coat with lit centre and dark sides, profile horns/nose/jaw, readable back head', mirror: false };

const isSide = ctx => ctx.facing === 'e' || ctx.facing === 'w';
const PROFILE_HEAD_DX = -1; // in profile the head sits forward of the shoulders (toward the facing)

const rotPt = ([x, y], [ox, oy], deg) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
};

const R = Math.round;

export function render(ctx) {
  const decals = [];
  return person(ctx, k => (isSide(ctx) ? profile(k, decals) : threeQuarter(k, decals)), {
    proc: p => {
      for (const d of decals) p = p.add('decal', d);
      return p;
    },
  });
}

// the red grimoire: a 3 x 4 px book, its spine toward `spine` (-1 left, 1 right), pages on the other edge, a clasp
function tome(k, decals, x, y, spine) {
  const { pal } = k;
  k.add({ type: 'rect', name: 'tome', underlay: true, x, y, w: 3, h: 4, mat: pal.accent, shade: 'flat', band: 1 });
  const sx = spine < 0 ? x : x + 2, px = spine < 0 ? x + 2 : x;
  decals.push({ name: 'tome-spine', part: 'tome', mat: 'accent', band: 2, shape: { type: 'rect', x: sx, y, w: 1, h: 4 } });
  decals.push({ name: 'tome-pages', part: 'tome', mat: 'leather', band: 0, shape: { type: 'rect', x: px, y: y + 1, w: 1, h: 3 } });
  decals.push({ name: 'tome-clasp', part: 'tome', mat: 'metal', band: 0, shape: { type: 'rect', x: x + 1, y: y + 2, w: 1, h: 1 } });
}

// an arm as the kit draws it (shoulder, bent elbow, hand), but the sleeve lit flat in the coat's mid step with its
// forearm one step darker underneath: a cyl on a 3 px arm is mostly its darkest step and blackens the figure
function arm(k, side, hx, hy, { r = 1.2, wide = 4.4 } = {}) {
  const { pal, X, Y, cx, shoulder } = k;
  const sx = cx + side * X(wide), sy = shoulder + Y(1.2), ex = (sx + hx) / 2 + side * X(1.5), ey = (sy + hy) / 2 + Y(0.5), rr = X(r);
  k.add({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.hair, shade: 'flat', band: 1, a: [sx, sy], b: [ex, ey], r: rr, r1: rr * 0.9 });
  k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.hair, shade: 'flat', band: 1, a: [ex, ey], b: [hx, hy], r: rr * 0.9, r1: rr * 0.8 });
  k.add({ type: 'circle', name: 'hand', cx: hx, cy: hy, r: X(1.1), mat: pal.skin, shade: 'sphere' });
}

// s (front 3/4) and n (back 3/4, the same drawing seen from behind)
function threeQuarter(k, decals) {
  const { pal, X, Y, cx, baseCx, waist, shoulder, headY, knee, foot, P, back } = k;
  const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const turn = back ? X(0.5) : -X(0.5);
  const tomeSide = back ? -1 : 1; // the left hip: viewer's right from the front, viewer's left from behind

  // legs: thigh, a knee that reads, shin (rounded)
  P.feet.forEach((dy, i) => {
    const s = i ? 1 : -1, hip = [cx + s * X(1.4), waist + Y(1)], kn = [baseCx + s * X(2.5), knee + dy * 0.5], an = [baseCx + s * X(2.6), foot - Y(1.6) + dy];
    k.add({ type: 'capsule', name: 'thigh', underlay: true, ...flat(pal.leather, 1), a: hip, b: kn, r: X(1.5), r1: X(1.2) });
    k.add({ type: 'capsule', name: 'shin', underlay: true, ...flat(pal.leather, 1), a: kn, b: an, r: X(1.2), r1: X(1) });
  });
  k.boots(pal.leather);

  // the coat: fitted chest, nipped waist, curved flare to an uneven hem (longer on the tome side), split at the front
  const t = tomeSide;
  const xs = v => cx + t * X(v); // + toward the tome side
  const hemLong = foot - Y(3.6), hemShort = foot - Y(5.6);
  const sideL = [[xs(4.3), shoulder], [xs(3.9), shoulder + Y(2.6)], [xs(2.7), waist - Y(0.2)], [xs(3), waist + Y(1.8)], [xs(3.9), waist + Y(4.2)], [xs(5.2), hemLong - Y(1)], [xs(5.8), hemLong]];
  const sideS = [[xs(-3.7), waist + Y(4.2)], [xs(-3), waist + Y(1.8)], [xs(-2.7), waist - Y(0.2)], [xs(-3.9), shoulder + Y(2.6)], [xs(-4.3), shoulder]];
  const coat = back
    ? [[xs(0), shoulder - Y(0.6)], ...sideL, [xs(2), hemLong + Y(0.4)], [xs(-1), hemShort + Y(0.6)], [xs(-4.8), hemShort], ...sideS]
    : [[xs(0), shoulder - Y(0.6)], ...sideL, [xs(3), hemLong + Y(0.2)], [xs(0.6), waist + Y(3.4)], [xs(-1.4), hemShort + Y(0.4)], [xs(-4.8), hemShort], ...sideS];
  k.add({ type: 'path', name: 'coat', underlay: true, ...flat(pal.hair, 1), d: k.smooth(coat) });
  // darker sides that follow the curved flanks in to the waist (2 px on the shade side, 1 px on the lit side), so the
  // mid-tone centre reads as a waisted body, not a box
  const flank = [[4.3, shoulder + Y(0.4)], [3.9, shoulder + Y(2.6)], [2.7, waist - Y(0.2)], [3, waist + Y(1.8)], [3.9, waist + Y(4.2)], [5.4, foot - Y(4)], [6, foot - Y(3)]];
  const o = (s, v, d) => cx + s * X(v + d), lit = flank.slice(1, 5);
  decals.push({ name: 'coat-side', part: 'coat', mat: 'hair', band: 2, shape: { type: 'poly', pts: [...flank.map(([v, y]) => [o(1, v, 0.6), y]), ...flank.slice().reverse().map(([v, y]) => [o(1, v, -1.8), y])] } });
  decals.push({ name: 'coat-lit', part: 'coat', mat: 'hair', band: 0, shape: { type: 'poly', pts: [...lit.map(([v, y]) => [o(-1, v, 0.6), y]), ...lit.slice().reverse().map(([v, y]) => [o(-1, v, -1.4), y])] } });
  if (!back) {
    // the front placket from the collar to the split, and the crimson lining showing in the split
    decals.push({ name: 'coat-placket', part: 'coat', mat: 'hair', band: 2, shape: { type: 'rect', x: R(cx + t * X(0.2)), y: R(shoulder + Y(0.6)), w: 1, h: R(waist - shoulder - Y(0.6)) } });
    decals.push({ name: 'coat-lining', part: 'coat', mat: 'accent', band: 2, shape: { type: 'poly', pts: [[xs(0.2), waist + Y(1.6)], [xs(1.6), hemLong - Y(0.4)], [xs(-0.4), hemShort + Y(1.4)]] } });
  } else {
    // from behind: a back seam down to the vent
    decals.push({ name: 'coat-seam', part: 'coat', mat: 'hair', band: 2, shape: { type: 'rect', x: R(cx), y: R(waist + Y(1.4)), w: 1, h: R(Y(4)) } });
  }
  k.add({ type: 'rect', name: 'belt', underlay: true, x: R(cx - X(2.8)), y: R(waist - Y(0.6)), w: R(X(5.6)), h: R(Y(1.2)), ...flat(pal.leather, 2) });
  decals.push({ name: 'belt-buckle', part: 'belt', mat: 'metal', band: 0, shape: { type: 'rect', x: R(cx - X(0.5) + turn), y: R(waist - Y(0.6)), w: 2, h: 1 } });

  // the chained tome at the left hip: the chain arcs down from the belt and up to the book's spine
  const bx = R(t > 0 ? cx + X(4.8) : cx - X(4.8) - 3), by = R(waist + Y(0.6));
  const spineX = t > 0 ? bx : bx + 2;
  k.add({ type: 'tube', name: 'tome-chain', ...flat(pal.metal, 0), pts: [[cx + t * X(2.4), waist + Y(0.4)], [cx + t * X(3.4), waist + Y(2.4)], [spineX + 0.5 - t * X(0.4), by + Y(1.2)]], w: X(0.8) });
  tome(k, decals, bx, by, t > 0 ? -1 : 1);

  // the narrow neck (in shadow under the jaw) and the egg head, clear of the collar
  k.add({ type: 'capsule', name: 'neck', ...flat(pal.skin, back ? 1 : 2), a: [cx, headY + Y(3)], b: [cx, shoulder], r: X(1) });
  k.add({ type: 'path', name: 'hair', underlay: true, ...flat(pal.hair, 2), d: k.smooth([[cx - X(2.4) + turn, headY - Y(3.4)], [cx + turn, headY - Y(4.6)], [cx + X(2.6) + turn, headY - Y(3.6)], [cx + X(3) + turn, headY + Y(1.4)], [cx + X(1.6) + turn, headY + Y(3)], [cx - X(1.6) + turn, headY + Y(3)], [cx - X(3) + turn, headY + Y(1.4)]]) });
  k.head(headY, { wide: 2.5, crown: 4.2, jaw: 1.5, chin: 4.2, point: 0.5, eyes: 1.3, ears: false, nose: 1, hair: pal.hair });
  if (!back) {
    // a lit face: mid skin, the brow and the cheek toward the light one step lighter, the jaw's far side in shadow
    decals.push({ name: 'face-skin', part: 'head', mat: 'skin', band: 1, shape: { type: 'rect', x: R(cx - X(4)), y: R(headY - Y(5)), w: R(X(8)), h: R(Y(10)) } });
    decals.push({ name: 'face-lit', part: 'head', mat: 'skin', band: 0, shape: { type: 'rect', x: R(cx - X(3)), y: R(headY - Y(1)), w: R(X(2)), h: 1 } });
    decals.push({ name: 'face-jaw', part: 'head', mat: 'skin', band: 2, shape: { type: 'poly', pts: [[cx + X(1.2), headY + Y(1.4)], [cx + X(3), headY + Y(1.4)], [cx + X(3), headY + Y(5)], [cx - X(1.4), headY + Y(5)], [cx - X(1.4), headY + Y(3.8)], [cx + X(0.4), headY + Y(3.4)]] } });
  } else {
    // from behind: dark hair with lit strands swept down to the nape, skin ears either side
    decals.push({ name: 'hair-strands', part: 'back-hair', mat: 'hair', band: 1, shape: [
      { type: 'poly', pts: [[cx - X(1.6), headY - Y(3.2)], [cx - X(0.6), headY - Y(3.4)], [cx - X(0.4), headY + Y(2.4)], [cx - X(1.2), headY + Y(2)]] },
      { type: 'poly', pts: [[cx + X(0.8), headY - Y(1)], [cx + X(1.6), headY - Y(1.2)], [cx + X(1.2), headY + Y(2.6)], [cx + X(0.6), headY + Y(2.6)]] },
    ] });
    for (const s of [-1, 1]) k.add({ type: 'rect', name: 'ear', x: R(cx + s * X(2.6) - (s < 0 ? 1 : 0)), y: R(headY), w: 1, h: 2, ...flat(pal.skin, 1) });
  }

  // the horned circlet: a thin band at the brow, two slim horns sweeping up and out
  k.add({ type: 'tube', name: 'circlet', ...flat(pal.metal, 0), pts: [[cx - X(2.7), headY - Y(1.8)], [cx, headY - Y(2.8)], [cx + X(2.7), headY - Y(1.8)]], w: X(1) });
  for (const s of [-1, 1]) k.add({ type: 'tube', name: 'circlet-horn', underlay: true, ...flat(pal.metal, 1), pts: [[cx + s * X(2), headY - Y(2.6)], [cx + s * X(3.2), headY - Y(4)], [cx + s * X(4), headY - Y(4.4)]], w: X(1.3), w1: X(0.5) });

  // the high collar: two stiff points rising beside the jaw, a gap between each point and the head
  for (const s of [-1, 1]) k.add({ type: 'poly', name: 'collar', underlay: true, ...flat(pal.hair, 0), pts: [[cx + s * X(1.4), shoulder + Y(0.6)], [cx + s * X(4), shoulder - Y(0.2)], [cx + s * X(5.4), headY + Y(0.4)], [cx + s * X(3.4), shoulder - Y(1.8)], [cx + s * X(1.8), shoulder - Y(0.6)]] });

  // the right hand: elbow bent, the dagger held out from the body, its curved blade hooking up and outward
  k.main(() => {
    const hx = cx - X(9), hy = waist - Y(2.2);
    arm(k, -1, hx, hy);
    k.add({ type: 'path', name: 'dagger', underlay: true, ...flat(pal.metal, 0), d: k.smooth([[hx - X(0.4), hy - Y(0.6)], [hx - X(2), hy - Y(2.6)], [hx - X(2.4), hy - Y(5)], [hx - X(1.2), hy - Y(6.8)], [hx - X(1.2), hy - Y(4.6)], [hx + X(0.4), hy - Y(1.8)]]) });
    k.add({ type: 'rect', name: 'guard', x: R(hx - X(1.4)), y: R(hy - Y(1.4)), w: R(X(2.6)), h: 1, ...flat(pal.metal, 1) });
  });
  // the left hand on the hip, its elbow cocked out above the tome
  k.off(() => arm(k, 1, cx + X(3.6), waist - Y(0.6)));
  k.rear(() => k.add({ type: 'path', name: 'collar-back', underlay: true, ...flat(pal.hair, 0), d: k.smooth([[cx - X(3.6), shoulder + Y(0.4)], [cx - X(2.6) + turn, headY + Y(2.4)], [cx + turn, headY + Y(3.4)], [cx + X(2.6) + turn, headY + Y(2.4)], [cx + X(3.6), shoulder + Y(0.4)]]) }));
}

// e and w: a true profile, drawn facing the viewer's left (e is it mirrored; w is it seen from behind)
function profile(k, decals) {
  const { pal, X, Y, cx, baseCx, waist, shoulder, headY, knee, foot, P, back } = k;
  const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const hx = cx + X(PROFILE_HEAD_DX), lean = -X(0.6);

  // legs: one ahead of the other, stepping along the facing (the pose's foot lift becomes a stride)
  const legs = P.feet.map((dy, i) => {
    const s = i ? 1 : -1, stride = (k.state === 'walk' ? -dy * X(2.2) : 0) + s * X(1.1);
    const hip = [cx + s * X(0.4), waist + Y(1)], kn = [baseCx + stride - X(0.8), knee + Math.abs(dy) * -0.5], ft = [baseCx + stride, foot - Y(1.6)];
    return { hip, kn, ft, far: i === 1 };
  });
  const drawLeg = l => {
    k.add({ type: 'capsule', name: 'thigh', underlay: true, ...flat(pal.leather, l.far ? 3 : 1), a: l.hip, b: l.kn, r: X(1.5), r1: X(1.2) });
    k.add({ type: 'capsule', name: 'shin', underlay: true, ...flat(pal.leather, l.far ? 3 : 1), a: l.kn, b: l.ft, r: X(1.2), r1: X(1) });
    k.add({ type: 'ellipse', name: 'boot', underlay: true, cx: l.ft[0] - X(0.8), cy: l.ft[1] + Y(0.6), rx: X(2.2), ry: Y(1.3), ...(l.far ? flat(pal.leather, 3) : { mat: pal.leather, shade: 'sphere' }) });
  };
  drawLeg(legs[1]);
  drawLeg(legs[0]);

  // the coat in profile: chest forward, a nipped waist, the tail sweeping back behind the legs
  const tailSwing = k.state === 'walk' ? (P.feet[0] - P.feet[1]) * X(0.4) : 0;
  k.add({ type: 'path', name: 'coat', underlay: true, ...flat(pal.hair, 1), d: k.smooth([
    [cx - X(1.6) + lean, shoulder - Y(0.6)], [cx + X(2.4), shoulder - Y(0.2)], [cx + X(2.8), shoulder + Y(3)], [cx + X(1.6), waist], [cx + X(3.4), waist + Y(2.6)],
    [cx + X(8.2) + tailSwing, foot - Y(3.6)], [cx + X(4.2), foot - Y(4.6)], [cx, waist + Y(4.4)], [cx - X(2.6), waist + Y(3)], [cx - X(2), waist], [cx - X(3.2) + lean, shoulder + Y(3)]]) });
  // the back of the coat and its tail's edge in shadow, the chest and front mid; the band follows the nipped back
  const back2 = [[cx + X(2.4), shoulder - Y(0.2)], [cx + X(2.8), shoulder + Y(3)], [cx + X(1.6), waist], [cx + X(3.4), waist + Y(2.6)], [cx + X(8.2) + tailSwing, foot - Y(3.6)]];
  decals.push({ name: 'coat-side', part: 'coat', mat: 'hair', band: 2, shape: { type: 'poly', pts: [...back2.map(([x, y]) => [x + X(0.6), y]), ...back2.slice().reverse().map(([x, y]) => [x - X(1.8), y + Y(0.6)])] } });
  k.add({ type: 'rect', name: 'belt', underlay: true, x: R(cx - X(2)), y: R(waist - Y(0.6)), w: R(X(4)), h: R(Y(1.2)), ...flat(pal.leather, 2) });
  if (!back) decals.push({ name: 'belt-buckle', part: 'belt', mat: 'metal', band: 0, shape: { type: 'rect', x: R(cx - X(2)), y: R(waist - Y(0.6)), w: 1, h: 1 } });

  // the chained tome at the hip, just behind the coat's back edge; the chain arcs down from the belt to its spine
  const bx = R(cx + X(3.2)), by = R(waist + Y(0.6));
  k.add({ type: 'tube', name: 'tome-chain', ...flat(pal.metal, 0), pts: [[cx + X(1.4), waist + Y(0.4)], [cx + X(2.2), waist + Y(2.2)], [bx + 0.5, by + Y(1)]], w: X(0.8) });
  tome(k, decals, bx, by, -1);

  // narrow neck forward to the egg head; the neck in shadow under the jaw
  k.add({ type: 'capsule', name: 'neck', ...flat(pal.skin, 2), a: [hx + X(0.2), headY + Y(3)], b: [cx, shoulder], r: X(1) });
  const wd = X(2.4), cr = Y(4.2), ch = Y(4.2);
  // the head with a jaw angle under the ear and a chin forward
  k.add({ type: 'path', name: 'head', underlay: true, mat: pal.skin, shade: 'sphere', d: k.smooth([[hx, headY - cr], [hx + wd, headY - cr * 0.8], [hx + wd, headY + Y(1)], [hx + X(1.4), headY + ch * 0.9], [hx - X(1.2), headY + ch], [hx - wd + X(0.2), headY + Y(2)], [hx - wd, headY - cr * 0.7]]) });
  // swept-back hair from the brow to the nape: in front a cap over the crown and the back of the skull; from behind
  // (w) it covers more of the head but leaves the cheek, jaw and nose in skin
  k.add({ type: 'path', name: 'hair', underlay: true, ...flat(pal.hair, 2), d: k.smooth(back
    ? [[hx - X(1.4), headY - Y(2.4)], [hx, headY - cr - Y(0.4)], [hx + wd + X(0.4), headY - Y(2)], [hx + wd + X(1.2), headY + Y(2.6)], [hx + X(1), headY + Y(3)], [hx - X(0.2), headY + Y(0.4)]]
    : [[hx - X(1), headY - Y(2.2)], [hx, headY - cr - Y(0.4)], [hx + wd + X(0.4), headY - Y(2)], [hx + wd + X(1.2), headY + Y(2.6)], [hx + X(1.4), headY + Y(2.2)], [hx + X(1), headY - Y(0.6)]]) });
  // the ear, in front of the hair
  k.add({ type: 'rect', name: 'ear', x: R(hx + X(back ? 0.2 : 0.6)), y: R(headY), w: 1, h: 2, ...flat(pal.skin, 1) });
  // the nose's point past the brow, and the jaw's shaded underside
  k.add({ type: 'poly', name: 'nose', ...flat(pal.skin, 1), pts: [[hx - wd + X(0.4), headY - Y(0.2)], [hx - wd - X(1.2), headY + Y(1.4)], [hx - wd + X(0.4), headY + Y(1.6)]] });
  if (!back) {
    decals.push({ name: 'face-skin', part: 'head', mat: 'skin', band: 1, shape: { type: 'rect', x: R(hx - X(4)), y: R(headY - Y(5)), w: R(X(8)), h: R(Y(10)) } });
    decals.push({ name: 'face-lit', part: 'head', mat: 'skin', band: 0, shape: { type: 'rect', x: R(hx - wd), y: R(headY - Y(1.2)), w: 2, h: 1 } });
    decals.push({ name: 'face-jaw', part: 'head', mat: 'skin', band: 2, shape: { type: 'poly', pts: [[hx + X(2), headY + Y(1.8)], [hx + X(2), headY + Y(5)], [hx - X(2), headY + Y(5)], [hx - X(1.4), headY + Y(3.6)], [hx + X(0.6), headY + Y(3)]] } });
  }
  if (!back) k.add({ type: 'rect', name: 'eye', x: R(hx - X(1.2)), y: R(headY), w: 1, h: 1, color: 'outline' });
  // the circlet and both horns, sweeping up and back to sharp points clear of the hair
  k.add({ type: 'tube', name: 'circlet', ...flat(pal.metal, 0), pts: [[hx - wd, headY - Y(2)], [hx + wd + X(0.2), headY - Y(2.8)]], w: X(1) });
  k.add({ type: 'tube', name: 'circlet-horn', underlay: true, ...flat(pal.metal, 1), pts: [[hx - X(1.4), headY - Y(2.6)], [hx - X(1.2), headY - Y(4.4)], [hx - X(0.2), headY - Y(5.6)]], w: X(1.1), w1: X(0.4) });
  k.add({ type: 'tube', name: 'circlet-horn', underlay: true, ...flat(pal.metal, 0), pts: [[hx - X(0.2), headY - Y(2.8)], [hx + X(1.6), headY - Y(4.4)], [hx + X(4.8), headY - Y(5)]], w: X(1.3), w1: X(0.4) });

  // the high collar in profile: a tall point at the nape and a short one under the jaw
  k.add({ type: 'poly', name: 'collar', underlay: true, ...flat(pal.hair, 0), pts: [[cx - X(0.6), shoulder + Y(0.4)], [cx + X(2.4), shoulder - Y(0.2)], [hx + wd + X(2.6), headY - Y(0.6)], [cx + X(1.4), shoulder - Y(2.4)], [cx, shoulder - Y(1)]] });
  k.add({ type: 'poly', name: 'collar', underlay: true, ...flat(pal.hair, 0), pts: [[cx - X(0.4), shoulder + Y(0.4)], [cx - X(2.6) + lean, shoulder - Y(0.2)], [hx - X(2.6), headY + Y(4)], [cx - X(1.4), shoulder - Y(1)]] });

  // the one visible arm: shoulder, elbow, hand held forward with the dagger; the pose turns it about the shoulder
  const sh = [cx - X(0.4), shoulder + Y(1.2)], el = [cx - X(1.6), waist - Y(2.6)], hd = [cx - X(5.4), waist - Y(3.4)];
  const children = [
    { type: 'capsule', name: 'upper-arm', underlay: true, ...flat(pal.hair, 1), a: sh, b: el, r: X(1.3), r1: X(1.2) },
    { type: 'capsule', name: 'forearm', underlay: true, ...flat(pal.hair, 1), a: el, b: hd, r: X(1.1), r1: X(1) },
    { type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: X(1.1), mat: pal.skin, shade: 'sphere' },
    { type: 'rect', name: 'guard', x: R(hd[0] - X(0.4)), y: R(hd[1] - Y(2)), w: 1, h: R(Y(3)), ...flat(pal.metal, 1) },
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
