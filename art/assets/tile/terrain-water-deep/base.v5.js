// terrain-water-deep base.v5 (u1, Robert's art redo, wave 3) — a new start from base.v4 (the base of the approved
// finish.v2), doing only what the user asked: "start again from `artgen texture water`, darker and calmer than shallow".
// The surface is rebuilt on artgen's water recipe (a warped sine sweep; the material call gives the palette-exact grid),
// moved onto the iso tile lattice (one whole cycle along the u axis, periodic noise) so diamonds tile seamlessly. Deep
// and calm: the body is the grass ramp's darkest step (about 95 % of the pixels, so the theme's deep-water token lands
// on it), with no bed, no outline and no grass.0 glint. The only light is one swell crest per tile, an unbroken 1 px
// 2:1 line along the v axis (two px a row, found where the phase passes a whole cycle), cut into long dashes by a mask
// that runs along the crest, so every frame shows the same 9-12 grass.1 px: the swells slide slowly toward the lower
// right, one band per 4-frame loop (ctx.t), and 3 -> 0 joins with no flicker. Frame size, the diamond and its
// placement are unchanged from base.v4. Grass ramp only (R11).
export const meta = { brief: 'terrain-water-deep', pass: 'u1', notes: 'deep water from the water recipe on the iso lattice: dark grass.2 body, one slow dashed grass.1 swell crest per tile, no glint, no bed' };

export const params = {
  calm: { type: 'range', min: 0.2, max: 0.8, step: 0.05, default: 0.3 },
};

export function render(ctx) {
  const { pal } = ctx.dir, P = ctx.params, [w, h] = ctx.size, N = ctx.lib.tex.noise;
  const G = pal.grass, last = G.length - 1, tau = Math.PI * 2, t = ctx.t || 0;
  const S = 16, seed = ctx.seed + 11 * ctx.variant, o = { w: S, h: S };
  const top = h - 16;
  const g = ctx.lib.tex.material('water', { size: [w, h], seed, ramps: { base: 'grass' } });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g.clear(x, y);
  // screen pixel -> the tile's (u, v) on its diamond axes, period S on the iso lattice (16, 8) / (-16, 8)
  const uv = (x, y) => {
    const sx = (x + 0.5 - w / 2) / 32, sy = (y + 0.5 - top) / 16;
    return [(sx + sy) * S, (sy - sx) * S];
  };
  // the water recipe's swell, as a phase: a warped sweep with one whole cycle along the u axis, so it stays periodic
  const phase = (x, y) => {
    const [u, v] = uv(x, y);
    return u / S + 0.45 * N.gradient(u, v, { ...o, cells: 2, octaves: 2, seed }) - t;
  };
  for (let y = top; y < h; y++) for (let x = 0; x < w; x++) {
    const [u, v] = uv(x, y);
    if (u < 0 || v < 0 || u >= S || v >= S) continue;
    // a swell crest: the phase passes a whole cycle between this pixel and the one two to its right, so every crest
    // is an even, unbroken 1 px 2:1 line (two lit px a row), however it falls on the pixel grid
    const crest = Math.floor(phase(x, y)) !== Math.floor(phase(x + 2, y));
    // calm mask along the crest (it runs along v and only travels in u), so the crest breaks into the same long dashes
    // in every frame: a steady amount of light that slides, never flickers
    const calm = N.gradient(v, 3, { ...o, cells: 2, octaves: 2, seed: seed + 5 });
    let col = G[last];
    if (crest && calm > P.calm) col = G[last - 1];
    g.set(x, y, col);
  }
  return g;
}
