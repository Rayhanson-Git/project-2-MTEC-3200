// Drawing kit for the Handoff artwork.
// Everything is plain SVG built from numbers, so the same script always draws the same pictures.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import opentype from 'opentype.js';

const require = createRequire(import.meta.url);

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '..');

// The app's light palette, from src/tokens.ts, and the fixed colours the drawings use in both appearances.
export const C = {
  ground: '#FFF9F4',
  surface: '#FFFFFF',
  sunken: '#FBF3EC',
  tint: '#FFEADF',
  tintStrong: '#FFD9C7',
  line: '#EDDFD3',
  ink: '#2A201B',
  ink2: '#574A42',
  muted: '#76665C',
  brand: '#C8461F',
  brandInk: '#B03C17',
  sun: '#FFC53D',
  sunSoft: '#FFF2CF',
  goInk: '#0A6B4B',
  goSurface: '#DAF3E6',
  outInk: '#1F5C99',
  outSurface: '#E0EDFA',
  waitInk: '#8A5200',
  waitSurface: '#FFEFCB',
  tileCamera: '#FFE2D4',
  tileAudio: '#E6E1FF',
  tileLighting: '#FFEFC0',
  tileComputing: '#DCEDFF',
  tileAccessories: '#D9F2E3',
  tileOther: '#F2E5D9',
  // object colours inside the drawings
  charcoal: '#3B3D52',
  slate: '#565A78',
  coral: '#EC6A40',
  sky: '#6FA8E8',
  mint: '#5CC49A',
  lilac: '#8F7FEA',
  band: '#F2A516',
};

export const r2 = (n) => Math.round(n * 100) / 100;

// Every word is converted to outlines, so the README images look the same everywhere and need no web fonts.
const load = (p) => opentype.parse(fs.readFileSync(p).buffer.slice(0));
const fontsource = (pkg, file) => require.resolve(`@fontsource/${pkg}/files/${file}`);
export const F = {
  body: load(fontsource('figtree', 'figtree-latin-400-normal.woff')),
  medium: load(fontsource('figtree', 'figtree-latin-600-normal.woff')),
  bold: load(fontsource('figtree', 'figtree-latin-700-normal.woff')),
  display: load(fontsource('nunito', 'nunito-latin-800-normal.woff')),
  displayBold: load(fontsource('nunito', 'nunito-latin-700-normal.woff')),
};

export const measure = (str, font, size, tracking = 0) => font.getAdvanceWidth(str, size, { letterSpacing: tracking, kerning: true });

// Outlined text. anchor: start | middle | end. tracking is in em.
export function text(str, { font = F.body, size = 16, x = 0, y = 0, fill = C.ink, anchor = 'start', tracking = 0, opacity } = {}) {
  const w = measure(str, font, size, tracking);
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const d = font.getPath(str, x0, y, size, { letterSpacing: tracking, kerning: true }).toPathData(2);
  return `<path d="${d}" fill="${fill}"${opacity != null ? ` opacity="${opacity}"` : ''}/>`;
}

export function wrap(str, font, size, maxWidth) {
  const lines = []; let line = '';
  for (const w of str.split(/\s+/)) {
    const t = line ? `${line} ${w}` : w;
    if (measure(t, font, size) > maxWidth && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

export function paragraph(str, { font = F.body, size = 16, x = 0, y = 0, width = 300, lineHeight = 1.5, fill = C.muted, maxLines = 99 } = {}) {
  const lines = wrap(str, font, size, width);
  if (lines.length > maxLines) throw new Error(`Too long for ${maxLines} lines: ${str}`);
  return { svg: lines.map((l, i) => text(l, { font, size, x, y: y + i * size * lineHeight, fill })).join(''), height: lines.length * size * lineHeight };
}

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function svg(w, h, body, { title = '', desc = '', defs = '', style = '' } = {}) {
  const label = title ? ` role="img" aria-labelledby="t${desc ? ' d' : ''}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${label} fill="none">` +
    (title ? `<title id="t">${esc(title)}</title>` : '') + (desc ? `<desc id="d">${esc(desc)}</desc>` : '') +
    (style || defs ? `<defs>${style ? `<style>${style}</style>` : ''}${defs}</defs>` : '') + body + `</svg>\n`;
}

export function write(rel, content) {
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
  console.log('wrote', rel, `${(content.length / 1024).toFixed(1)} kB`);
}

// Rasterises an SVG string at the given pixel width. resvg is deterministic for the same input.
export function png(rel, svgText, width) {
  const image = new Resvg(svgText, { fitTo: { mode: 'width', value: width }, font: { loadSystemFonts: false } }).render();
  write(rel, image.asPng());
}
