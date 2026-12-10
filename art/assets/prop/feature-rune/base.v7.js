// feature-rune base.v7 (x2, redo wave 2 retry) — from base.v5/v6. The brief's lineMin is now 0.65, so the rune need not be
// a filled disc. A carved ring and a rune, flat on the cell's floor diamond (centre (16, h-8)):
// - the ring: a 2 px band on a 2:1 ellipse (outer 14 x 7) with an ink rim outside and inside, broken by three gaps
//   (carved look); band glow mid when dormant, stone mid when spent;
// - the rune: algiz (a 2 px stave with two arms rising diagonally), 2 px strokes, glow light when dormant, stone dark when
//   spent; an ink groove wall above and left of each stroke, a lit lip (accent mid / stone mid) below and right.
// Floor undrawn. Role ramps and tokens only (R11).
export const meta = { brief: 'feature-rune', pass: 'x2', notes: 'broken 2px carved ring with ink rims + 2px algiz inside; glow when dormant, cold stone when spent', mirror: false };

export function render(ctx) {
  const [w, h] = ctx.size, g = new ctx.lib.Grid(w, h);
  const { pal, outline } = ctx.dir, gl = pal.glow, st = pal.stone, ac = pal.accent;
  const spent = ctx.state === 'spent';
  const cx = w / 2, cy = h - 8;
  const K = (x, y) => x + ',' + y;
  const ell = (x, y, rx, ry) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
  const gap = (x, y) => {
    const a = Math.atan2((y + 0.5 - cy) * 2, x + 0.5 - cx);
    for (const c of [-0.7, 2.3, 0.9]) { let d = Math.abs(a - c); d = Math.min(d, 2 * Math.PI - d); if (d < 0.16) return true; }
    return false;
  };
  const band = spent ? st[1] : gl[1];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (gap(x, y)) continue;
    const o = ell(x, y, 14, 7), b = ell(x, y, 12, 6), i = ell(x, y, 10, 5), j = ell(x, y, 9, 4.5);
    if (o && !b) g.set(x, y, outline);          // outer rim
    else if (b && !i) g.set(x, y, band);        // the 2 px band
    else if (i && !j) g.set(x, y, outline);     // inner rim
  }
  // the rune
  const G = new Set(), add = (x, y) => { G.add(K(x, y)); G.add(K(x + 1, y)); };
  const sx0 = cx - 1;
  for (let r = -1; r <= 3; r++) add(sx0, cy + r);
  for (let k = 0; k < 3; k++) { add(sx0 - 2 - 2 * k, cy - 1 - k); add(sx0 + 2 + 2 * k, cy - 1 - k); }
  const has = (x, y) => G.has(K(x, y));
  const skin = new Map();
  for (const k of G) {
    const [x, y] = k.split(',').map(Number);
    for (const [a, b, c] of [[0, -1, outline], [-1, 0, outline], [0, 1, spent ? st[1] : ac[1]], [1, 0, outline]]) {
      if (!has(x + a, y + b) && !skin.has(K(x + a, y + b))) skin.set(K(x + a, y + b), [x + a, y + b, c]);
    }
  }
  for (const [x, y, c] of skin.values()) g.set(x, y, c);
  for (const k of G) { const [x, y] = k.split(',').map(Number); g.set(x, y, spent ? st[0] : gl[gl.length - 1]); }
  return g;
}
