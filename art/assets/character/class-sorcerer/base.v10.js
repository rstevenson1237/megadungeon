// class-sorcerer base.v10 (redraw, blind 6 -> 6.5 bar): a tall high-collared red coat with a flared hem over dark trousers and boots, a bare head with
// swept-back hair (no fringe, a tail streaming behind), one hand raising a glowing orb (the only glow), no dagger.
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-sorcerer', pass: 'r3', notes: 'sorcerer: red high-collared coat, flared hem, swept-back hair, raised orb', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, L, R } = k;
    k.legs(pal.cloth, 2.2, 1.7); k.boots(pal.metal);
    k.shape('robe', pal.accent, [[0, shoulder - Y(0.5)], [4.2, shoulder], [3.4, waist - Y(1)], [3.9, waist + Y(2)], [6.8, foot - Y(3)], [8.2, foot - Y(1.6)], [3.5, foot - Y(1.2)], [0, foot - Y(1.4)]]);
    k.front(() => k.add({ type: 'rect', name: 'belt', x: Math.round(cx - X(3.6)), y: Math.round(waist - Y(0.5)), w: Math.round(X(7.2)), h: 2, color: 'accent.2' }));
    // the back's folds: thin curved crescents from the waist to the hem, bowing outward as the skirt flares
    k.rear(() => {
      for (const [x0, x1, bow] of [[-1.8, -4.6, -1.2], [0.4, 0.8, 0.8], [2.4, 5, 1.2]]) {
        const a = [cx + X(x0), waist - Y(1)], b = [cx + X(x1), foot - Y(0.6)], c = [(a[0] + b[0]) / 2 + X(bow), (a[1] + b[1]) / 2];
        k.add({ type: 'path', name: 'fold', color: 'accent.2', d: `M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]} L${b[0] + 1} ${b[1]} Q${c[0] + 1} ${c[1]} ${a[0] + 1} ${a[1]} Z` });
      }
    });
    k.front(() => k.shape('under-robe', pal.cloth, [[0, shoulder + Y(3)], [1, shoulder + Y(3)], [1.6, foot - Y(2)], [0, foot - Y(1.8)]], { shade: 'flat', band: 1 }));
    k.add({ type: 'ellipse', name: 'hair', cx, cy: headY + Y(1.5), rx: X(4.3), ry: Y(4.6), mat: pal.hair, shade: 'sphere', underlay: true });
    k.add({ type: 'path', name: 'hair-tail', underlay: true, mat: pal.hair, shade: 'sphere', d: k.smooth([[cx + X(1), headY - Y(4.2)], [cx + X(5), headY - Y(3)], [cx + X(8), headY + Y(2)], [cx + X(6), headY + Y(7)], [cx + X(3), headY + Y(1)]]) });
    k.head(headY, { ears: false, wide: 2.7, crown: 3.9, jaw: 1.1, chin: 4.6, point: 0.5, eyes: 1.4 });
    k.front(() => {
      // the face: a narrow egg on the skin mid step, lit forehead and cheek, 2 eye px, a shadow nose (turned 1 px south)
      const fx = cx - 1;
      k.add({ type: 'path', name: 'face', color: 'skin.1', d: k.smooth([[fx, headY - Y(3)], [fx + X(2.4), headY - Y(1.6)], [fx + X(2.3), headY + Y(1)], [fx + X(1.1), headY + Y(3.4)], [fx, headY + Y(4.2)], [fx - X(1.1), headY + Y(3.4)], [fx - X(2.3), headY + Y(1)], [fx - X(2.4), headY - Y(1.6)]]) });
      for (const e of [-1.4, 1.4]) k.add({ type: 'rect', name: 'eye', x: Math.round(fx + X(e)), y: Math.round(headY), w: 1, h: 1, color: 'outline' });
      k.add({ type: 'rect', name: 'nose', x: Math.round(fx), y: Math.round(headY + Y(1.3)), w: 1, h: 2, color: 'skin.2' });
      k.add({ type: 'path', name: 'sweep', mat: pal.hair, shade: 'sphere', d: `M${cx - X(3.4)} ${headY - Y(1.5)} Q${cx - X(2.5)} ${headY - Y(4.5)} ${cx + X(1)} ${headY - Y(4.2)} Q${cx + X(4)} ${headY - Y(4)} ${cx + X(3.6)} ${headY - Y(1)} Q${cx + X(1)} ${headY - Y(3.6)} ${cx - X(3.4)} ${headY - Y(1.5)} Z` });
    });
    k.add({ type: 'path', name: 'collar', underlay: true, mat: pal.accent, shade: 'bevel', mirrorX: cx, d: `M${cx - X(3.5)} ${shoulder + Y(1)} Q${cx - X(7)} ${shoulder - Y(1)} ${cx - X(7.5)} ${shoulder - Y(5.5)} Q${cx - X(5)} ${shoulder - Y(3)} ${cx - X(3.5)} ${shoulder + Y(1)} Z` });
    k.main(() => {
      k.arm(-1, pal.accent, L + X(2), waist + Y(1), { r: 1.6 });
    });
    k.off(() => {
      k.arm(1, pal.accent, R, shoulder - Y(1), { r: 1.6 });
      k.add({ type: 'circle', name: 'orb', cx: R + X(1), cy: shoulder - Y(3), r: X(2.4), mat: pal.accent, shade: 'sphere' });
    });
  });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.4, hand: L => [L.L + L.X(1), L.waist] });
