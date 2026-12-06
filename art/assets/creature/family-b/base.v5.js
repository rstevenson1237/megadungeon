// family-b base.v5 (u1, from base.v3, the version Robert saw) — SHAPE DRAFT for Robert's art redo, wave 5: "bats: Redraw
// on the flyer rig with a wider wingspan and ears. Shape gate first." ONE change: the bat is redrawn on the shared flyer
// rig (`ctx.lib.rigs.body('flyer')`: body, head and two two-bone wings that beat on every state) in place of the
// creature ground frame of art/lib/beast.v1.js. The wings are wider (each arm + hand ~19 px, span ~30 px, was ~20) with
// finger struts and a scalloped trailing edge, and two pointed ears stand up off the head with a notch between them
// (they top the silhouette; were nubs lost behind the head). Silhouette and form only: flat leather (the recoloured body ramp, the main area), no proc layers but the
// ground shadow, no finish. Same 32 x 40 frame and ground anchor (16, 35); the four iso facings are the rig's diagonal
// headings (s = down-left, w = up-left, n and e their mirrors). In idle the wings are held near level (a glide), so
// the standing shape stays inside the brief's 0.4 m box; walk (the flight) and attack beat them through the full stroke.
export const meta = { brief: 'family-b', pass: 'u1', notes: 'SHAPE DRAFT: cave bat on the flyer rig, wide scalloped wings, tall ears', mirror: false, recolour: 'leather' };

const HEADING = { s: 'sw', w: 'nw', n: 'ne', e: 'se' };

function layout(ctx) {
  const [w, h] = ctx.size, X = v => (v * w) / 32, ground = h - 5;
  const rig = ctx.lib.rigs.body('flyer', ctx, {
    facing: HEADING[ctx.facing] ?? 'sw', ground, height: X(10), tilt: 0.03,
    proportions: { body: 0.4, head: 0.25, tail: 0.15, wing: 0.85, wing_tip: 1.05, hover: 1.6, wingUp: 0.12, wingSep: 0.12 },
  });
  // idle: a glide, the wings held near level and lifting a little between the two frames
  // walk (the flight) and attack: a full but bounded stroke (the rig's 58 degrees hung the wings straight down)
  const T = 2 * Math.PI, beat = Math.sin(T * ctx.t), lag = Math.sin(T * (ctx.t - 0.18));
  const wing = ctx.state === 'idle' ? (ctx.frame % 2 ? 93 : 97) : 106 + 28 * beat;
  const tip = ctx.state === 'idle' ? (ctx.frame % 2 ? -10 : -14) : -16 - 18 * lag;
  const ov = { angles: Object.fromEntries(['L', 'R'].flatMap(s => [[`wing${s}`, wing], [`wing${s}_tip`, tip]])) };
  const P = rig.pose(ctx.state, ctx.t, ov), front = rig.front, showFace = front > 0;
  const body = P.at('body', 0.45), hb = P.at('head', 0.3), head = [hb[0], body[1] - X(1.7)]; // the head sits on the shoulders
  return { w, h, X, rig, P, front, showFace, body, head, ground };
}

export function render(ctx) {
  const { pal } = ctx.dir, c = pal.leather, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx);
  const { X, P, rig, body, head } = L, pieces = [];
  const mid = (a, b, k = 0.5) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  for (const k of ['L', 'R']) {
    const sh = P.start(`wing${k}`), wr = P.end(`wing${k}`), tip = P.end(`wing${k}_tip`);
    const out = Math.sign(tip[0] - body[0]) || (k === 'L' ? -1 : 1);
    // two finger tips fan below the hand bone and the membrane meets the flank low on the body; the trailing edge is
    // notched (scalloped) between them, the bat's mark
    const f2 = [mid(wr, tip, 0.5)[0], Math.max(tip[1], wr[1]) + X(2.6)];
    const f3 = [mid(sh, wr, 0.8)[0], Math.max(sh[1], wr[1]) + X(3.4)];
    const flank = [body[0] + out * X(1.4), body[1] + X(1.2)];
    const sc = (a, b) => { const m = mid(a, b); return [m[0], m[1] - X(1.6)]; };
    pieces.push({ z: P.depth(`wing${k}`), nodes: [
      { type: 'path', name: 'wing', underlay: true, mat: c, shade: 'flat', band: 1, d: `M${sh.join(' ')} L${wr.join(' ')} L${tip.join(' ')} L${sc(tip, f2).join(' ')} L${f2.join(' ')} L${sc(f2, f3).join(' ')} L${f3.join(' ')} L${sc(f3, flank).join(' ')} L${flank.join(' ')} Z` },
      { type: 'tube', name: 'wing-bone', mat: c, shade: 'flat', band: 0, pts: [sh, wr, tip], w: 0.8 },
      { type: 'tube', name: 'finger', mat: c, shade: 'flat', band: 0, pts: [wr, f2], w: 0.6 },
      { type: 'tube', name: 'finger', mat: c, shade: 'flat', band: 0, pts: [wr, f3], w: 0.6 },
    ] });
  }
  for (const p of pieces.sort((a, b) => a.z - b.z)) for (const n of p.nodes) s.add(n);
  // the body over the wing roots, then the head with its two tall ears (from behind, the head sits behind the body and
  // only the ears and crown show over the shoulders)
  const ear = v => {
    const b = [head[0] + v * X(0.6), head[1] - X(1)], o = [head[0] + v * X(2.3), head[1] + X(0.2)], t = [head[0] + v * X(2.3), head[1] - X(3.6)];
    return { type: 'poly', name: 'ear', mat: c, shade: 'flat', band: 1, pts: [b, t, o] };
  };
  const torso = { type: 'ellipse', name: 'body', underlay: true, mat: c, shade: 'flat', band: 1, cx: body[0], cy: body[1], rx: X(2.3), ry: X(1.7) };
  const skull = { type: 'ellipse', name: 'head', mat: c, shade: 'flat', band: 1, cx: head[0], cy: head[1], rx: X(2), ry: X(1.4) };
  for (const n of L.showFace ? [torso, ear(-1), ear(1), skull] : [ear(-1), ear(1), skull, torso]) s.add(n);
  if (L.showFace) {
    for (const v of [-1, 1]) s.add({ type: 'rect', name: 'eye', x: Math.round(head[0] + v * X(0.9)), y: Math.round(head[1] + X(0.3)), w: 1, h: 1, color: 'accent.0' });
  }
  return ctx.lib.proc(s).add('groundShadow', { cx: ctx.size[0] / 2, cy: rig.ground - 1, rx: Math.max(2, X(4)) }).render();
}

// ground: the cell centre under it (same as base.v3); head and hand at the head (the bite leaves from it)
export const anchors = ctx => {
  const L = layout(ctx), a = { ground: [Math.round(L.w / 2), L.ground] }, hd = L.head.map(Math.round);
  return { ...a, head: hd, hand: hd };
};
