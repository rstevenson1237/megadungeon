// family-o base.v6 (x1, from base.v5, whose SHAPE Robert approved 2026-11-27 18:05 UTC) - the orc's one decorated
// pass, art redo wave 6. The approved silhouette is kept (low falchion at the side, V torso, kilt, boots on row 38);
// small outline changes answer the shape review (blind 5.5: "a small round human dome, reads as a generic soldier"):
// - the head: a lower, flatter skull set further forward on a thicker neck (a forward hunch, the trapezius raised),
//   a heavy brow shelf that juts past the skull, a broad underslung jaw pushed toward the facing, two light tusks
//   that rise over the lip (stone.0, so they read at 1x), small swept-back pointed ears held tight to the skull (no
//   big-eared look), red eyes under the brow;
// - the falchion is a broader, heavier cleaver (a wider, squared, clipped blade);
// Decoration (proc layers): ao on the torso, thighs and kilt, decals for a leather baldric across the chest (front) or
// back, a metal buckle and belt studs and a chest scar; leather bracers on the forearms; the rig's ground shadow. The body stays the skin ramp (recolour: skin), the main area.
// family-o base.v5 (u1, SHAPE DRAFT, from base.v4) - Robert's note (2026-11-27, art redo wave 6): "a clear upright
// warrior silhouette with a weapon; lose the winged or big-eared look". Silhouette and form only (flat materials, no
// proc layers, no finish). Changed: the crescent axe head that rose beside the head like a wing is gone - the orc now
// holds a heavy falchion low and out at its side, point toward the ground, so it swings up in a clear arc on attack;
// the spiked pauldron, the topknot and the wide underbite jaw that read as ears are gone - a compact orc head with a
// heavy brow and a square jaw (two short tusks) sits on a thick, visible neck over sloped shoulders and a V torso
// that narrows to the waist; the legs bend at a readable knee and the arms at an outward elbow; the boots reach the
// ground line (row 38, the rig's ground anchor, which does not move). Front views turn three-quarter (head, jaw and
// chest shifted toward the facing); from behind the sword is in the orc's right hand, now on the screen's right, so
// the back silhouettes differ from the front ones. The body is the recoloured skin ramp (recolour: skin).
// family-o base.v4 (x1, from base.v3): the blind re-score's point - organic shapes: the head is the asset's own round
// egg skull over the heavy underbite jaw, both arms are drawn with a rounded deltoid and a bent, outward elbow, and the
// cleaver's blade is a large crescent axe head.
// family-o base.v3 (r3, from base.v2) - the lower head widens into a heavy underbite jaw, the head sits higher on a
// short thick neck, and the torso's sides are rounded.
// family-o base.v2 (r2, from base.v1) - a rounded skull with a brow shelf and two tusks; bare skin from behind.
// family-o base.v1 (r1) - orcs (glyph o, 1.9 m): a broad orc raider on the biped rig (art/lib/beast.v1.js).
import { biped, bipedAnchors, pose } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-o', pass: 'x1', notes: 'decorated: heavy brow, jutting tusked jaw, hunch, cleaver, baldric and bracers', mirror: false, recolour: 'skin' };
const H = 1.9;
const rotPt = ([x, y], [ox, oy], deg) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
};
// the sword hand's rest point: low at the side, a little out from the hip (side -1 = screen left)
const handRest = (Lo, side) => [Lo.cx + side * Lo.X(7.6), Lo.waist + Lo.Y(1.2)];

export function render(ctx) {
  const marks = {}; // geometry the procedural pass needs (decals on named parts)
  return biped(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, headY, foot, P, back } = k;
    const t = back ? 0 : k.turn; // the three-quarter turn: front features shift toward the facing
    const u1 = Math.max(1, Math.round(k.u));
    // legs: a thigh and a shin meeting at a knee bent slightly outward, boots on the ground line
    P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1, lift = dy * u1;
      const hip = [cx + s * X(2.4), waist + Y(0.5)], ank = [baseCx + s * X(2.9), foot - Y(1.6) + lift];
      const kn = [(hip[0] + ank[0]) / 2 + s * X(0.8), k.knee + lift * 0.5];
      k.add({ type: 'capsule', name: 'thigh', underlay: true, mat: pal.skin, shade: 'cyl', a: hip, b: kn, r: X(2.1), r1: X(1.7) });
      k.add({ type: 'capsule', name: 'shin', underlay: true, mat: pal.skin, shade: 'cyl', a: kn, b: ank, r: X(1.7), r1: X(1.3) });
      k.add({ type: 'ellipse', name: 'boot', underlay: true, mat: pal.leather, shade: 'flat', band: 1, cx: baseCx + s * X(3.1) + (back ? 0 : -X(0.6)), cy: foot - Y(0.9) + lift, rx: X(2.2), ry: Y(1.4) });
    });
    // a short hide kilt over the hips, its hem cut in tabs
    k.shape('kilt', pal.leather, [[0, waist - Y(0.6)], [4.6, waist - Y(0.6)], [5.4, waist + Y(3.6)], [0, waist + Y(4)]], { shade: 'flat', band: 1 });
    // a V torso: the trapezius raised into a forward hunch, broad round shoulders, a deep chest, narrowing to the waist
    k.shape('torso', pal.skin, [[0, shoulder - Y(0.5)], [2.6, shoulder - Y(1.2)], [5.4, shoulder], [6.8, shoulder + Y(1.8)], [6, shoulder + Y(4.6)], [4.4, waist - Y(0.4)], [0, waist]], { round: X(2.5) });
    k.add({ type: 'rect', name: 'belt', x: cx - X(4.8), y: waist - Y(1.2), w: X(9.6), h: Y(1.6), mat: pal.leather, shade: 'flat', band: 2 });
    // an arm: a round deltoid, the elbow bent outward, a leather bracer on the forearm, a fist
    const arm = (side, hx, hy) => {
      const out = [], sx = cx + side * X(5.6), sy = shoulder + Y(0.9), ex = cx + side * X(8.2), ey = (sy + hy) / 2 + Y(0.2), r = X(1.7);
      out.push({ type: 'ellipse', name: 'deltoid', underlay: true, mat: pal.skin, shade: 'sphere', cx: sx + side * X(0.4), cy: sy + Y(0.4), rx: X(2.2), ry: Y(2.3) });
      out.push({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.skin, shade: 'cyl', a: [sx + side * X(0.6), sy + Y(1.2)], b: [ex, ey], r, r1: r * 0.85 });
      out.push({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.skin, shade: 'cyl', a: [ex, ey], b: [hx, hy], r: r * 0.95, r1: r * 0.75 });
      const bu = 0.45, bv = 0.85, bx = (f, g) => [ex + (hx - ex) * f, ey + (hy - ey) * f];
      out.push({ type: 'capsule', name: 'bracer', mat: pal.leather, shade: 'cyl', a: bx(bu), b: bx(bv), r: r * 0.85, r1: r * 0.78 });
      out.push({ type: 'circle', name: 'fist', cx: hx, cy: hy, r: X(1.4), mat: pal.skin, shade: 'sphere' });
      return out;
    };
    // the cleaver: a grip, a short guard, and a broad heavy blade squared off at a clipped point, angled down and out
    // the wrist per attack frame: the blade up and back in the wind-up, up through the swing, down-forward at contact
    const wrist = k.state === 'attack' ? [45, 77, 37, 0][(ctx.logical ?? ctx.frame) % 4] : 0;
    const sword = (side, hx, hy) => {
      const tip = [hx + side * X(7.2), foot - Y(1.8)], dx = tip[0] - hx, dy = tip[1] - hy, n = Math.hypot(dx, dy);
      const ux = dx / n, uy = dy / n, px = -uy * side, py = ux * side, at = (d, w) => [hx + ux * d + px * w, hy + uy * d + py * w];
      return [{ type: 'group', name: 'sword', rotate: -side * wrist, origin: [hx, hy], children: [
        { type: 'capsule', name: 'grip', underlay: true, mat: pal.leather, shade: 'cyl', a: at(-Y(1.4), 0), b: at(Y(1), 0), r: X(0.7) },
        { type: 'capsule', name: 'guard', underlay: true, mat: pal.metal, shade: 'flat', band: 1, a: at(Y(1.6), -X(2.2)), b: at(Y(1.6), X(2.2)), r: X(0.7) },
        // a broad cleaver: straight back, the edge swelling wide toward a squared, clipped point
        { type: 'path', name: 'blade', underlay: true, mat: pal.metal, shade: 'flat', band: 1, d: k.smooth([at(Y(2), -X(1.3)), at(Y(2), X(1.5)), at(n * 0.5, X(2.4)), at(n * 0.86, X(3.3)), at(n * 1.02, X(2.6)), at(n * 1.02, -X(1.3)), at(n * 0.5, -X(1.3))]) },
      ] }];
    };
    const offSide = back ? -1 : 1, mainSide = -offSide;
    k.off(() => arm(offSide, cx + offSide * X(7), waist + Y(0.2)).forEach(n => k.add(n)));
    // the head sits low and forward on a thick neck: a hunch
    const hy = headY + Y(1.3), hx = cx + t * 1.6;
    k.add({ type: 'capsule', name: 'neck', mat: pal.skin, shade: 'cyl', a: [hx, hy + Y(1.6)], b: [cx, shoulder + Y(0.6)], r: X(2.3) });
    // small pointed ears swept back and up, tight to the skull (drawn first: the skull covers their roots)
    for (const s2 of [-1, 1]) {
      const ex0 = hx + s2 * X(3);
      k.add({ type: 'path', name: 'ear', underlay: true, mat: pal.skin, shade: 'flat', band: 1, d: k.smooth([[ex0, hy - Y(0.6)], [ex0 + s2 * X(2.1), hy - Y(2.6)], [ex0 + s2 * X(0.5), hy + Y(0.9)]]) });
    }
    // a low, flat skull widening into a broad underslung jaw pushed toward the facing
    const jx = back ? 0 : t * 0.8;
    k.add({ type: 'path', name: 'head', underlay: true, mat: pal.skin, shade: 'sphere', d: k.smooth([[hx, hy - Y(3.5)], [hx + X(2.9), hy - Y(3.1)], [hx + X(3.3), hy - Y(0.4)], [hx + jx + X(3.9), hy + Y(2.3)], [hx + jx + X(3.3), hy + Y(4.2)], [hx + jx - X(3.5), hy + Y(4.2)], [hx + jx - X(4.1), hy + Y(2.3)], [hx - X(3.3), hy - Y(0.4)], [hx - X(2.9), hy - Y(3.1)]]) });
    if (!back) {
      // the heavy brow: a lit shelf jutting past the skull's sides, the eyes sunk in a shadowed row beneath it
      k.add({ type: 'path', name: 'brow', mat: pal.skin, shade: 'flat', band: 0, d: k.smooth([[hx + t - X(3.6), hy - Y(1.5)], [hx + t + X(3.6), hy - Y(1.5)], [hx + t + X(3.3), hy - Y(0.5)], [hx + t - X(3.3), hy - Y(0.5)]]) });
      k.add({ type: 'rect', name: 'socket', x: Math.round(hx + t - X(2.4)), y: Math.round(hy), w: Math.round(X(4.8)) + 1, h: 1, mat: pal.skin, shade: 'flat', band: 2 });
      for (const e of [-1.4, 1.4]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + t + X(e)), y: Math.round(hy), w: 1, h: 1, color: 'accent.1' });
      // the mouth line and two tusks rising over the upper lip
      k.add({ type: 'rect', name: 'mouth', x: Math.round(hx + jx - X(1.6)), y: Math.round(hy + Y(2.7)), w: Math.round(X(3.2)) + 1, h: 1, color: 'outline' });
      for (const s2 of [-1, 1]) k.add({ type: 'rect', name: 'tusk', x: Math.round(hx + jx + s2 * X(2.1)), y: Math.round(hy + Y(1.8)), w: 1, h: 2, mat: pal.stone, shade: 'flat', band: 0 });
    }
    if (!back) {
      k.main(() => { const [hx2, hy2] = handRest(k, -1); arm(-1, hx2, hy2).forEach(n => k.add(n)); sword(-1, hx2, hy2).forEach(n => k.add(n)); });
    } else {
      const [hx2, hy2] = handRest(k, 1);
      k.add({ type: 'group', name: 'main-hand', rotate: -P.main, origin: k.offShoulder, children: [...arm(1, hx2, hy2), ...sword(1, hx2, hy2)] });
    }
    Object.assign(marks, { back, cx, waist, shoulder, X, Y, mainSide });
  }, { height: H, proc: p => {
    const { back, cx, waist, shoulder, X, Y } = marks, r = Math.round;
    // ambient occlusion where the arms, kilt and belt meet the body (rim light and material noise were tried and
    // dropped: they left stray single pixels at this size)
    p = p.add('ao', { part: ['torso', 'thigh', 'kilt'] });
    // a leather baldric from the off shoulder across the chest (or back) to the sword hip
    const s = back ? -1 : 1, y0 = shoulder + Y(0.4), y1 = waist - Y(1.4);
    p = p.add('decal', { name: 'baldric', part: 'torso', mat: 'leather', band: 1, shape: { type: 'poly', pts: [[cx + s * X(4.6), y0], [cx + s * X(2.6), y0], [cx - s * X(4.4), y1], [cx - s * X(2.2), y1]] } });
    // belt studs (not in the swing, where the arm covers the belt's ends) and a metal buckle
    if (ctx.state !== 'attack') p = p.add('decal', { name: 'studs', part: 'belt', mat: 'metal', band: 1, shape: [-3.6, 3.6].map(dx => ({ type: 'rect', x: r(cx + X(dx)), y: r(waist - Y(0.8)), w: 1, h: 1 })) });
    if (!back) {
      p = p.add('decal', { name: 'buckle', part: 'belt', mat: 'metal', band: 0, shape: { type: 'rect', x: r(cx - X(0.6)), y: r(waist - Y(1)), w: 2, h: 1 } });
      // an old scar across the chest on the off side
      p = p.add('decal', { name: 'scar', part: 'torso', mat: 'skin', band: 0, shape: { type: 'rect', x: r(cx + X(1.4)), y: r(shoulder + Y(3.4)), w: 2, h: 1 } });
    }
    return p;
  } });
}
export const anchors = ctx => {
  const a = bipedAnchors(ctx, { height: H, headDy: 0.6, eyes: 1.5, hand: L => handRest(L, -1) });
  if (ctx.facing === 'n' || ctx.facing === 'w') {
    // from behind the sword is in the hand on the screen's right, turned the other way by the swing
    const [w] = ctx.size, u = (H * 16) / 28.8, P = pose(ctx), cx = w / 2 + P.lean * Math.max(1, Math.round(u)), foot = ctx.size[1] - 2, up = P.bob * Math.max(1, Math.round(u));
    const Lo = { cx, X: v => v * u, Y: v => v * u, waist: foot - 13 * u + up };
    const p = rotPt(handRest(Lo, 1), [cx + 5 * u, foot - 19.8 * u + up], -P.main), px = Math.round(p[0]);
    a.hand = [ctx.facing === 'n' ? w - 1 - px : px, Math.round(p[1])];
  }
  return a;
};
