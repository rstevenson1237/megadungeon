// finish.v1 (f) on base.v2 — redraws the sheaf by direct pixels (redo.md): four clean 1 px shafts fanned from a leather
// tie with dark (ink) gaps between them, a distinct triangular metal arrowhead at the top end of each (3 rows, bright
// tip), and splayed accent/cloth fletching (vanes flared outward) at the bottom. Ramps and tokens only (R11).
export const base = 'base.v2';
export const meta = { notes: 'sheaf: 4 fanned shafts, metal arrowheads, splayed accent fletching, ink gaps' };

export function finish(g, ctx) {
  const w = g.w, h = g.h, { pal } = ctx.dir, ink = ctx.dir.outline;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g.alpha(x, y) > 0) g.clear(x, y);
  const cx = w >> 1, ty = h - 11; // the tie
  const px = new Map();
  const put = (x, y, c) => px.set(x + ',' + y, c);
  for (const s of [-1.0, -0.35, 0.35, 1.0]) {
    const at = (y) => Math.round(cx + s * (y - ty));
    const L = s < 0; // lit side is the left
    for (let y = ty - 9; y <= ty + 6; y++) put(at(y), y, pal.wood[L ? 1 : 2]);
    const hx = at(ty - 10);
    put(hx, ty - 14, pal.metal[0]);
    put(hx, ty - 13, pal.metal[0]);
    put(hx - 1, ty - 12, pal.metal[0]); put(hx, ty - 12, pal.metal[1]); put(hx + 1, ty - 12, pal.metal[2]);
    put(hx - 1, ty - 11, pal.metal[1]); put(hx, ty - 11, pal.metal[1]); put(hx + 1, ty - 11, pal.metal[2]);
    put(hx - 1, ty - 10, pal.metal[2]); put(hx + 1, ty - 10, pal.metal[2]);
    // fletching: a vane either side of the last four rows
    for (let y = ty + 3; y <= ty + 6; y++) { put(at(y) - 1, y, pal.accent[L ? 0 : 1]); put(at(y) + 1, y, pal.accent[L ? 1 : 2]); }
  }
  for (let x = -2; x <= 2; x++) for (let y = 0; y < 2; y++) put(cx + x, ty - 1 + y, x < 1 ? pal.leather[0] : pal.leather[1]); // the tie
  for (const k of px.keys()) {
    const [x, y] = k.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!px.has((x + dx) + ',' + (y + dy))) g.set(x + dx, y + dy, ink);
  }
  for (const [k, c] of px) { const [x, y] = k.split(',').map(Number); g.set(x, y, c); }
  return g;
}
