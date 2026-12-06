// base.v8: the same source as base.v7, recorded under Robert's choice (2026-11-21 21:24 UTC: Robert chose to ship base.v7 (teleporter, stairs down, shallow)).
// terrain-teleporter base.v7 (u2) — from base.v6, the wave 3 retry (Robert approved one retry); every change is one the
// two v6 reviews named, nothing else: (1) the rim stones vary in size and spacing (2 to 5 px wide, some with a two-row
// top) instead of ten identical evenly spaced blocks, each with a lit top face (stone light), a front face (stone mid)
// and a shadow face down its right end (stone dark); (2) the stone-dark bed stops above the front edge, so the front
// stones sit on one outline row, not a two-pixel dark band under the rim; (3) the centre glow is an oval following the ring that fades
// outward (glow core, accent mid, accent dark) with the peak frame dimmed (no pale core, no lava slab); (4) the ring's
// accent line is drawn from hand-set row spans (2, 2, 1 px steps) so its left and right ends are smooth. Kept: the low
// 0.1 m stones, the 4-frame pulse (dark, mid, light, mid), the 32 x 32 frame and centre (W/2, H-8); stone stays the
// most-used ramp so the per-theme recolour holds. Colours are tokens (R11).
// base.v6 (u1): the two back side standing stones lowered to 0.1 m (see its header).
export const meta = { brief: 'terrain-teleporter', pass: 'u2', notes: 'varied lit/shadowed stones, oval fading glow, smooth ring ends, lighter under-rim outline', mirror: false };

export const params = {};

// the ring line and the bed as half-widths per row about the centre column (32-px frame, rows from the top)
const RIM = { y0: 20, hw: [4, 6, 8, 9, 9, 8, 6, 4] };                 // rows 20..27: steps 2, 2, 1, then 2 rows
const BED = { y0: 18, hw: [6, 9, 11, 12, 13, 13, 13, 13, 12, 11, 9] };   // rows 18..28: front stones make the bottom edge
// the glow's three ovals (row spans like the ring's, so they stay round at this size): halo, mid, core
const HALO = { y0: 22, hw: [3, 6, 6, 3] }, MID = { y0: 23, hw: [3, 3] }, CORE = { y0: 23, hw: [1, 1] };

// stones: [left x, top row, width, top rows, front rows, kind]; uneven sizes and gaps, back to front
const STONES = [
  [12, 18, 4, 1, 1, 'rune'], [17, 18, 2, 1, 1, ''],            // back middle: one long, one small
  [8, 19, 3, 1, 1, 'chip'], [21, 19, 4, 1, 1, ''],            // back sides
  [4, 20, 3, 1, 1, ''], [25, 20, 2, 1, 1, ''],                 // back corners: uneven
  [2, 22, 4, 1, 2, 'rune'], [27, 23, 3, 1, 1, 'chip'],         // west (big) and east (small, lower)
  [4, 26, 3, 1, 1, ''], [23, 25, 5, 2, 1, ''],                 // front corners: small west, broad east
  [7, 27, 5, 1, 1, 'chip'], [13, 28, 2, 1, 1, ''], [17, 27, 4, 2, 1, ''], // front: wide, small, deep
];

export function render(ctx) {
  const [W, H] = ctx.size, s = W / 32;
  const cx = W / 2, cy = H - 8;                              // the bottom diamond's centre
  const fr = Math.round((ctx.t || 0) * 4) % 4;               // 0 dark, 1 mid, 2 light, 3 mid
  const lvl = [0, 1, 2, 1][fr];

  const T = new Array(W * H).fill(null);
  const put = (x, y, t) => { if (x >= 0 && y >= 0 && x < W && y < H) T[y * W + x] = t; };
  const ell = (rx, ry) => (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 < 1;
  const spans = ({ y0, hw }) => (x, y) => {
    const r = Math.floor(y / s) - y0;
    if (r < 0 || r >= hw.length || !hw[r]) return false;
    const dx = (x + 0.5) / s - 16;
    return dx >= -hw[r] && dx < hw[r];
  };
  const bed = spans(BED), rim = spans(RIM);

  // the ring's bed (stone dark): what shows in the gaps between the stones
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bed(x, y) && !rim(x, y)) put(x, y, 'stone.2');

  // the inner floor: stone dark, a small worn patch, the 1 px ring line on accent mid, and the glow oval fading outward
  const halo = spans(HALO), mid = spans(MID), core = spans(CORE), wear = ell(2.2 * s, 0.9 * s);
  const haloT = 'accent.2';                                  // the faint oval, every frame
  const midT = [null, null, 'accent.1'][lvl];
  const coreT = [null, 'accent.1', 'glow.1'][lvl];           // peak: a 2 x 2 glow core, no pale accent light
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!rim(x, y)) continue;
    const edge = !rim(x - 1, y) || !rim(x + 1, y) || !rim(x, y - 1) || !rim(x, y + 1);
    let t = 'stone.2';
    if (edge) t = 'accent.1';
    else if (coreT && core(x, y)) t = coreT;
    else if (midT && mid(x, y)) t = midT;
    else if (halo(x, y)) t = haloT;
    else if (wear(x + Math.round(4 * s), y + Math.round(2 * s))) t = 'stone.1';
    put(x, y, t);
  }

  // the stones, back to front: lit top face (stone light), front face (stone mid), shadow face down the right end
  // (stone mid on the top, stone dark on the front); a rune is one accent-dark pixel in the face
  const order = STONES.map(([x, y, w, th, fh, k]) => [Math.round(x * s), Math.round(y * s), Math.round(w * s),
    Math.max(1, Math.round(th * s)), Math.max(1, Math.round(fh * s)), k])
    .sort((p, q) => (p[1] + p[3] + p[4]) - (q[1] + q[3] + q[4]));
  for (const [x0, yt, w, th, fh, k] of order) {
    for (let j = 0; j < th; j++) for (let i = 0; i < w; i++) put(x0 + i, yt + j, i === w - 1 ? 'stone.1' : 'stone.0');
    for (let j = 0; j < fh; j++) for (let i = 0; i < w; i++) put(x0 + i, yt + th + j, i === w - 1 ? 'stone.2' : 'stone.1');
    if (k === 'chip') put(x0, yt, bed(x0, yt) ? 'stone.2' : null);
    if (k === 'rune' && w > 2) put(x0 + 1, yt + th, 'accent.2');
  }

  // one outline round the silhouette; the bed stops above it at the front, so only 1 px of dark sits under the rim
  const filled = (x, y) => x >= 0 && y >= 0 && x < W && y < H && T[y * W + x] && T[y * W + x] !== 'outline';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (!T[y * W + x] && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))) T[y * W + x] = 'outline';

  // the token map as a scene of 1 px-high flat runs
  const sc = ctx.lib.t2.scene(W, H, { outline: false });
  for (let y = 0; y < H; y++) {
    let x = 0;
    while (x < W) {
      const t = T[y * W + x];
      if (!t) { x++; continue; }
      let e = x + 1; while (e < W && T[y * W + e] === t) e++;
      if (t === 'outline') sc.add({ type: 'rect', name: 'ink', x, y, w: e - x, h: 1, color: 'outline' });
      else {
        const [ramp, band] = t.split('.');
        sc.add({ type: 'rect', name: ramp === 'stone' ? 'stone' : 'glow', x, y, w: e - x, h: 1, mat: ctx.dir.pal[ramp], shade: 'flat', band: +band });
      }
      x = e;
    }
  }
  return ctx.lib.proc(sc).noDefaults().render();
}
