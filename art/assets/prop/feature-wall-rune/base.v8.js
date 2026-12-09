// feature-wall-rune base.v8 (x3, redo wave 2 retry) — from base.v7 (6.5 / 5.5 "pasted on, not carved"). The brief's lineMin is
// now 0.65, so the cut need not be all ink. New mark: a chiselled recess in the wall stone, a rectangle sheared with the
// face (12 x 23 px), its rim ink, shadowed stone dark inside the top and left edges, a stone light lip inside the bottom
// and right edges; the rune cut in it is fehu with 2 px strokes (stave and two branches), glow when dormant (the
// stave and branches glow light, a glow mid step beside them), cold stone mid when spent. Same frame, same six states and
// placement. Role ramps only (R11).
export const meta = { brief: 'feature-wall-rune', pass: 'x3', notes: 'sheared chiselled recess (ink rim, dark top-left, lit lip) with a 2 px fehu: glow when dormant, cold stone when spent', mirror: false };

export const params = {};

const K = (x, y) => x + ',' + y;
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function line(x0, y0, x1, y1, f) {
  let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
  for (;;) { f(x0, y0); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
// fehu in (u, v) cells, u right 0..7, v down 0..16: 2 px stave, branches rising right
function glyph() {
  const S = new Set(), add = (u, v) => { S.add(K(u, v)); S.add(K(u + 1, v)); };
  for (let v = 0; v <= 16; v++) add(0, v);
  for (const [a, b, c, d] of [[1, 6, 6, 1], [1, 12, 6, 7]]) line(a, b, c, d, (u, v) => { add(u, v); add(u, v + 1); });
  return S;
}
function paint(ctx, g, map, spent, inside) {
  const { pal, outline } = ctx.dir, gl = pal.glow, st = pal.stone, ac = pal.accent;
  const ok = (x, y) => g.inb(x, y) && (!inside || inside(x, y));
  const R = new Map(); // recess interior: key -> [x, y, u, v]
  for (let u = -3; u <= 9; u++) for (let v = -3; v <= 19; v++) { const [x, y] = map(u, v); if (ok(x, y)) R.set(K(x, y), [x, y, u, v]); }
  const rim = new Map();
  for (const [x, y] of R.values()) for (const [a, b] of N4) if (!R.has(K(x + a, y + b)) && g.inb(x + a, y + b)) rim.set(K(x + a, y + b), [x + a, y + b]);
  for (const [x, y] of rim.values()) g.set(x, y, outline);
  for (const [k, [x, y]] of R) {
    const top = !R.has(K(x, y - 1)) || !R.has(K(x - 1, y)), low = !R.has(K(x, y + 1)) || !R.has(K(x + 1, y));
    g.set(x, y, top ? st[0] : low ? st[st.length - 1] : st[Math.min(2, st.length - 1)]);
  }
  const G = new Map();
  for (const k of glyph()) { const [u, v] = k.split(',').map(Number); const [x, y] = map(u, v); if (R.has(K(x, y))) G.set(K(x, y), [x, y]); }
  // the groove wall: a stone dark pixel above and left of each stroke
  for (const [x, y] of G.values()) for (const [a, b] of [[0, -1], [-1, 0]]) { const k = K(x + a, y + b); if (R.has(k) && !G.has(k)) g.set(x + a, y + b, st[st.length - 1]); }
  for (const [x, y] of G.values()) {
    const rimLow = !G.has(K(x, y + 1)) || !G.has(K(x + 1, y));
    g.set(x, y, spent ? (rimLow ? st[1] : st[1]) : gl[gl.length - 1]);
  }
  if (!spent) { // glow mid on the lower/right edge of each stroke, a halo in the groove
    for (const [x, y] of G.values()) if (!G.has(K(x, y + 1)) || !G.has(K(x + 1, y))) g.set(x, y, gl[Math.min(1, gl.length - 1)]);
  }
}

export function render(ctx) {
  const [w, h] = ctx.size, g = new ctx.lib.Grid(w, h);
  const spent = String(ctx.state).endsWith('-spent'), face = String(ctx.state).replace('-spent', '');
  if (face === 'cap') {
    const T = h - 16 - Math.max(2, Math.round((h - 16) / 6)), cx = w / 2, cy = T + 8;
    const map = (u, v) => [Math.round(cx - 4 + u), Math.round(cy - 6 + 0.6 * v)];
    const inside = (x, y) => Math.abs(x + 0.5 - cx) / (w / 2) + Math.abs(y + 0.5 - cy) / 8 <= 0.9;
    paint(ctx, g, map, spent, inside);
  } else {
    const right = face === 'right', x0 = right ? w - 1 - 3 - 9 : 4, v0 = 2;
    const map = (u, v) => { const x = x0 + u, y = 8 + Math.floor((right ? w - 1 - x : x) / 2) + v0 + v; return [x, y]; };
    paint(ctx, g, map, spent, null);
  }
  return g;
}
