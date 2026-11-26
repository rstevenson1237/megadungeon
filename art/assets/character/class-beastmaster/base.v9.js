// base.v9: the same source as base.v8, recorded under Robert's choice (2026-11-26 14:40 UTC: Robert chose 'Approve 6, keep old sorcerer' on the wave 4 card: ship base.v8).
// class-beastmaster base.v8 (x1 retry) — from base.v7 (blind 6), on base.v6's approved silhouette. One fix: make the class read
// at 1x, per the blind note and the own reviewer's notes:
// - the hawk is nameable: a dark cap with a pale face patch and one dark eye, a pale beak that hooks down and points out,
//   a flat mid-blue body with a big pale breast, the folded wing a dark wedge with a thin light leading edge;
// - a fur mantle (light fur step) over the shoulders with a ragged, shaded lower edge; the vest below it darkens at the
//   sides and tapers into the waist; vest and legs lit from the top-left (linear), not pillow-shaded;
// - a neck: a darker skin step under a narrower jaw; the braid one step darker than the mantle so they part by value;
// - the spear shaft one step lighter with a light top-left edge, so it holds on dark floors.
// base.v7 header follows.
// class-beastmaster base.v7 (x1, DECORATED) — from base.v6, the shape Robert approved on 2026-11-21. Same silhouette;
// this pass decorates it, with the shape reviewer's notes first:
// - the hawk has its own cool ramp (cloth: blue-grey back, wing and tail) instead of the hair/leather ramps, a pale
//   breast (skin.0) with dark streaks, a light folded-wing edge (cloth.0), barred tail, a pale hooked beak and a dark
//   perch line (outline) between its feet and the gauntlet, with pale talons gripping it;
// - the head reads bare: the hair is a close crop on the back of the crown only (hair.1), so scalp and brow show, with a
//   dark brow line over the eyes; the braid is the lighter hair step (hair.0) with leather ties;
// - the fur trim at collar and hem is the light fur step (hair.0) with a darker tuft noise.
// Materials shaded: vest normal with noise and rim light, limbs cyl, head and boots sphere, spear head bevel, belt buckle.
// base.v6 header (u1): bare head with a braid, fur-trimmed leather vest, spear, a big hawk on the raised forearm.
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-beastmaster', pass: 'x1', notes: 'x1 retry: nameable hawk (cap, pale face, eye, hooked beak, pale breast, dark wing wedge); ragged fur mantle; neck shadow; top-left lit vest and legs; lighter spear shaft', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, headY, knee, foot, L, R, P, back } = k;
    const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
    k.worn(() => k.add({ type: 'arc', name: 'slung-bow', underlay: true, cx: cx - X(4), cy: shoulder + Y(2), r: X(8), w: X(1.1), a0: -60, a1: 40, mat: pal.leather, shade: 'cyl' }));
    // legs bent at the knee: thigh from the hip out to the knee, shin back in to the boot
    P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1, kx = (cx + baseCx) / 2 + s * X(2.6), ky = knee + dy * 0.5;
      k.add({ type: 'capsule', name: 'thigh', underlay: true, mat: pal.cloth, shade: 'linear', a: [cx + s * X(1.8), waist], b: [kx, ky], r: X(1.7), r1: X(1.4) });
      k.add({ type: 'capsule', name: 'shin', underlay: true, mat: pal.cloth, shade: 'linear', a: [kx, ky], b: [baseCx + s * X(2.4), foot - Y(1.5) + dy], r: X(1.3), r1: X(1.1) });
      k.add({ type: 'circle', name: 'kneecap', cx: kx, cy: ky, r: X(1.4), mat: pal.cloth, shade: 'sphere' });
    });
    P.feet.forEach((dy, i) => k.add({ type: 'ellipse', name: 'boot', cx: baseCx + (i ? 1 : -1) * X(2.8), cy: foot - Y(1) + dy, rx: X(2), ry: Y(1.4), mat: pal.leather, shade: 'sphere' }));
    k.add({ type: 'capsule', name: 'neck', underlay: true, mat: pal.skin, shade: 'cyl', a: [cx, headY + Y(2.5)], b: [cx, shoulder + Y(0.5)], r: X(1.2) });
    // the leather vest: shoulders, a cinched waist, a short skirt to mid-thigh
    const vestSide = [[0, shoulder - Y(0.4)], [3.6, shoulder - Y(0.2)], [5, shoulder + Y(1.8)], [4.4, shoulder + Y(4.6)], [3.4, waist], [4.2, waist + Y(2.4)], [0, waist + Y(2.8)]];
    k.shape('vest', pal.leather, vestSide, { shade: 'flat', band: 1 }); // mid leather, flat: the light comes from the top-left, the shadow sides below
    // the vest's sides in shadow down to the waist, so the torso tapers: the vest less a narrower copy of itself
    k.add({ type: 'intersect', name: 'vest-side', color: 'leather.2', shapes: [
      { type: 'subtract', shapes: [{ type: 'path', d: k.sym(vestSide) }, { type: 'path', d: k.sym(vestSide.map(([dx, y]) => [Math.max(0, dx - 1), y])) }] },
      { type: 'rect', x: 0, y: Math.round(shoulder + Y(3)), w: Math.round(X(32)), h: Math.round(waist - shoulder - Y(2.4)) },
    ] });
    k.add({ type: 'rect', name: 'belt', x: Math.round(cx - X(3.6)), y: Math.round(waist - Y(0.6)), w: Math.round(X(7.2)), h: 1, mat: pal.leather, shade: 'flat', band: 2 });
    k.front(() => k.add({ type: 'rect', name: 'vest-lacing', x: Math.round(cx), y: Math.round(shoulder + Y(2.6)), w: 1, h: Math.round(Y(4.6)), color: 'leather.2' }));
    // a fur mantle over the shoulders: the same top as the old ruff, a ragged lower edge in the darker fur step under
    // the light fur, so it reads as a pelt laid over the leather
    const mantleTop = [[cx - X(5.4), shoulder + Y(1.2)], [cx - X(4), shoulder - Y(1.4)], [cx, shoulder - Y(0.6)], [cx + X(4), shoulder - Y(1.4)], [cx + X(5.4), shoulder + Y(1.2)]];
    const rag = (dy, inset) => [[cx + X(5.2 - inset), shoulder + Y(2.6 + dy)], [cx + X(3.9), shoulder + Y(4.2 + dy)], [cx + X(2.8), shoulder + Y(3.2 + dy)], [cx + X(1.6), shoulder + Y(4.6 + dy)], [cx + X(0.4), shoulder + Y(3.4 + dy)], [cx - X(0.8), shoulder + Y(4.8 + dy)], [cx - X(2), shoulder + Y(3.4 + dy)], [cx - X(3.2), shoulder + Y(4.4 + dy)], [cx - X(4.3), shoulder + Y(3.2 + dy)], [cx - X(5.2 - inset), shoulder + Y(2.6 + dy)]];
    // kept inside the approved outline: the old ruff's smoothed shape plus the vest
    const furClip = { type: 'union', shapes: [{ type: 'path', d: k.smooth([...mantleTop, [cx + X(2.6), shoulder + Y(2.4)], [cx, shoulder + Y(1.4)], [cx - X(2.6), shoulder + Y(2.4)]]) }, { type: 'path', d: k.sym(vestSide) }] };
    k.add({ type: 'intersect', name: 'fur-collar', underlay: true, color: 'hair.1', shapes: [furClip, { type: 'poly', pts: [...mantleTop, ...rag(0, 0)] }] });
    k.add({ type: 'intersect', name: 'fur-mantle', color: 'hair.0', shapes: [furClip, { type: 'poly', pts: [[cx - X(5.4), shoulder + Y(1.2)], [cx - X(4), shoulder - Y(1.4)], [cx, shoulder - Y(0.6)], [cx + X(4), shoulder - Y(1.4)], [cx + X(4.6), shoulder + Y(0.6)], ...rag(-1.1, 0.8)] }] });
    for (const fx of [-3.6, -1.8, 0, 1.8, 3.6]) k.add({ type: 'poly', name: 'fur-hem', ...flat(pal.hair, 0), pts: [[cx + X(fx - 1.1), waist + Y(2)], [cx + X(fx), waist + Y(3.9)], [cx + X(fx + 1.1), waist + Y(2)]] });
    // the bare head: skin all over, a close crop only on the back of the crown (no helm, no hood)
    k.head(headY, { wide: 3.2, crown: 4.4, jaw: 1.6, chin: 4.2, point: 0.25, eyes: 1.8, hair: false });
    k.front(() => {
      k.add({ type: 'ellipse', name: 'face', cx: cx - 1, cy: headY + Y(1.2), rx: X(2.4), ry: Y(3), ...flat(pal.skin, 1) });
      for (const e of [-1, 1]) {
        const ex = Math.round(cx - 1 + e * X(1.8));
        k.add({ type: 'rect', name: 'brow', x: e < 0 ? ex - 1 : ex, y: Math.round(headY) - 1, w: 2, h: 1, color: 'skin.2' });
        k.add({ type: 'rect', name: 'eye', x: ex, y: Math.round(headY), w: 1, h: 1, color: 'outline' });
      }
      k.add({ type: 'rect', name: 'neck-shadow', x: Math.round(cx - X(1.2)), y: Math.round(headY + Y(4.4)), w: Math.round(X(2.4)), h: 1, color: 'skin.2' });
      k.add({ type: 'rect', name: 'nose', x: Math.round(cx - 1), y: Math.round(headY + Y(1)), w: 1, h: 1, color: 'skin.2' });
    });
    // the close crop: from the front a cap over the crown with the hairline well back, so the scalp's front and the brow
    // show; from behind it covers the crown down to the braid
    k.front(() => {
      k.add({ type: 'path', name: 'hair', underlay: true, mat: pal.hair, shade: 'flat', band: 1, d: k.smooth([[cx, headY - Y(4.9)], [cx + X(3.3), headY - Y(3.8)], [cx + X(3.4), headY - Y(1.2)], [cx + X(1.5), headY - Y(2.8)], [cx - X(1.5), headY - Y(2.8)], [cx - X(3.4), headY - Y(0.6)], [cx - X(3.3), headY - Y(3.8)]]) });
      k.add({ type: 'ellipse', name: 'scalp', cx: cx - 0.5, cy: headY - Y(2.1), rx: X(2.3), ry: Y(2.1), ...flat(pal.skin, 1) });
      k.add({ type: 'rect', name: 'scalp-shine', x: Math.round(cx - X(2)), y: Math.round(headY - Y(3.2)), w: 2, h: 1, color: 'skin.0' });
    });
    k.rear(() => k.add({ type: 'path', name: 'hair', mat: pal.hair, shade: 'flat', band: 1, d: k.smooth([[cx, headY - Y(4.3)], [cx + X(3), headY - Y(3.4)], [cx + X(2.8), headY - Y(0.6)], [cx, headY + Y(0.6)], [cx - X(2.8), headY - Y(0.6)], [cx - X(3), headY - Y(3.4)]]) }));
    // one thick braid in the light hair step: over the right shoulder in front (on the viewer's left), down the back from behind
    const braid = back ? [[cx + X(0.4), headY + Y(1)], [cx + X(1.2), waist - Y(1)]] : [[cx - X(3.2), headY + Y(0.5)], [cx - X(4.2), shoulder + Y(4.5)]];
    k.add({ type: 'capsule', name: 'braid', underlay: true, ...flat(pal.hair, 1), a: braid[0], b: braid[1], r: X(1.1), r1: X(0.8) });
    for (let t = 0.3; t < 1; t += 0.3) k.add({ type: 'rect', name: 'braid-tie', x: Math.round(braid[0][0] + (braid[1][0] - braid[0][0]) * t) - 1, y: Math.round(braid[0][1] + (braid[1][1] - braid[0][1]) * t), w: 2, h: 1, color: 'hair.0' });
    k.add({ type: 'circle', name: 'braid-tuft', cx: braid[1][0], cy: braid[1][1] + Y(1), r: X(1), ...flat(pal.hair, 1) });
    k.off(() => {
      // the left forearm raised level beside the head, elbow out, in a leather gauntlet; the hawk on it
      const hx = R + X(1.5), hy = shoulder + Y(0.8);
      const sx = cx + X(5), sy = shoulder + Y(1.2), ex = R + X(2.5), ey = shoulder + Y(5.6);
      k.add({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.skin, shade: 'cyl', a: [sx, sy], b: [ex, ey], r: X(1.4), r1: X(1.3) });
      k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.leather, shade: 'cyl', a: [ex, ey], b: [hx, hy], r: X(1.5), r1: X(1.4) });
      k.add({ type: 'circle', name: 'elbow', cx: ex, cy: ey, r: X(1.4), mat: pal.skin, shade: 'sphere' });
      k.add({ type: 'circle', name: 'fist', cx: hx, cy: hy, r: X(1.3), mat: pal.leather, shade: 'sphere' });
      // the hawk, upright on the fist, in the cool cloth ramp: a barred tail hanging behind the fist, a teardrop body with
      // a pale streaked breast, one wing folded down the side with a light edge, a round head with a pale hooked beak
      const bx = hx - X(0.2), by = hy - Y(1);
      const turn = back ? -1 : 1; // the head turned out, away from the body (toward the body from behind)
      k.add({ type: 'poly', name: 'hawk-tail', underlay: true, ...flat(pal.cloth, 1), pts: [[bx - X(1.2), by - Y(0.5)], [bx + X(1.6), by - Y(0.5)], [bx + X(1.2), by + Y(5.2)], [bx - X(1), by + Y(5)]] });
      for (const ty of [2.2, 4]) k.add({ type: 'rect', name: 'tail-bar', x: Math.round(bx - X(0.8)), y: Math.round(by + Y(ty)), w: Math.round(X(2.2)), h: 1, color: 'cloth.2' });
      k.add({ type: 'path', name: 'hawk', underlay: true, ...flat(pal.cloth, 1), d: k.smooth([[bx, by - Y(6.8)], [bx + X(2.4), by - Y(4.6)], [bx + X(1.4), by + Y(0.4)], [bx - X(1.6), by + Y(0.2)], [bx - X(2.4), by - Y(4.4)]]) });
      k.add({ type: 'ellipse', name: 'breast', cx: bx - X(0.5) * turn, cy: by - Y(3), rx: X(1.5), ry: Y(2.6), ...flat(back ? pal.cloth : pal.skin, back ? 1 : 0) });
            const wingD = k.smooth([[bx + X(1.2) * turn, by - Y(6)], [bx + X(4.6) * turn, by - Y(4.4)], [bx + X(5) * turn, by + Y(0.6)], [bx + X(3) * turn, by - Y(1)], [bx + X(1.4) * turn, by - Y(1.2)]]);
      k.add({ type: 'path', name: 'hawk-wing', underlay: true, ...flat(pal.cloth, 2), d: wingD });
      // the folded wing's leading edge, light, along its top and down the outside, kept inside the wing
      k.add({ type: 'intersect', name: 'wing-edge', color: 'cloth.0', shapes: [
        { type: 'path', d: wingD },
        { type: 'poly', pts: [[bx + X(1.6) * turn, by - Y(6.4)], [bx + X(5.4) * turn, by - Y(4.8)], [bx + X(5.6) * turn, by - Y(2.2)], [bx + X(4.6) * turn, by - Y(2.6)], [bx + X(1.6) * turn, by - Y(4.2)]] },
      ] });
      // the head: a round dark cap (its own underlay parts it from the body), a pale face patch on the side it turns to with
      // one dark eye in it, and a pale beak pointing out whose tip hooks down a pixel
      const hcx = bx + X(0.3) * turn, hcy = by - Y(7.6);
      k.add({ type: 'circle', name: 'hawk-head', underlay: true, cx: hcx, cy: hcy, r: X(1.9), ...flat(pal.cloth, 2) });
      const hey = Math.round(hcy), ex2 = Math.round(hcx + X(0.8) * turn);
      if (!back) {
        k.add({ type: 'intersect', name: 'hawk-face', color: 'skin.0', shapes: [{ type: 'circle', cx: hcx, cy: hcy, r: X(2.2) }, { type: 'rect', x: ex2 - 1, y: hey, w: 3, h: 2 }] });
        k.add({ type: 'rect', name: 'hawk-eye', x: ex2, y: hey, w: 1, h: 1, color: 'outline' });
      } else {
        k.add({ type: 'rect', name: 'hawk-cap-shine', x: Math.round(hcx - X(0.6)), y: Math.round(hcy - Y(1)), w: 1, h: 1, color: 'cloth.1' });
      }
      const kx = Math.round(hcx + turn * X(2)), ky = hey;
      k.add({ type: 'rect', name: 'beak', x: turn > 0 ? kx : kx - 1, y: ky, w: 2, h: 1, color: 'hair.0' });
      k.add({ type: 'rect', name: 'beak-hook', x: turn > 0 ? kx + 1 : kx - 1, y: ky + 1, w: 1, h: 1, color: 'hair.0' });
      // a dark perch line between the hawk's feet and the gauntlet, the pale talons gripping over it
      k.add({ type: 'intersect', name: 'perch-line', color: 'outline', shapes: [
        { type: 'circle', cx: hx, cy: hy, r: X(1.3) },
        { type: 'rect', x: Math.round(bx - X(1.6)), y: Math.round(hy - Y(1.2)), w: Math.round(X(3.4)), h: 1 },
      ] });
      for (const tx of [-0.8, 0.8]) k.add({ type: 'rect', name: 'talon', x: Math.round(bx + X(tx)), y: Math.round(hy - Y(1.6)), w: 1, h: 1, color: 'hair.0' });
    });
    k.main(() => {
      const shaft = k.pole(pal.leather, L, foot - Y(2), L - X(0.8), headY - Y(1), 0.6, 'spear');
      Object.assign(shaft, { shade: 'flat', band: 1 }); // the shaft one step lighter than its old cyl shadow
      k.add({ type: 'path', name: 'spear-head', underlay: true, mat: pal.metal, shade: 'flat', band: 0, d: `M${L - X(2)} ${headY - Y(0.5)} L${L - X(1)} ${headY - Y(5)} L${L} ${headY - Y(0.5)} Z` });
      // a pale binding under the head, so the spear's top reads light on a dark floor
      k.add({ type: 'intersect', name: 'spear-binding', color: 'leather.0', shapes: [{ type: 'capsule', a: [L, foot - Y(2)], b: [L - X(0.8), headY - Y(1)], r: X(0.6) }, { type: 'rect', x: Math.round(L - X(3)), y: Math.round(headY), w: Math.round(X(5)), h: 2 }] });
      k.arm(-1, pal.leather, L + X(0.5), waist - Y(2), { r: 1.4, glove: pal.leather });
    });
  }, {
    proc: (p, k) => p
      .add('materialNoise', { part: ['fur-collar', 'fur-hem'], amount: 0.25, scale: 1, seed: ctx.variant })
      .add('decal', { name: 'belt-buckle', part: 'belt', mat: 'metal', band: 0, shape: { type: 'rect', x: Math.round(k.cx - 1), y: Math.round(k.waist - k.Y(0.6)), w: 2, h: 1 } }),
  });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.8, hand: L => [L.L + L.X(0.5), L.waist - L.Y(2)] });
