// class-warlock base.v6 (u1, shape draft, from base.v5) — the user's note (Robert, 2026-11-21, art redo wave 4): "Its
// own caster silhouette: horned circlet, high collar, long fitted coat (not a robe), curved ritual dagger, a chained
// tome at the hip; no glow." The hood and the A-line robe go: the head is bare with swept-back hair under a thin metal
// circlet whose two slim horns sweep up and back from the temples (a band, not a helm: the barbarian's horned helm
// covers the head); a high stiff collar rises beside the jaw from the front (open V at the throat) and fans behind the
// head from the back; the coat is fitted at the chest and waist, belted, and falls to mid-shin in two panels split at
// the front, so the legs (thigh, knee, shin) show between them; the right hand holds a curved ritual dagger (the
// attack swings it in an arc over the shoulder and down); a small tome hangs on a chain from the belt at the left hip
// (viewer's right from the front, viewer's left from behind). The flame and every glow are gone. Shape draft: flat
// materials, no procedural layers beyond the shared body's ground shadow, no finish.
//
// class-warlock base.v5 (x1) — from base.v4, the blind reviewer's point: A-line robe with a curved hem, smaller egg
// face under a hood shadow, the dagger dropped, flame over the left palm. base.v4: hood fills the head from behind.
// base.v3: horns halved, tight to the temples. base.v2: short ram horns. base.v1: the Warlock on the shared body.
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-warlock', pass: 'u1', notes: 'shape draft: horned circlet, high collar, fitted split coat to mid-shin, curved ritual dagger, chained tome at the hip; no glow', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, headY, knee, foot, L, R, P, back } = k;
    const hem = foot - Y(3.2);
    const turn = back ? X(0.5) : -X(0.5); // the 3/4 turn: head and collar lean toward where the figure looks

    // legs with a knee that reads: thigh to a knee pushed a little outward, then the shin to the ankle
    P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1, hip = [cx + s * X(1.5), waist + Y(1)], kn = [baseCx + s * X(2.6), knee + dy * 0.5], an = [baseCx + s * X(2.6), foot - Y(1.6) + dy];
      k.add({ type: 'capsule', name: 'thigh', underlay: true, mat: pal.leather, shade: 'cyl', a: hip, b: kn, r: X(1.6), r1: X(1.25) });
      k.add({ type: 'capsule', name: 'shin', underlay: true, mat: pal.leather, shade: 'cyl', a: kn, b: an, r: X(1.25), r1: X(1.05) });
    });
    k.boots(pal.leather);

    // the long fitted coat: close at the chest and waist, then two panels to mid-shin; split at the front, whole behind
    const coat = back
      ? [[0, shoulder - Y(0.5)], [4.6, shoulder], [3.7, waist], [4.6, knee - Y(1)], [5.4, hem], [2, hem + Y(0.6)], [0, hem + Y(0.8)]]
      : [[0, shoulder - Y(0.5)], [4.6, shoulder], [3.7, waist], [4.6, knee - Y(1)], [5.4, hem], [3.2, hem + Y(0.4)], [1.2, waist + Y(3)], [0, waist + Y(1.6)]];
    k.shape('coat', pal.hair, coat, { shade: 'flat', band: 1 });
    k.add({ type: 'rect', name: 'belt', underlay: true, x: cx - X(3.8), y: waist - Y(0.6), w: X(7.6), h: Y(1.4), mat: pal.leather, shade: 'flat', band: 2 });

    // the chained tome at the left hip: chain from the belt, the book hanging below it
    const side = back ? -1 : 1, bx = cx + side * X(4.6), by = waist + Y(2.6);
    k.add({ type: 'tube', name: 'tome-chain', mat: pal.metal, shade: 'flat', band: 1, pts: [[cx + side * X(2.2), waist + Y(0.6)], [cx + side * X(3.4), waist + Y(2.2)], [bx, by]], w: X(0.7) });
    k.add({ type: 'rect', name: 'tome', underlay: true, x: bx - X(1.5), y: by, w: X(3.2), h: Y(4), r: X(0.5), mat: pal.leather, shade: 'flat', band: 1 });
    k.add({ type: 'rect', name: 'tome-pages', x: bx + side * X(1.1) - X(0.4), y: by + Y(0.6), w: X(0.8), h: Y(2.8), mat: pal.hair, shade: 'flat', band: 0 });

    // the neck, the head and the swept-back hair
    k.neck();
    k.add({ type: 'path', name: 'hair', underlay: true, mat: pal.hair, shade: 'flat', band: 2, d: k.smooth([[cx - X(2.6) + turn, headY - Y(3.6)], [cx + turn, headY - Y(4.8)], [cx + X(2.8) + turn, headY - Y(3.8)], [cx + X(3.4) + turn, headY + Y(1)], [cx + X(2.6) + turn, headY + Y(4)], [cx - X(2.6) + turn, headY + Y(4)], [cx - X(3.4) + turn, headY + Y(1)]]) });
    k.head(headY, { wide: 2.6, crown: 4.2, jaw: 1.8, chin: 4.2, point: 0.4, eyes: 1.3, ears: false, nose: 1, hair: pal.hair });
    k.front(() => k.add({ type: 'path', name: 'hairline', mat: pal.hair, shade: 'flat', band: 2, d: k.smooth([[cx - X(2.8), headY - Y(1.6)], [cx - X(1.4), headY - Y(4)], [cx + X(1.4), headY - Y(4)], [cx + X(2.8), headY - Y(1.6)], [cx, headY - Y(2.6)]]) }));

    // the horned circlet: a thin band at the brow, two slim horns sweeping up and back from the temples
    k.add({ type: 'tube', name: 'circlet', mat: pal.metal, shade: 'flat', band: 0, pts: [[cx - X(2.9), headY - Y(1.6)], [cx, headY - Y(2.8)], [cx + X(2.9), headY - Y(1.6)]], w: X(1.3) });
    for (const s of [-1, 1]) k.add({ type: 'tube', name: 'circlet-horn', underlay: true, mat: pal.metal, shade: 'flat', band: 1, pts: [[cx + s * X(2), headY - Y(2.6)], [cx + s * X(3), headY - Y(3.6)], [cx + s * X(3.9), headY - Y(4.8)]], w: X(1.4), w1: X(0.6) });

    // the high collar: from the front two stiff wings beside the jaw, open in a V at the throat; from behind one fan
    k.front(() => {
      for (const s of [-1, 1]) k.add({ type: 'path', name: 'collar', underlay: true, mat: pal.hair, shade: 'flat', band: 1, d: k.smooth([[cx + s * X(1.6), shoulder + Y(0.8)], [cx + s * X(4.2), shoulder - Y(0.2)], [cx + s * X(4.4), headY + Y(1)], [cx + s * X(3.6), headY + Y(0.8)], [cx + s * X(2.6), headY + Y(3.8)]]) });
    });
    k.rear(() => k.add({ type: 'path', name: 'collar', underlay: true, mat: pal.hair, shade: 'flat', band: 1, d: k.smooth([[cx - X(4.4), shoulder + Y(0.6)], [cx - X(5.2) + turn, headY + Y(0.2)], [cx + turn, headY + Y(1.4)], [cx + X(5.2) + turn, headY + Y(0.2)], [cx + X(4.4), shoulder + Y(0.6)]]) }));

    // the right hand: the curved ritual dagger, blade down and hooking outward
    k.main(() => {
      const hx = L + X(1.5), hy = waist;
      k.arm(-1, pal.hair, hx, hy, { r: 1.3 });
      k.add({ type: 'circle', name: 'pommel', cx: hx + X(0.2), cy: hy - Y(1.6), r: X(0.6), mat: pal.metal, shade: 'flat', band: 1 });
      k.add({ type: 'path', name: 'dagger', underlay: true, mat: pal.metal, shade: 'flat', band: 0, d: k.smooth([[hx + X(0.6), hy + Y(1)], [hx - X(1.4), hy + Y(3)], [hx - X(1.8), hy + Y(5.4)], [hx - X(0.6), hy + Y(7.2)], [hx - X(0.4), hy + Y(5)], [hx + X(0.4), hy + Y(2.6)]]) });
    });
    // the left hand hangs by the hip, above the tome
    k.off(() => k.arm(1, pal.hair, R - X(1.6), waist - Y(0.4), { r: 1.3 }));
  });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.3, hand: L => [L.L + L.X(1.5), L.waist] });
