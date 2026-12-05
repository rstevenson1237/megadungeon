// base.v8: the same source as base.v7, recorded under Robert's choice (2026-11-26 14:40 UTC: Robert chose 'Approve 6, keep old sorcerer' on the wave 4 card: ship base.v7).
// class-illusionist base.v7 (x1) — DECORATED from base.v6, whose shape Robert approved (2026-11-21). The outline stays;
// this pass adds materials, shading and small details, per the shape reviewers' notes: the half mask now reads as a
// light (metal.0) domino across the upper face just under the brim, eye holes through it, the jaw below in lit skin;
// the doublet gets a waist (darker sides, a lit centre panel, buttons, a buckle) instead of reading as a box; the
// cape's edge shows past the shoulders in front views (a two-tone drape over each shoulder: cloth on one, leather on
// the other); the mirror's glass gets a bright accent.0 glint pixel (accent light, no glow). Also: hat band in dark
// accent, rim light on the hat and mirror frame, AO on the doublet, cast shadow from the brim, boot cuffs.
// --- base.v6 header ---
// class-illusionist base.v6 (u1) — SHAPE DRAFT from base.v5 (the version the user saw), Robert's wave-4 note: "Its own
// caster silhouette: wide-brimmed hat with a half mask, a two-tone split cape; holds a hand mirror; no glow."
// Silhouette and form only (no proc layers, no decals, no finish). The cowl, veil, long bell robe and the illusion motes
// go. Now: a wide hat whose brim tilts down toward the facing side and is cocked up sharply at the back (a rakish,
// asymmetric line no other brim in the lineup has) over a soft dented crown; a domino half mask over the eyes with the
// lower face and jaw bare and a neck below it; a short belted doublet to mid-thigh so the legs, bent at the knee, read;
// a long cape split down its centre in two tones (cloth on one half, leather on the other) flaring out below the knees,
// pushed back from the shoulders in front (s/e) and hanging full and swept to one side from behind (n/w), so the
// front and back silhouettes differ; the right hand holds a hand mirror up at the shoulder (it swings in the attack
// arc), the left hand rests on the hip with the elbow out. No glow anywhere.
// --- earlier headers ---
// class-illusionist base.v5 (x1): draped cowl-mantle, veiled readable face, hand mirror, open hand with motes.
// base.v4 (r4): the robe flares to a bell. base.v3 (r3): robe on the leather ramp. base.v2 (r2): soft cowl, curved hem.
// base.v1: the Illusionist on the shared player body (art/lib/person.v1.js).
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-illusionist', pass: 'x1', notes: 'decorated: light half mask under the brim, waisted doublet, cape edge at the shoulders, mirror glint', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, knee, foot, baseCx, back } = k;

    // the cape: hung from both shoulders, split down the middle into two tones. From the front it is pushed back behind
    // the body and shows past the shoulders and below the doublet; from behind it hangs full, longer, swept to one side.
    k.worn(() => {
      const top = shoulder - Y(0.6), hem = back ? foot - Y(1.2) : knee + Y(4.2);
      const sweep = back ? X(2.2) : X(1); // the hem swings toward the viewer's right (behind the turned figure)
      const lw = back ? 7.6 : 7.4, rw = back ? 9.4 : 9;
      const left = k.smooth([[cx, top - Y(0.4)], [cx - X(4.6), top], [cx - X(6), waist - Y(2)], [cx - X(lw) + sweep, hem - Y(0.8)], [cx - X(lw - 2) + sweep, hem + Y(0.4)], [cx + sweep, hem]]);
      const right = k.smooth([[cx, top - Y(0.4)], [cx + X(4.6), top], [cx + X(6.6), waist - Y(2)], [cx + X(rw) + sweep, hem - Y(1.8)], [cx + X(rw - 2) + sweep, hem + Y(0.2)], [cx + sweep, hem]]);
      k.add({ type: 'path', name: 'cape-left', underlay: true, mat: pal.cloth, shade: 'normal', round: X(1.5), d: left });
      k.add({ type: 'path', name: 'cape-right', underlay: true, mat: pal.leather, shade: 'normal', round: X(1.5), d: right });
    });

    // legs bent at the knee: thigh from the hip to a knee set a little forward (toward the facing side), shin to the foot
    k.P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1, hip = [cx + s * X(1.6), waist + Y(1)], kn = [baseCx + s * X(2.3) - X(0.7), knee + dy * 0.5], ank = [baseCx + s * X(2.6), foot - Y(1.8) + dy];
      k.add({ type: 'capsule', name: 'thigh', underlay: true, mat: pal.hair, shade: 'cyl', a: hip, b: kn, r: X(1.7), r1: X(1.3) });
      k.add({ type: 'capsule', name: 'shin', underlay: true, mat: pal.hair, shade: 'cyl', a: kn, b: ank, r: X(1.3), r1: X(1.05) });
      k.add({ type: 'circle', name: 'knee', cx: kn[0], cy: kn[1], r: X(1.35), mat: pal.hair, shade: 'sphere' });
    });
    // tall cuffed boots to below the knee
    k.P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1;
      k.add({ type: 'capsule', name: 'boot-shaft', underlay: true, mat: pal.leather, shade: 'cyl', a: [baseCx + s * X(2.5) - X(0.3), knee + Y(2.6) + dy * 0.6], b: [baseCx + s * X(2.6), foot - Y(1.6) + dy], r: X(1.45), r1: X(1.3) });
    });
    k.P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1;
      k.add({ type: 'rect', name: 'boot-cuff', x: Math.round(baseCx + s * X(2.5) - X(1.6)), y: Math.round(knee + Y(2.4) + dy * 0.6), w: 3, h: 1, mat: pal.leather, shade: 'flat', band: 0 });
    });
    k.boots(pal.leather);

    // the doublet: fitted, nipped at the waist, a short flared skirt to mid-thigh
    k.shape('doublet', pal.cloth, [[0, shoulder - Y(0.6)], [4.6, shoulder], [3.8, waist - Y(1)], [5, waist + Y(2.5)], [4.4, knee - Y(2.2)], [0, knee - Y(1.6)]], { shade: 'normal' });
    k.add({ type: 'rect', name: 'belt', x: cx - X(4.2), y: waist - Y(0.5), w: X(8.4), h: Y(1.1), mat: pal.leather, shade: 'flat', band: 2 });
    // the cape's clasp straps over the shoulders and a small standing collar
    k.front(() => k.add({ type: 'path', name: 'collar', underlay: true, mat: pal.leather, shade: 'flat', band: 1, d: k.smooth([[cx - X(3.6), shoulder - Y(0.8)], [cx + X(3.6), shoulder - Y(0.8)], [cx + X(2.4), shoulder + Y(1.6)], [cx, shoulder + Y(2.4)], [cx - X(2.4), shoulder + Y(1.6)]]) }));

    k.neck();
    const hy = headY + Y(0.4);
    k.head(hy, { wide: 3, crown: 4.4, jaw: 1.6, chin: 4.4, point: 0.4, eyes: 1.6, hair: pal.hair });

    // the domino half mask: across the brow and eyes, its outer corners swept up into points; the eyes show through
    k.front(() => {
      const t = -1, my = hy, mx = cx + t;
      k.add({ type: 'path', name: 'half-mask', mat: pal.metal, shade: 'flat', band: 0, d: k.smooth([[mx - X(3), my - Y(1.6)], [mx, my - Y(1.4)], [mx + X(3), my - Y(1.8)], [mx + X(3), my + Y(2.2)], [mx + X(1.4), my + Y(2.3)], [mx, my + Y(1.8)], [mx - X(1.4), my + Y(2.2)], [mx - X(2.8), my + Y(1.6)]]) });
      for (const e of [-1.6, 1.6]) k.add({ type: 'rect', name: 'eye-hole', x: Math.round(mx + X(e)), y: Math.round(my), w: 1, h: 1, color: 'outline' });
      // the bare jaw below the mask: lit skin on the chin, a mouth line
      k.add({ type: 'rect', name: 'jaw-light', x: Math.round(mx - X(1)), y: Math.round(my + Y(2.4)), w: 2, h: 1, color: 'skin.0' });
      k.add({ type: 'rect', name: 'mouth', x: Math.round(mx), y: Math.round(my + Y(3)), w: 1, h: 1, color: 'skin.2' });
    });

    // the hat: a wide brim tilted down toward the facing side and cocked up sharply at the back, a soft dented crown
    const by = headY - Y(1.5);
    const brim = back
      ? [[cx - X(7.6), by + Y(1.2)], [cx - X(3), by - Y(0.6)], [cx + X(3), by - Y(1.2)], [cx + X(5.4), by - Y(2.2)], [cx + X(7.2), by - Y(3)], [cx + X(6.6), by - Y(1.2)], [cx + X(3), by + Y(1)], [cx - X(3), by + Y(1.8)]]
      : [[cx - X(8.2), by + Y(1.4)], [cx - X(3), by - Y(0.6)], [cx + X(3), by - Y(1.2)], [cx + X(5.6), by - Y(2.2)], [cx + X(7.4), by - Y(3)], [cx + X(6.8), by - Y(1.2)], [cx + X(3), by + Y(1)], [cx - X(3), by + Y(1.8)]];
    k.add({ type: 'path', name: 'hat-crown', underlay: true, mat: pal.hair, shade: 'sphere', d: k.smooth([[cx - X(3.4), by + Y(0.4)], [cx - X(3), by - Y(2.4)], [cx - X(0.8), by - Y(3)], [cx + X(0.6), by - Y(2.5)], [cx + X(2.2), by - Y(3.1)], [cx + X(3.6), by - Y(2.2)], [cx + X(3.4), by - Y(0.2)]]) });
    k.add({ type: 'path', name: 'hat-band', mat: pal.leather, shade: 'flat', band: 1, d: k.smooth([[cx - X(3.4), by + Y(0.4)], [cx - X(3.3), by - Y(1)], [cx + X(3.5), by - Y(1.6)], [cx + X(3.4), by - Y(0.2)]]) });
    k.add({ type: 'path', name: 'hat-brim', underlay: true, mat: pal.hair, shade: 'normal', round: X(1), d: k.smooth(brim) });

    // the left hand on the hip, the elbow well out
    k.off(() => {
      const sh = [cx + X(4.6), shoulder + Y(1.2)], el = [cx + X(7.6), waist - Y(3)], hd = [cx + X(4.4), waist + Y(0.2)];
      k.add({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.cloth, shade: 'cyl', a: sh, b: el, r: X(1.45), r1: X(1.3) });
      k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.cloth, shade: 'cyl', a: el, b: hd, r: X(1.3), r1: X(1.15) });
      k.add({ type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: X(1.1), mat: pal.skin, shade: 'sphere' });
    });
    // the right hand holds a hand mirror up at the shoulder, its glass toward the viewer; it swings in the attack arc
    k.main(() => {
      const hx = k.L + X(0.6), hy2 = waist - Y(3.2);
      k.arm(-1, pal.cloth, hx, hy2, { r: 1.45 });
      k.pole(pal.leather, hx, hy2 + Y(0.6), hx - X(0.4), hy2 - Y(2.6), 0.5, 'mirror-handle');
      k.add({ type: 'ellipse', name: 'mirror-frame', underlay: true, cx: hx - X(0.6), cy: hy2 - Y(5), rx: X(2), ry: Y(2.6), mat: pal.leather, shade: 'flat', band: 1 });
      k.add({ type: 'ellipse', name: 'mirror-glass', cx: hx - X(0.6), cy: hy2 - Y(5), rx: X(1.2), ry: Y(1.8), mat: pal.metal, shade: 'flat', band: 1 });
      k.add({ type: 'rect', name: 'mirror-sheen', x: Math.round(hx - X(1.2)), y: Math.round(hy2 - Y(6)), w: 1, h: 2, color: 'metal.0' });
      k.add({ type: 'rect', name: 'mirror-glint', x: Math.round(hx - X(1.2)), y: Math.round(hy2 - Y(6)), w: 1, h: 1, color: 'accent.0' });
    });
  }, { proc: (p, k) => {
    const { cx, X, Y, waist, shoulder, knee, back } = k;
    p = p.add('castShadow', { part: ['hat-brim'], dist: 1 })
      .add('rimLight', { part: ['hat-brim', 'hat-crown', 'mirror-frame'], side: 'lit' })
      .add('materialNoise', { part: ['cape-left', 'cape-right'], amount: 0.08, scale: 2 });
    if (!back) {
      // the waist: the doublet's sides fall into shade toward the belt and flare out again below it, the centre is lit
      const side = s => ({ type: 'poly', pts: [[cx + s * X(4.4), shoulder + Y(1.6)], [cx + s * X(2.6), shoulder + Y(3)], [cx + s * X(2.2), waist - Y(1)], [cx + s * X(4.2), knee - Y(2)], [cx + s * X(4.6), knee - Y(2)], [cx + s * X(4.6), waist + Y(2)], [cx + s * X(4.2), waist - Y(1)]] });
      p = p.add('decal', { name: 'waist-shade', part: 'doublet', mat: 'cloth', band: 2, shape: [side(-1), side(1)] })
        .add('decal', { name: 'chest-light', part: 'doublet', mat: 'cloth', band: 0, shape: { type: 'poly', pts: [[cx - X(1.6), shoulder + Y(2.2)], [cx + X(0.6), shoulder + Y(2.2)], [cx + X(0.2), waist - Y(1)], [cx - X(1.2), waist - Y(1)]] } })
        .add('decal', { name: 'buttons', part: 'doublet', mat: 'metal', band: 0, shape: [{ type: 'rect', x: Math.round(cx) - 1, y: Math.round(shoulder + Y(3)), w: 1, h: 1 }, { type: 'rect', x: Math.round(cx) - 1, y: Math.round(shoulder + Y(5)), w: 1, h: 1 }] })
        .add('decal', { name: 'buckle', part: 'belt', mat: 'metal', band: 0, shape: { type: 'rect', x: Math.round(cx) - 1, y: Math.round(waist - Y(0.5)), w: 1, h: 1 } });
      // the cape's edge draped over each shoulder, past the doublet's line: its cloth half over the right shoulder, its
      // leather half over the left; each cap turns with its arm
      const rot = (pt, o, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [o[0] + (pt[0] - o[0]) * c - (pt[1] - o[1]) * s, o[1] + (pt[0] - o[0]) * s + (pt[1] - o[1]) * c]; };
      const capM = [[cx - X(6.6), shoulder + Y(0.2)], [cx - X(3.8), shoulder], [cx - X(3.8), shoulder + Y(2)], [cx - X(6.6), shoulder + Y(2.6)]].map(k.mainAt);
      const capO = [[cx + X(3.6), shoulder], [cx + X(6.4), shoulder + Y(0.2)], [cx + X(6.4), shoulder + Y(2.6)], [cx + X(3.6), shoulder + Y(2)]].map(pt => rot(pt, k.offShoulder, k.P.off));
      p = p.add('decal', { name: 'cape-edge-cloth', part: 'upper-arm', mat: 'cloth', band: 0, shape: { type: 'poly', pts: capM } })
        .add('decal', { name: 'cape-edge-leather', part: 'upper-arm', mat: 'leather', band: 1, shape: { type: 'poly', pts: capO } });
    }
    return p;
  } });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.6, headDy: 0.4, hand: L => [L.L + L.X(0.6), L.waist - L.Y(3.2)] });
