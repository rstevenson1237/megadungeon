// base.v8: the same source as base.v7, recorded under Robert's choice (2026-11-26 14:40 UTC: Robert chose 'Approve 6, keep old sorcerer' on the wave 4 card: ship base.v7).
// class-thief base.v7 (x1) DECORATION on the shape Robert approved (base.v6, 2026-11-21): the silhouette is kept, every
// change sits inside the outer line. The one decorated pass, acting on the reviewer notes on the outline:
//  - the short cloak is a darker step than the hood (a two-step leather ramp, mostly the dark step, shaded as a cylinder); from
//    behind its hem is ragged and split (decals: notches and a split up from the point, where the dark cloth behind shows through), and the
//    hood keeps the full leather ramp so it stands lighter than the cloak;
//  - the hood gets a dark rim round the face opening and along the underside of its point, so it reads as a hood, not hair;
//  - the daggers: blades in mid steel with a bright edge line along the cutting side, the cross-guard a dark steel step;
//  - the jerkin is lit dark cloth (a two-step cloth ramp, shaded) instead of a flat fill;
//  - proc: material noise on the jerkin, cloak and legs (not the hood, where a speck read as an eye from behind), AO on the jerkin and cloak, rim light on the hood and cloak's lit edge.
//
// class-thief base.v6 (u1, from base.v4, the version the user saw) — SHAPE DRAFT for Robert's art redo (wave 4): "Darken
// the torso to cloth or leather so it no longer reads as bare skin; its own thief silhouette (hood, short cloak, daggers)
// apart from the casters". ONE change, the dress and the gear: the leather jerkin and hose (whose lit step matched the skin) are
// now dark cloth; the cap, scarf and loot sack give way to a close leather hood with a pointed tail falling
// back, a short leather cloak slung over the left shoulder (to the hip, open on the right side so the dagger arm shows;
// from behind it spans the shoulders and narrows to a point below the belt, the hood's tail past the left shoulder, so
// the back view has its own silhouette), and
// daggers: a short dagger held point-up and forward in the right hand and a second one sheathed across the belt.
// Silhouette and form only: flat materials, no proc layers, no finish. Body, frame size, anchors and animation unchanged.
//
// class-thief base.v4 (r4) — the doublet's lit side one leather step lighter; a domed cap crown.
// base.v3 (r3) — the loot sack as a drooping teardrop over the left shoulder.
// base.v2 (r2) — a short jerkin pinched at the waist under a shoulder capelet with the hood fallen behind.
// base.v1 (r1) — the Thief on the shared player body (art/lib/person.v1.js).
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-thief', pass: 'x1', notes: 'decorated: darker ragged cloak, dark-rimmed hood, edged daggers, proc noise/AO/rim; shape from base.v6: dark cloth jerkin, pointed leather hood, short cloak over the left shoulder, dagger in hand and one at the belt', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, L, R } = k;
    const hy = headY + Y(0.5);
    const cloakMat = [pal.leather[1], pal.leather[2], pal.leather[2]], jerkinMat = [pal.cloth[1], pal.cloth[2]];
    // from behind: the short cloak over the back (worn, so drawn over the body) with a pointed hem, the hood's tail out past the left shoulder
    k.worn(() => {
      if (!k.back) return;
      k.add({ type: 'path', name: 'cloak', underlay: true, mat: cloakMat, shade: 'cyl', round: X(1), d: k.smooth([[cx - X(3), shoulder - Y(1.6)], [cx + X(3.4), shoulder - Y(1.6)], [cx + X(6), shoulder + Y(0.4)], [cx + X(5.6), shoulder + Y(2)], [cx + X(4.4), waist - Y(1)], [cx + X(0.6), waist + Y(3.4)], [cx - X(3.6), waist - Y(1.4)], [cx - X(5.4), shoulder + Y(1.8)], [cx - X(5.6), shoulder + Y(0.2)]]) });
      k.add({ type: 'tube', name: 'hood-tail', mat: pal.leather, shade: 'flat', band: 2, pts: [[cx + X(3), hy - Y(2)], [cx + X(6.4), hy + Y(1)], [cx + X(6.6), shoulder + Y(3)]], w: X(2.2), w1: X(1), underlay: true });
    });
    k.legs(pal.cloth, 2.5, 1.5); k.boots(pal.leather);
    // the jerkin, dark cloth: broad shoulders, pinched waist, a short skirt below the belt
    k.shape('jerkin', jerkinMat, [[0, shoulder - Y(0.5)], [4.6, shoulder + Y(0.3)], [4.4, shoulder + Y(3)], [2.9, waist - Y(1)], [2.7, waist], [3.5, waist + Y(2.6)], [0, waist + Y(3)]], { shade: 'normal' });
    k.add({ type: 'rect', name: 'belt', x: cx - X(3), y: waist - Y(0.2), w: X(6), h: Y(1.2), mat: pal.leather, shade: 'flat', band: 2 });
    // the second dagger, sheathed across the belt, its hilt jutting out past the right hip (viewer's left)
    k.pole(pal.leather, cx - X(6), waist - Y(0.6), cx + X(2), waist + Y(0.8), 0.7, 'belt-sheath');
    k.pole(pal.metal, cx - X(7.6), waist - Y(1), cx - X(5.8), waist - Y(0.6), 0.6, 'belt-hilt');
    k.add({ type: 'rect', name: 'belt-hilt-edge', x: Math.round(cx - X(7.4)), y: Math.round(waist - Y(1.2)), w: 2, h: 1, mat: pal.metal, shade: 'flat', band: 0 });
    k.neck();
    k.head(hy, { wide: 3.1, crown: 4.4, jaw: 1.5, chin: 4.2, point: 0.5, eyes: 1.7, hair: pal.leather });
    // the hood: close round the head, open at the face from the front, its pointed tail falling back to the viewer's right
    k.add({ type: 'path', name: 'hood', underlay: true, mat: pal.leather, shade: 'normal', round: X(2), d: k.back
      ? k.smooth([[cx - X(3.8), hy + Y(2.8)], [cx - X(4.2), hy - Y(2.2)], [cx - X(1.6), hy - Y(5.4)], [cx + X(2.2), hy - Y(5.2)], [cx + X(5.4), hy - Y(3.4)], [cx + X(7), hy - Y(1)], [cx + X(4.2), hy + Y(0.4)], [cx + X(3.8), hy + Y(2.8)], [cx, hy + Y(3.6)]])
      : `M${cx - X(3.6)} ${hy + Y(2.6)} Q${cx - X(4.4)} ${hy - Y(2)} ${cx - X(1.8)} ${hy - Y(5.2)} Q${cx + X(2.4)} ${hy - Y(5.4)} ${cx + X(5.2)} ${hy - Y(3.2)} Q${cx + X(7.4)} ${hy - Y(1)} ${cx + X(6.6)} ${hy + Y(0.4)} Q${cx + X(4.6)} ${hy - Y(0.4)} ${cx + X(4)} ${hy + Y(1)} L${cx + X(3.8)} ${hy + Y(2.8)} L${cx + X(2.4)} ${hy + Y(1.2)} Q${cx + X(2.4)} ${hy - Y(2.6)} ${cx} ${hy - Y(2.8)} Q${cx - X(2.6)} ${hy - Y(2.6)} ${cx - X(2.4)} ${hy + Y(1.2)} Z` });
    k.off(() => k.arm(1, pal.cloth, R - X(2.2), waist - Y(0.5), { glove: pal.leather }));
    // from the front: the short cloak hangs from the left shoulder (viewer's right) to the hip, the right side open
    k.front(() => k.add({ type: 'path', name: 'cloak', underlay: true, mat: cloakMat, shade: 'cyl', round: X(2), d: k.smooth([[cx + X(0.5), shoulder - Y(1.2)], [cx + X(4.6), shoulder - Y(1)], [cx + X(6.6), shoulder + Y(2.4)], [cx + X(7.2), waist + Y(2.4)], [cx + X(4.4), waist + Y(1.4)], [cx + X(2.6), waist - Y(2)], [cx + X(1.6), shoulder + Y(2)]]) }));
    k.main(() => {
      k.arm(-1, pal.cloth, L + X(1.5), waist - Y(1), { glove: pal.leather });
      // the dagger held forward, point up: a short blade over a cross-guard
      const bladeD = `M${L + X(0.6)} ${waist - Y(1.2)} L${L - X(2.6)} ${waist - Y(4.6)} L${L - X(3.4)} ${waist - Y(6)} L${L - X(2)} ${waist - Y(5.4)} L${L + X(1.8)} ${waist - Y(2.2)} Z`;
      k.add({ type: 'path', name: 'dagger', underlay: true, mat: pal.metal, shade: 'flat', band: 1, d: bladeD });
      // the blade's bright cutting edge, along its upper side to the point
      k.add({ type: 'group', name: 'dagger-edge', clip: { type: 'path', d: bladeD }, children: [{ type: 'path', name: 'dagger-edge', mat: pal.metal, shade: 'flat', band: 0, d: `M${L + X(1.2)} ${waist - Y(2)} L${L - X(1.9)} ${waist - Y(5.2)} L${L - X(3.2)} ${waist - Y(5.9)} L${L - X(1.6)} ${waist - Y(5.6)} L${L + X(1.6)} ${waist - Y(2.4)} Z` }] });
      k.add({ type: 'capsule', name: 'guard', a: [L + X(0.2), waist - Y(0.8)], b: [L + X(2.2), waist - Y(2.6)], r: 0.6, mat: pal.metal, shade: 'flat', band: 2 });
    });
  }, { proc: (p, k) => decorate(ctx, p, k) });
}

// the procedural pass and the marks: noise, AO and rim light, the hood's dark rim, the cloak's ragged split hem
function decorate(ctx, p, k) {
  const { X, Y, cx, waist, headY, back } = k, hy = headY + Y(0.5), seed = ctx.variant ?? 0;
  p = p.add('materialNoise', { part: ['jerkin', 'cloak', 'leg'], amount: 0.1, scale: 2, seed })
    .add('ao', { part: ['jerkin', 'cloak'] })
    .add('rimLight', { part: ['hood', 'cloak'], side: 'lit' });
  if (!back) {
    // the dark rim inside the hood's face opening, and along the underside of its point
    p = p.add('decal', { name: 'hood-rim', part: 'hood', mat: 'leather', band: 2, shape: { type: 'poly', pts: [
      [cx - X(2.4), hy + Y(1.4)], [cx - X(2.5), hy - Y(1)], [cx - X(1.6), hy - Y(2.6)], [cx, hy - Y(3)], [cx + X(1.6), hy - Y(2.6)], [cx + X(2.5), hy - Y(1)], [cx + X(2.6), hy + Y(1.4)],
      [cx + X(3.5), hy + Y(1.4)], [cx + X(3.4), hy - Y(1.4)], [cx + X(2.3), hy - Y(3.4)], [cx, hy - Y(4)], [cx - X(2.3), hy - Y(3.4)], [cx - X(3.4), hy - Y(1.4)], [cx - X(3.4), hy + Y(1.4)]] } });
    p = p.add('decal', { name: 'hood-point', part: 'hood', mat: 'leather', band: 2, shape: { type: 'poly', pts: [
      [cx + X(3.8), hy + Y(1.6)], [cx + X(4.4), hy - Y(0.4)], [cx + X(5.6), hy - Y(0.4)], [cx + X(7.4), hy + Y(0.6)], [cx + X(7.4), hy - Y(1.2)], [cx + X(5.4), hy - Y(1.4)], [cx + X(4), hy - Y(1.2)], [cx + X(3.2), hy + Y(1.6)]] } });
    return p;
  }
  // from behind: the cloak's hem notched and split
  const a = [cx - X(3.6), waist - Y(1.4)], tip = [cx + X(0.6), waist + Y(3.4)], b = [cx + X(4.4), waist - Y(1)];
  const lerp = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
  const teeth = [];
  for (const [u, v] of [[a, tip], [tip, b]]) for (let i = 0; i < 3; i++) {
    const t0 = i / 3, tm = (i + 0.5) / 3, t1 = (i + 1) / 3, m = lerp(u, v, tm);
    teeth.push([...lerp(u, v, t0).map((c, j) => c + (j ? Y(0.6) : 0)), m[0], m[1] - Y(2.6), ...lerp(u, v, t1).map((c, j) => c + (j ? Y(0.6) : 0))]);
  }
  const shapes = teeth.map(t => ({ type: 'poly', pts: [[t[0], t[1]], [t[2], t[3]], [t[4], t[5]]] }));
  shapes.push({ type: 'poly', pts: [[tip[0] - X(0.6), tip[1] + Y(0.6)], [tip[0] - X(0.3), tip[1] - Y(5.5)], [tip[0] + X(0.3), tip[1] - Y(5.5)], [tip[0] + X(0.6), tip[1] + Y(0.6)]] });
  return p.add('decal', { name: 'cloak-hem', part: 'cloak', mat: 'cloth', band: 1, shape: shapes });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.7, headDy: 0.5, hand: L => [L.L + L.X(1.5), L.waist - L.Y(1)] });
