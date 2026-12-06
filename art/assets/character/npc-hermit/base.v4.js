// npc-hermit base.v4 (u1, from base.v3, the version the user saw) — SHAPE DRAFT for Robert's art redo (wave 4):
// "a bent old figure with a long beard, walking stick and ragged shawl, bareheaded or a skullcap, no hood and no glow".
// The hood and the ground-length robe are gone. He is bent: the head pushed forward and down on a neck, a hump of
// back, knees bent forward; a skullcap on a bare head, a long beard hanging forward to below the waist, a ragged
// shawl with a torn zig-zag edge over the shoulders, a knee-length tunic with the legs and boots showing, a short
// walking stick (below his shoulder) he leans on with the right hand, the left hand behind the small of his back.
// From behind (n/w) the hump rises over a lower head and the shawl hangs to a point. Flat materials only: no proc
// layers, no decals, no finish (the shared body's ground shadow only). Same frame, anchor and states as base.v3.
// npc-hermit base.v3 (r3) — the face in the hood opening; base.v2 (r2) — the robe curved and banded;
// base.v1 (r1) — the hermit on the shared person body (art/lib/person.v1.js), bent, hood, robe, crooked staff.
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'npc-hermit', pass: 'u1', notes: 'shape draft: bent old man, skullcap, long beard, ragged shawl, walking stick', mirror: false };

const HEAD_DX = -3.4, HEAD_DY = 3; // the stoop: the head forward (toward the facing) and down

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, headY, foot, knee, L, P, back } = k;
    const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
    const hx = cx + X(HEAD_DX), hy = headY + Y(HEAD_DY) + (back ? Y(0.8) : 0);

    // legs bent at the knee: the knee forward (toward the facing), the shin back to the foot
    P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1, hip = [cx + s * X(1.8), waist + Y(2)], kn = [baseCx + s * X(2) - X(1.4), knee + dy * 0.5], ft = [baseCx + s * X(2.6), foot - Y(1.5) + dy];
      k.add({ type: 'capsule', name: 'thigh', underlay: true, ...flat(pal.cloth, 2), a: hip, b: kn, r: X(1.5), r1: X(1.3) });
      k.add({ type: 'capsule', name: 'shin', underlay: true, ...flat(pal.cloth, 2), a: kn, b: ft, r: X(1.3), r1: X(1.1) });
    });
    P.feet.forEach((dy, i) => k.add({ type: 'ellipse', name: 'boot', underlay: true, cx: baseCx + (i ? 1 : -1) * X(2.6) - X(0.6), cy: foot - Y(1) + dy, rx: X(2), ry: Y(1.3), ...flat(pal.leather, 2) }));

    // the bent body: a knee-length tunic with a hump at the upper back and the chest sunk forward
    k.add({ type: 'path', name: 'tunic', underlay: true, ...flat(pal.leather, 1), d: k.smooth([
      [cx - X(3.4), shoulder + Y(1.5)], [cx + X(1.5), shoulder - Y(0.5)], [cx + X(5), shoulder + Y(1.5)], [cx + X(5.2), waist - Y(2)],
      [cx + X(4.6), waist + Y(1)], [cx + X(5.4), knee - Y(1.5)], [cx + X(1), knee - Y(0.6)], [cx - X(4.6), knee - Y(1.6)],
      [cx - X(4.2), waist + Y(1)], [cx - X(5.2), waist - Y(2)], [cx - X(6), shoulder + Y(3.6)]]) });
    k.add({ type: 'rect', name: 'rope-belt', x: Math.round(cx - X(4.4)), y: Math.round(waist), w: Math.round(X(9.4)), h: 1, ...flat(pal.leather, 3) });

    // the ragged shawl over the shoulders and hump, its lower edge torn into points
    const sy = shoulder - Y(0.8), hump = back ? X(6.2) : X(5.6), low = back ? waist + Y(1) : shoulder + Y(7);
    k.add({ type: 'poly', name: 'shawl', underlay: true, ...flat(pal.hair, 1), pts: [
      [cx - X(4), sy + Y(2)], [cx + X(1.5), sy], [cx + X(4.4), sy + Y(0.6)], [cx + hump, sy + Y(3)], [cx + X(6), sy + Y(6)],
      [cx + X(6.4), shoulder + Y(8.5)], [cx + X(4.6), shoulder + Y(7)], [cx + X(3.6), shoulder + Y(9)], [cx + X(2), shoulder + Y(7)],
      [cx, low], [cx - X(1.8), shoulder + Y(7)], [cx - X(3.2), shoulder + Y(8.6)], [cx - X(4.4), shoulder + Y(6.4)],
      [cx - X(6.2), shoulder + Y(7.4)], [cx - X(5.8), shoulder + Y(4)]].map(([x, y]) => [Math.round(x), Math.round(y)]) });

    // the right hand leaning on a short walking stick planted ahead of him, its knob below his shoulder
    k.main(() => {
      const top = [L + X(0.4), shoulder + Y(5)];
      k.add({ type: 'capsule', name: 'stick', underlay: true, ...flat(pal.leather, 0), a: [L - X(1.2), foot - Y(0.4)], b: top, r: X(0.7) });
      k.add({ type: 'circle', name: 'stick-knob', underlay: true, ...flat(pal.leather, 0), cx: top[0] + X(0.2), cy: top[1] - Y(0.6), r: X(1.2) });
      k.arm(-1, pal.leather, top[0] + X(0.2), top[1] + Y(0.4), { r: 1.3, wide: 3.6 });
    });

    // neck, pushed forward from the shoulders to the head
    k.add({ type: 'capsule', name: 'neck', underlay: true, ...flat(pal.skin, 1), a: [hx + X(0.8), hy + Y(2)], b: [cx - X(1.2), shoulder + Y(1)], r: X(1.3) });

    // the bare head (egg, its brow forward), the skullcap on its crown
    const wd = X(3), cr = Y(4), jw = X(1.7), ch = Y(4);
    k.add({ type: 'path', name: 'head', underlay: true, ...flat(pal.skin, 1), d: k.smooth([[hx, hy - cr], [hx + wd, hy - cr * 0.85], [hx + wd * 0.97, hy + Y(1)], [hx + jw, hy + ch * 0.85], [hx, hy + ch], [hx - jw, hy + ch * 0.85], [hx - wd * 0.97, hy + Y(1)], [hx - wd, hy - cr * 0.85]]) });
    if (back) {
      // from behind: a fringe of white hair below the cap, the beard's ends showing past the jaw
      k.add({ type: 'path', name: 'hair-fringe', ...flat(pal.metal, 0), d: k.smooth([[hx - wd, hy - Y(0.2)], [hx + wd, hy - Y(0.2)], [hx + wd, hy + Y(1.5)], [hx + jw, hy + Y(3.4)], [hx - jw, hy + Y(3.4)], [hx - wd, hy + Y(1.5)]]) });
      k.add({ type: 'path', name: 'beard-end', underlay: true, ...flat(pal.metal, 0), d: k.smooth([[hx - wd - X(0.2), hy + Y(2)], [hx - wd + X(1), hy + Y(3)], [hx - wd - X(0.4), hy + Y(6)], [hx - wd - X(1.4), hy + Y(4)]]) });
    } else {
      // turned three-quarters toward the facing: the near eye toward the brow's edge, a nose that breaks the outline
      for (const ex of [-2, 0.8]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + X(ex)), y: Math.round(hy), w: 1, h: 1, color: 'outline' });
      k.add({ type: 'rect', name: 'nose', x: Math.round(hx - wd - X(0.6)), y: Math.round(hy + Y(0.6)), w: Math.round(X(1.4)), h: Math.round(Y(1.6)), ...flat(pal.skin, 1) });
      // the long beard, hanging forward from the jaw to below the waist
      k.add({ type: 'path', name: 'beard', ...flat(pal.metal, 0), d: k.smooth([[hx - wd + X(0.6), hy + Y(2.2)], [hx + wd - X(0.4), hy + Y(1.6)], [hx + X(2.2), waist - Y(3)], [hx - X(0.6), waist + Y(3)], [hx - X(3.4), waist - Y(1)], [hx - X(3.6), hy + Y(6)]]) });
    }
    k.add({ type: 'path', name: 'skullcap', underlay: true, ...flat(pal.cloth, 2), d: `M${hx - wd - X(0.2)} ${hy - Y(2.4)} Q${hx - wd} ${hy - cr - Y(1.4)} ${hx} ${hy - cr - Y(1.3)} Q${hx + wd} ${hy - cr - Y(1.4)} ${hx + wd + X(0.2)} ${hy - Y(2.4)} Z` });

    // the left hand pressed to the small of the back, the elbow out behind him
    k.off(() => k.arm(1, pal.leather, cx + X(4.4), waist - Y(0.5), { r: 1.3, wide: 4.4 }));
    k.rear(() => k.add({ type: 'circle', name: 'back-hand', cx: cx + X(2.6), cy: waist - Y(0.5), r: X(1.4), ...flat(pal.skin, 1) }));

  });
}

// the face anchors follow the stooped head (forward and down); the hand rests on the stick's knob
export const anchors = ctx => {
  const a = personAnchors(ctx, { eyes: 1.4, headDy: HEAD_DY, hand: L => [L.L + L.X(0.6), L.shoulder + L.Y(5.4)] });
  const [w] = ctx.size, dx = Math.round((HEAD_DX * w) / 32), flip = ctx.facing === 'e' || ctx.facing === 'n';
  for (const n of ['head', 'eye', 'eye2', 'mouth']) if (a[n]) a[n] = [a[n][0] + (flip ? -dx : dx), a[n][1]];
  return a;
};
