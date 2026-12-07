// Shared helpers for the decor kit scripts: no dependencies (node:zlib for PNG).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import os from 'node:os';
import { spawnSync } from 'node:child_process';

// ------------------------------------------------------------ PNG (RGBA8 / RGB8, not interlaced)

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = buf => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

export function readPng(file) {
  const b = fs.readFileSync(file);
  let p = 8, w = 0, h = 0, ct = 0, bd = 0, il = 0; const idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p), type = b.toString('ascii', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bd = d[8]; ct = d[9]; il = d[12]; }
    else if (type === 'IDAT') idat.push(d);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  if (bd !== 8 || il !== 0 || (ct !== 6 && ct !== 2)) throw new Error(`${file}: only 8-bit RGB/RGBA, not interlaced (got depth ${bd}, type ${ct}, interlace ${il})`);
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp;
  const out = new Uint8Array(w * h * 4), prev = new Uint8Array(stride), cur = new Uint8Array(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, up = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let v = row[i];
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1;
      else if (f === 4) { const pp = a + up - c, pa = Math.abs(pp - a), pb = Math.abs(pp - up), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
      cur[i] = v & 255;
    }
    for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; out[o] = cur[x * bpp]; out[o + 1] = cur[x * bpp + 1]; out[o + 2] = cur[x * bpp + 2]; out[o + 3] = bpp === 4 ? cur[x * bpp + 3] : 255; }
    prev.set(cur);
  }
  return { w, h, data: out };
}

export function writePng(file, img) {
  const { w, h, data } = img, raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(data.buffer, data.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const chunk = (type, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(type, 'ascii'), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

export const blank = (w, h, rgba = [0, 0, 0, 0]) => { const d = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) d.set(rgba, i * 4); return { w, h, data: d }; };
/** copy src (or a region of it) into dst at (dx, dy), scaled by an integer k, alpha 0 skipped */
export function blit(dst, src, dx, dy, k = 1, rect = [0, 0, src.w, src.h]) {
  const [sx0, sy0, sw, sh] = rect;
  for (let y = 0; y < sh * k; y++) for (let x = 0; x < sw * k; x++) {
    const tx = dx + x, ty = dy + y; if (tx < 0 || ty < 0 || tx >= dst.w || ty >= dst.h) continue;
    const so = ((sy0 + Math.floor(y / k)) * src.w + sx0 + Math.floor(x / k)) * 4;
    if (src.data[so + 3] === 0) continue;
    dst.data.set(src.data.subarray(so, so + 4), (ty * dst.w + tx) * 4);
  }
}
export function fillRect(img, x0, y0, w, h, rgba) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x >= 0 && y >= 0 && x < img.w && y < img.h) img.data.set(rgba, (y * img.w + x) * 4); }

// ------------------------------------------------------------ project, briefs, renders

export function artRoot(from) {
  let d = path.resolve(from);
  for (;;) {
    if (path.basename(d) === 'art' && fs.existsSync(path.join(d, 'direction.json'))) return d;
    if (fs.existsSync(path.join(d, 'art', 'direction.json'))) return path.join(d, 'art');
    const up = path.dirname(d); if (up === d) throw new Error(`no art/direction.json above ${from}`); d = up;
  }
}
export const projectRoot = from => path.dirname(artRoot(from));

/** an asset id or a directory → an absolute asset directory */
export function assetDir(arg, cwd = process.cwd()) {
  if (fs.existsSync(path.resolve(cwd, arg, 'brief.json'))) return path.resolve(cwd, arg);
  const art = artRoot(cwd);
  for (const base of ['assets', 'scratch']) {
    const top = path.join(art, base);
    if (!fs.existsSync(top)) continue;
    if (fs.existsSync(path.join(top, arg, 'brief.json'))) return path.join(top, arg);
    for (const k of fs.readdirSync(top)) if (fs.existsSync(path.join(top, k, arg, 'brief.json'))) return path.join(top, k, arg);
  }
  throw new Error(`no asset '${arg}'`);
}

export function artgen(args, cwd) {
  const root = projectRoot(cwd);
  const tmp = path.join(os.tmpdir(), `art-decor-${process.pid}-${Math.random().toString(36).slice(2)}.out`);
  const fd = fs.openSync(tmp, 'w'); // a file, not a pipe: the CLI cuts piped --json output at 64 KiB
  const r = spawnSync(process.execPath, [path.join(root, 'tools/artgen/artgen.js'), ...args], { cwd: root, stdio: ['ignore', fd, 'pipe'], maxBuffer: 1 << 28 });
  fs.closeSync(fd);
  const stdout = fs.readFileSync(tmp, 'utf8'); fs.unlinkSync(tmp);
  return { status: r.status, stdout, stderr: String(r.stderr ?? '') };
}

let briefCache = null;
/** the full brief: the asset's brief.json over its briefs.yaml entry */
export function fullBrief(dir) {
  const local = JSON.parse(fs.readFileSync(path.join(dir, 'brief.json'), 'utf8'));
  if (local.states && local.anims) return local;
  if (!briefCache) { const r = artgen(['brief', 'list', '--json'], dir); briefCache = JSON.parse(r.stdout); }
  const all = Array.isArray(briefCache) ? briefCache : Object.values(briefCache);
  const y = all.find(b => b.id === local.id) ?? {};
  const o = { ...y, ...local }; delete o.batch; delete o.priority;
  return o;
}

/** the cells of a render strip in renderAsset's order: state, then facing, then frame */
export function cellList(brief) {
  const facings = (brief.directions ?? 4) === 4 ? ['s', 'w', 'n', 'e'] : (brief.directions === 8 ? ['s', 'sw', 'w', 'nw', 'n', 'ne', 'e', 'se'] : ['s']);
  const out = [];
  for (const st of brief.states ?? ['idle']) {
    const n = brief.anims?.[st]?.frames ?? 1;
    for (const f of facings) for (let fr = 0; fr < n; fr++) out.push({ state: st, facing: f, frame: fr, durations: brief.anims?.[st]?.durations });
  }
  return out;
}

const newest = dir => { let t = 0; if (!fs.existsSync(dir)) return 0; for (const f of fs.readdirSync(dir)) if (f.endsWith('.js')) t = Math.max(t, fs.statSync(path.join(dir, f)).mtimeMs); return t; };
/** render a version if its strip is missing or older than its sources; returns the strip's path */
export function ensureRender(dir, version, { force = false } = {}) {
  const png = path.join(dir, 'out', `${version}.png`), src = path.join(dir, `${version}.js`);
  const art = artRoot(dir);
  const stale = !fs.existsSync(png) || fs.statSync(png).mtimeMs < Math.max(fs.statSync(src).mtimeMs, newest(path.join(art, 'lib')), fs.statSync(path.join(dir, 'brief.json')).mtimeMs);
  if (force || stale) {
    const t0 = Date.now() - 1000;
    const r = artgen(['render', dir, '--version', version], dir);
    // a failing gate still writes the strip (exit 1): only a missing or old strip is an error here
    if (!fs.existsSync(png) || fs.statSync(png).mtimeMs < t0) throw new Error(`render ${dir} ${version} failed:\n${r.stdout}\n${r.stderr}`);
  }
  return png;
}

/** a strip → per-cell opaque masks */
export function cellMasks(img, n) {
  const cw = img.w / n, ch = img.h;
  if (!Number.isInteger(cw)) throw new Error(`strip ${img.w} px wide does not split into ${n} cells`);
  const cells = [];
  for (let c = 0; c < n; c++) {
    const m = new Uint8Array(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) m[y * cw + x] = img.data[(y * img.w + c * cw + x) * 4 + 3] === 255 ? 1 : 0;
    cells.push(m);
  }
  return { cw, ch, cells };
}

/** Write a scratch copy of an asset that renders `version` of it (from another dir), with brief overrides. */
export function makeScratch(srcDir, version, scratchId, briefOver = {}) {
  const art = artRoot(srcDir), dir = path.join(art, 'scratch', scratchId);
  fs.mkdirSync(dir, { recursive: true });
  const brief = { ...fullBrief(srcDir), ...briefOver, id: scratchId };
  fs.writeFileSync(path.join(dir, 'brief.json'), JSON.stringify(brief, null, 1));
  const rel = path.relative(dir, path.join(srcDir, `${version}.js`)).split(path.sep).join('/');
  fs.writeFileSync(path.join(dir, 'base.v1.js'), `// scratch: ${path.relative(art, srcDir)}/${version} with brief overrides ${JSON.stringify(briefOver)}\nexport * from '${rel.startsWith('.') ? rel : './' + rel}';\n`);
  return dir;
}

export const hex = (r, g, b) => '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
export const rgba = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), 255];
/** a seeded generator (mulberry32) for the scripts' random letters and sides */
export function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** true when the module is the script node was started with (through symlinks too) */
export const isMain = url => { try { return fs.realpathSync(new URL(url)) === fs.realpathSync(process.argv[1]); } catch { return false; } };

/** A scratch copy of a decorated version with some of its layers switched off (ctx.brief.decorOff). */
export function offScratch(decorDir, version, layerIds, tag) {
  const id = `${path.basename(decorDir)}--off-${tag ?? list(layerIds).join('+')}`;
  return makeScratch(decorDir, version, id, { decorOff: list(layerIds) });
}
const list = v => (Array.isArray(v) ? v : [v]);

/** pixels whose colour differs between two same-size images, and opaque-mask differences */
export function pixelDiff(a, b) {
  let colour = 0, mask = 0;
  for (let i = 0; i < a.w * a.h; i++) {
    const oa = a.data[i * 4 + 3] === 255, ob = b.data[i * 4 + 3] === 255;
    if (oa !== ob) { mask++; continue; }
    if (oa && (a.data[i * 4] !== b.data[i * 4] || a.data[i * 4 + 1] !== b.data[i * 4 + 1] || a.data[i * 4 + 2] !== b.data[i * 4 + 2])) colour++;
  }
  return { colour, mask };
}
