// base.v7: the same source as base.v6, recorded under Robert's choice (2026-11-27 16:40 UTC: Robert chose 'Approve 6, keep wolf, bear' on the wave 5 card: ship base.v6).
// family-b base.v6 (x1, from base.v5, whose SHAPE Robert approved on 2026-11-27) — the bat's one decorated pass, art
// redo wave 5. Robert chose to fix the bat's form in this pass too, so first the outline, from the blind 6 note:
// - idle: the wings fold into a shallow M (arms raised from the shoulder, hands angled down) in place of the flat
//   glide line that read as a dash at 1x;
// - the span is narrower (arm 0.85 -> 0.72, hand 1.05 -> 0.88 of the rig height), nearer the 0.4 m brief;
// - the body is tilted (rig tilt 0.03 -> 0.14), so the near wing drops and the far wing rises by heading and the four
//   facings read apart; the body ellipse leans with it;
// - the ears are two dark points over the crown (head raised on the shoulders); the scalloped trailing edge stays,
//   its notches a little deeper and, in idle, the outer finger drawn up so the folded shape stays inside the shape box.
// Then the decoration: the leather ramp (meta.recolour, still the main area: membrane, body, head, ears) shaded —
// membrane on its mid band with a light leading-edge bone and dark finger struts, a sphere-shaded fur body with
// material noise, a dark head and ears, a pale throat and (attack) fangs, two ember eyes (accent) on the front facings, a
// dark saddle on the back facings, and the ground shadow. Same rig, 32 x 40 frame, ground anchor (16, 35), states, frame counts and anchors.
export const meta = { brief: 'family-b', pass: 'x1', notes: 'decorated cave bat: M-folded idle wings, narrower span, tilted body, fur, ember eyes', mirror: false, recolour: 'leather' };

const HEADING = { s: 'sw', w: 'nw', n: 'ne', e: 'se' };

function layout(ctx) {
  const [w, h] = ctx.size, X = v => (v * w) / 32, ground = h - 5;
  const rig = ctx.lib.rigs.body('flyer', ctx, {
    facing: HEADING[ctx.facing] ?? 'sw', ground, height: X(10), tilt: 0.14,
    proportions: { body: 0.4, head: 0.25, tail: 0.15, wing: 0.72, wing_tip: 0.88, hover: 1.6, wingUp: 0.12, wingSep: 0.12 },
  });
  // idle: the wings folded in a shallow M (arm raised, hand hanging), breathing between the two frames
  // walk (the flight) and attack: a full but bounded stroke
  const T = 2 * Math.PI, beat = Math.sin(T * ctx.t), lag = Math.sin(T * (ctx.t - 0.18));
  const wing = ctx.state === 'idle' ? (ctx.frame % 2 ? 108 : 112) : 106 + 28 * beat;
  const tip = ctx.state === 'idle' ? (ctx.frame % 2 ? -34 : -40) : -16 - 18 * lag;
  const ov = { angles: Object.fromEntries(['L', 'R'].flatMap(s => [[`wing${s}`, wing], [`wing${s}_tip`, tip]])) };
  const P = rig.pose(ctx.state, ctx.t, ov), front = rig.front, showFace = front > 0;
  const body = P.at('body', 0.45), hb = P.at('head', 0.3), head = [hb[0], body[1] - X(3)]; // the head sits on the shoulders
  const lean = { s: -1, w: -1, n: 1, e: 1 }[ctx.facing] ?? -1; // which way the tilted body leans on screen
  return { w, h, X, rig, P, front, showFace, body, head, ground, lean };
}

export function render(ctx) {
  const s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), M = 'leather';
  const { X, P, rig, body, head, lean } = L, pieces = [];
  const mid = (a, b, k = 0.5) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  for (const k of ['L', 'R']) {
    const sh = P.start(`wing${k}`), wr = P.end(`wing${k}`), tip = P.end(`wing${k}_tip`);
    const out = Math.sign(tip[0] - body[0]) || (k === 'L' ? -1 : 1);
    // two finger tips fan below the hand bone and the membrane meets the flank low on the body; the trailing edge is
    // notched (scalloped) between them
    const f2 = [mid(wr, tip, 0.5)[0], Math.max(tip[1], wr[1]) + X(ctx.state === 'idle' ? 0.6 : 2.4)];
    const f3 = [mid(sh, wr, 0.8)[0], Math.max(sh[1], wr[1]) + X(ctx.state === 'idle' ? 2.7 : 3.2)];
    const flank = [body[0] + out * X(1.4), body[1] + X(1.2)];
    const sc = (a, b) => { const m = mid(a, b); return [m[0], m[1] - X(1.8)]; };
    const near = P.depth(`wing${k}`) >= P.depth(`wing${k === 'L' ? 'R' : 'L'}`);
    pieces.push({ z: P.depth(`wing${k}`), nodes: [
      { type: 'path', name: 'wing', underlay: true, mat: M, shade: 'flat', band: 1, d: `M${sh.join(' ')} L${wr.join(' ')} L${tip.join(' ')} L${sc(tip, f2).join(' ')} L${f2.join(' ')} L${sc(f2, f3).join(' ')} L${f3.join(' ')} L${sc(f3, flank).join(' ')} L${flank.join(' ')} Z` },
      { type: 'tube', name: 'wing-bone', mat: M, shade: 'flat', band: near ? 0 : 1, pts: [sh, wr, tip], w: 0.6 },
      { type: 'tube', name: 'finger', mat: M, shade: 'flat', band: 2, pts: [wr, f2], w: 0.5 },
      { type: 'tube', name: 'finger', mat: M, shade: 'flat', band: 2, pts: [wr, f3], w: 0.5 },
    ] });
  }
  for (const p of pieces.sort((a, b) => a.z - b.z)) for (const n of p.nodes) s.add(n);
  // the body (leaning with the tilt) over the wing roots, then the head with its two pointed ears
  const ear = v => {
    const b = [head[0] + v * X(0.5), head[1] - X(0.9)], o = [head[0] + v * X(1.9), head[1] + X(0.1)], t = [head[0] + v * X(2.1), head[1] - X(3.6)];
    return { type: 'poly', name: 'ear', underlay: true, mat: M, shade: 'flat', band: 2, pts: [b, t, o] };
  };
  const torso = { type: 'ellipse', name: 'body', underlay: true, mat: M, shade: 'sphere', cx: body[0], cy: body[1], rx: X(2.3), ry: X(1.5), rotate: lean * 18, origin: body };
  const skull = { type: 'ellipse', name: 'head', underlay: true, mat: M, shade: 'flat', band: 2, cx: head[0], cy: head[1], rx: X(1.9), ry: X(1.4) };
  for (const n of L.showFace ? [torso, ear(-1), ear(1), skull] : [ear(-1), ear(1), skull, torso]) s.add(n);
  const proc = ctx.lib.proc(s)
    .add('materialNoise', { part: 'body', amount: 0.25, seed: ctx.variant });
  if (L.showFace) {
    const hx = Math.round(head[0]), hy = Math.round(head[1]);
    // two ember eyes, a pale throat under the chin, and fangs either side of it in the attack
    const bx = Math.round(body[0]), by = Math.round(body[1] - X(0.2));
    proc.add('decal', { name: 'throat', part: 'body', mat: M, band: 0, shape: { type: 'rect', x: bx, y: by, w: 1, h: 1 } });
    proc.add('decal', { name: 'eyes', part: 'head', mat: 'accent', band: 1, shape: [{ type: 'rect', x: hx - 1, y: hy, w: 1, h: 1 }, { type: 'rect', x: hx + 1, y: hy, w: 1, h: 1 }] });
    if (ctx.state === 'attack') proc.add('decal', { name: 'fangs', part: 'body', mat: M, band: 0, shape: [{ type: 'rect', x: bx - 1, y: by, w: 1, h: 1 }, { type: 'rect', x: bx + 1, y: by, w: 1, h: 1 }] });
  } else {
    // from behind: a darker fur saddle down the back
    proc.add('decal', { name: 'saddle', part: 'body', mat: M, band: 2, shape: { type: 'ellipse', cx: body[0], cy: body[1] + X(0.4), rx: X(0.8), ry: X(1) } });
  }
  return proc.add('groundShadow', { cx: ctx.size[0] / 2, cy: rig.ground - 1, rx: Math.max(2, X(3.5)) }).render();
}

// ground: the cell centre under it (same as base.v5); head and hand at the head (the bite leaves from it)
export const anchors = ctx => {
  const L = layout(ctx), a = { ground: [Math.round(L.w / 2), L.ground] }, hd = L.head.map(Math.round);
  return { ...a, head: hd, hand: hd };
};
