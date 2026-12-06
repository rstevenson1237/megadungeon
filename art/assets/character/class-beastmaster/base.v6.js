// class-beastmaster base.v6 (u1, SHAPE DRAFT) — from base.v5, the version Robert saw, his wave 4 redo note: "Drop the
// horned helm (the barbarian's): bare head with a braid, fur-trimmed leather; a big hawk perched on the raised forearm
// that reads at 1x." The eared wolf hood (it read as the barbarian's horned helm) and its snout, cap and wolf eyes are
// gone: a bare head with a close hair cap, a neck, and one thick braid over the right shoulder (down the back from
// behind). The vest is leather with a fur collar and a fur hem. The left forearm is raised level across the body's side
// and a big hawk (about 11 px tall, wings half open, hooked beak) perches on it. The legs bend at the knee. Shape draft:
// silhouette and form only, every part in flat material, no proc layers, no finish, no face paint.
// base.v5 header (x1): the vest, the mantle's fur fringe, the hawk on the raised fist (see base.v5.js for v1-v4).
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-beastmaster', pass: 'u1', notes: 'shape draft: bare head with a braid, fur-trimmed leather vest, spear, a big hawk on the raised forearm, bow on the back', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, headY, knee, foot, L, R, P, back } = k;
    const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
    k.worn(() => k.add({ type: 'arc', name: 'slung-bow', underlay: true, cx: cx - X(4), cy: shoulder + Y(2), r: X(8), w: X(1.1), a0: -60, a1: 40, ...flat(pal.leather, 1) }));
    // legs bent at the knee: thigh from the hip out to the knee, shin back in to the boot
    P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1, kx = (cx + baseCx) / 2 + s * X(2.6), ky = knee + dy * 0.5;
      k.add({ type: 'capsule', name: 'thigh', underlay: true, ...flat(pal.cloth, 1), a: [cx + s * X(1.8), waist], b: [kx, ky], r: X(1.7), r1: X(1.4) });
      k.add({ type: 'capsule', name: 'shin', underlay: true, ...flat(pal.cloth, 1), a: [kx, ky], b: [baseCx + s * X(2.4), foot - Y(1.5) + dy], r: X(1.3), r1: X(1.1) });
      k.add({ type: 'circle', name: 'kneecap', cx: kx, cy: ky, r: X(1.4), ...flat(pal.cloth, 0) });
    });
    P.feet.forEach((dy, i) => k.add({ type: 'ellipse', name: 'boot', cx: baseCx + (i ? 1 : -1) * X(2.8), cy: foot - Y(1) + dy, rx: X(2), ry: Y(1.4), ...flat(pal.hair, 2) }));
    k.add({ type: 'capsule', name: 'neck', underlay: true, ...flat(pal.skin, 1), a: [cx, headY + Y(2.5)], b: [cx, shoulder + Y(0.5)], r: X(1.2) });
    // the leather vest: shoulders, a cinched waist, a short skirt to mid-thigh
    k.shape('vest', pal.leather, [[0, shoulder - Y(0.4)], [3.6, shoulder - Y(0.2)], [5, shoulder + Y(1.8)], [4.4, shoulder + Y(4.6)], [3.4, waist], [4.2, waist + Y(2.4)], [0, waist + Y(2.8)]], { shade: 'flat', band: 1 });
    k.add({ type: 'rect', name: 'belt', x: Math.round(cx - X(3.6)), y: Math.round(waist - Y(0.6)), w: Math.round(X(7.2)), h: 1, color: 'leather.2' });
    // fur trim: a thick ruff round the collar and a ragged band along the hem
    k.add({ type: 'path', name: 'fur-collar', underlay: true, ...flat(pal.hair, 1), d: k.smooth([[cx - X(5.4), shoulder + Y(1.2)], [cx - X(4), shoulder - Y(1.4)], [cx, shoulder - Y(0.6)], [cx + X(4), shoulder - Y(1.4)], [cx + X(5.4), shoulder + Y(1.2)], [cx + X(2.6), shoulder + Y(2.4)], [cx, shoulder + Y(1.4)], [cx - X(2.6), shoulder + Y(2.4)]]) });
    for (const fx of [-3.6, -1.8, 0, 1.8, 3.6]) k.add({ type: 'poly', name: 'fur-hem', ...flat(pal.hair, 1), pts: [[cx + X(fx - 1.1), waist + Y(2)], [cx + X(fx), waist + Y(3.9)], [cx + X(fx + 1.1), waist + Y(2)]] });
    // the bare head with a close hair cap swept back (no helm, no hood)
    k.head(headY, { wide: 3.2, crown: 4.4, jaw: 1.9, chin: 4.2, point: 0.25, eyes: 1.8, hair: pal.hair });
    k.front(() => {
      k.add({ type: 'ellipse', name: 'face', cx: cx - 1, cy: headY + Y(1.2), rx: X(2.4), ry: Y(3), ...flat(pal.skin, 1) });
      for (const e of [-1, 1]) k.add({ type: 'rect', name: 'eye', x: Math.round(cx - 1 + e * X(1.8)), y: Math.round(headY), w: 1, h: 1, color: 'outline' });
      k.add({ type: 'rect', name: 'nose', x: Math.round(cx - 1), y: Math.round(headY + Y(1)), w: 1, h: 1, color: 'skin.0' });
    });
    k.front(() => k.add({ type: 'path', name: 'hair', underlay: true, ...flat(pal.hair, 0), d: k.smooth([[cx, headY - Y(4.9)], [cx + X(3.3), headY - Y(3.8)], [cx + X(3.4), headY - Y(1.2)], [cx + X(1.5), headY - Y(2.8)], [cx - X(1.5), headY - Y(2.8)], [cx - X(3.4), headY - Y(0.6)], [cx - X(3.3), headY - Y(3.8)]]) }));
    // one thick braid: over the right shoulder in front (on the viewer's left), down the back from behind
    const braid = back ? [[cx + X(0.4), headY + Y(1)], [cx + X(1.2), waist - Y(1)]] : [[cx - X(3.2), headY + Y(0.5)], [cx - X(4.2), shoulder + Y(4.5)]];
    k.add({ type: 'capsule', name: 'braid', underlay: true, ...flat(pal.hair, 0), a: braid[0], b: braid[1], r: X(1.1), r1: X(0.8) });
    for (let t = 0.3; t < 1; t += 0.3) k.add({ type: 'rect', name: 'braid-tie', x: Math.round(braid[0][0] + (braid[1][0] - braid[0][0]) * t) - 1, y: Math.round(braid[0][1] + (braid[1][1] - braid[0][1]) * t), w: 2, h: 1, color: 'hair.1' });
    k.add({ type: 'circle', name: 'braid-tuft', cx: braid[1][0], cy: braid[1][1] + Y(1), r: X(1), ...flat(pal.hair, 0) });
    k.off(() => {
      // the left forearm raised level beside the head, elbow out, the hawk on it
      const hx = R + X(1.5), hy = shoulder + Y(0.8);
      const sx = cx + X(5), sy = shoulder + Y(1.2), ex = R + X(2.5), ey = shoulder + Y(5.6);
      k.add({ type: 'capsule', name: 'upper-arm', underlay: true, ...flat(pal.skin, 1), a: [sx, sy], b: [ex, ey], r: X(1.4), r1: X(1.3) });
      k.add({ type: 'capsule', name: 'forearm', underlay: true, ...flat(pal.leather, 2), a: [ex, ey], b: [hx, hy], r: X(1.5), r1: X(1.4) });
      k.add({ type: 'circle', name: 'elbow', cx: ex, cy: ey, r: X(1.4), ...flat(pal.skin, 1) });
      k.add({ type: 'circle', name: 'fist', cx: hx, cy: hy, r: X(1.3), ...flat(pal.leather, 2) });
      // the hawk, upright on the fist: a long tail hanging behind the fist, a pale-breasted teardrop body, one wing
      // half open and drooping out from the body, a round head with a hooked beak
      const bx = hx - X(0.2), by = hy - Y(1);
      const turn = back ? -1 : 1; // the head turned out, away from the body (toward the body from behind)
      k.add({ type: 'poly', name: 'hawk-tail', underlay: true, ...flat(pal.leather, 1), pts: [[bx - X(1.2), by - Y(0.5)], [bx + X(1.6), by - Y(0.5)], [bx + X(1.2), by + Y(5.2)], [bx - X(1), by + Y(5)]] });
      k.add({ type: 'path', name: 'hawk', underlay: true, ...flat(pal.hair, 1), d: k.smooth([[bx, by - Y(6.8)], [bx + X(2.4), by - Y(4.6)], [bx + X(1.4), by + Y(0.4)], [bx - X(1.6), by + Y(0.2)], [bx - X(2.4), by - Y(4.4)]]) });
      k.add({ type: 'ellipse', name: 'breast', cx: bx - X(0.5) * turn, cy: by - Y(3), rx: X(1.3), ry: Y(2.4), ...flat(pal.skin, 0) });
      k.add({ type: 'path', name: 'hawk-wing', underlay: true, ...flat(pal.leather, 1), d: k.smooth([[bx + X(1.2) * turn, by - Y(6)], [bx + X(4.6) * turn, by - Y(4.4)], [bx + X(5) * turn, by + Y(0.6)], [bx + X(3) * turn, by - Y(1)], [bx + X(1.4) * turn, by - Y(1.2)]]) });
      k.add({ type: 'circle', name: 'hawk-head', underlay: true, cx: bx + X(0.3) * turn, cy: by - Y(7.6), r: X(1.9), ...flat(pal.hair, 1) });
      const kx = Math.round(bx + turn * X(2.3)), ky = Math.round(by - Y(7.8));
      k.add({ type: 'rect', name: 'beak', x: turn > 0 ? kx : kx - 1, y: ky, w: 2, h: 1, color: 'outline' });
      k.add({ type: 'rect', name: 'beak-hook', x: turn > 0 ? kx + 1 : kx - 1, y: ky + 1, w: 1, h: 1, color: 'outline' });
      k.add({ type: 'rect', name: 'hawk-eye', x: Math.round(bx + X(0.9) * turn), y: Math.round(by - Y(8.2)), w: 1, h: 1, color: 'outline' });
      for (const tx of [-0.8, 0.8]) k.add({ type: 'rect', name: 'talon', x: Math.round(bx + X(tx)), y: Math.round(hy - Y(1.6)), w: 1, h: 1, color: 'hair.2' });
    });
    k.main(() => {
      k.pole(pal.leather, L, foot - Y(2), L - X(0.8), headY - Y(1), 0.6, 'spear');
      k.add({ type: 'path', name: 'spear-head', underlay: true, ...flat(pal.metal, 1), d: `M${L - X(2)} ${headY - Y(0.5)} L${L - X(1)} ${headY - Y(5)} L${L} ${headY - Y(0.5)} Z` });
      k.arm(-1, pal.leather, L + X(0.5), waist - Y(2), { r: 1.4, glove: pal.leather });
    });
  });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.8, hand: L => [L.L + L.X(0.5), L.waist - L.Y(2)] });
