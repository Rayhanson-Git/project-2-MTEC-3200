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

// The app's palette, from src/tokens.ts.
export const C = {
  night: '#05080C',
  ground: '#091218',
  surface: '#0D1B21',
  raised: '#12282F',
  sunken: '#070D12',
  hairline: '#1D353C',
  rule: '#347C80',
  deep: '#0F3D3E',
  ink: '#EADCC8',
  ink2: '#CEC2AF',
  ice: '#8DBFC3',
  muted: '#7FA7AB',
  signal: '#F25856',
  signalDeep: '#DB2B33',
  go: '#8EDCC9',
  goSurface: '#0F2A28',
  media: '#0F2329',
};

export const r2 = (n) => Math.round(n * 100) / 100;

// Every word is converted to outlines, so the README images look the same everywhere and need no web fonts.
const fontFile = (file) => require.resolve(`@fontsource/inter/files/${file}`);
const load = (p) => opentype.parse(fs.readFileSync(p).buffer.slice(0));
const fontsource = (pkg, file) => require.resolve(`@fontsource/${pkg}/files/${file}`);
export const F = {
  body: load(fontFile('inter-latin-400-normal.woff')),
  medium: load(fontFile('inter-latin-600-normal.woff')),
  display: load(fontsource('space-grotesk', 'space-grotesk-latin-600-normal.woff')),
  displayMedium: load(fontsource('space-grotesk', 'space-grotesk-latin-500-normal.woff')),
  mono: load(fontsource('jetbrains-mono', 'jetbrains-mono-latin-500-normal.woff')),
};

export const measure = (str, font, size, tracking = 0) => font.getAdvanceWidth(str, size, { letterSpacing: tracking, kerning: true });

// Outlined text. anchor: start | middle | end. tracking is in em.
export function text(str, { font = F.body, size = 16, x = 0, y = 0, fill = C.text, anchor = 'start', tracking = 0, opacity } = {}) {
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

// A mono label in capitals, like the kickers and readouts in the app.
export const label = (str, o = {}) => text(str.toUpperCase(), { font: F.mono, size: 13, fill: C.ice, tracking: 0.12, ...o });

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function svg(w, h, body, { title = '', desc = '', defs = '', style = '' } = {}) {
  const label = title ? ` role="img" aria-labelledby="t${desc ? ' d' : ''}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${label} fill="none">` +
    (title ? `<title id="t">${esc(title)}</title>` : '') + (desc ? `<desc id="d">${esc(desc)}</desc>` : '') +
    (style || defs ? `<defs>${style ? `<style>${style}</style>` : ''}${defs}</defs>` : '') + body + `</svg>\n`;
}

// The handoff tag: a small crimson outline hanging from a dashed string, the one warm mark in each drawing.
// (x, y) is the hole; the tag hangs below it, turned by `turn` degrees.
export function tag(x, y, { turn = -10, scale = 1 } = {}) {
  const w = 54, h = 86;
  const body = `M${-w / 2} 8 L${-w / 2 + 14} -10 H${w / 2 - 14} L${w / 2} 8 V${h - 18} Q${w / 2} ${h - 12} ${w / 2 - 6} ${h - 12} H${-w / 2 + 6} Q${-w / 2} ${h - 12} ${-w / 2} ${h - 18} Z`;
  let out = `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${turn}) scale(${scale})">`;
  out += `<path d="${body}" stroke="${C.signal}" stroke-width="5" stroke-linejoin="round"/>`;
  out += `<circle cx="0" cy="2" r="6" fill="${C.signal}"/>`;
  out += `<path d="M-12 32H12M-12 46H6" stroke="${C.signal}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  return out + '</g>';
}

// Dashed string from an anchor point to a tag hole, with a little sag.
export function string(x1, y1, x2, y2, { sag = 18 } = {}) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
  return `<path d="M${r2(x1)} ${r2(y1)}Q${r2(mx)} ${r2(my)} ${r2(x2)} ${r2(y2)}" stroke="${C.ice}" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 7"/>`;
}

// A ruler the drawing stands on: a thin line with a tick every 24 units and a longer one every 96.
export function baseline(y, x1 = 120, x2 = 600) {
  let ticks = '';
  for (let x = x1; x <= x2; x += 24) ticks += `M${x} ${y}v${(x - x1) % 96 === 0 ? 14 : 7}`;
  return `<path d="M${x1} ${y}H${x2}" stroke="${C.rule}" stroke-width="2.5"/><path d="${ticks}" stroke="${C.rule}" stroke-width="2.5"/>`;
}

// A dimension line with end ticks and a node in the middle, the way a technical drawing marks a size.
export function dimension(x1, y1, x2, y2) {
  const horizontal = y1 === y2;
  const t = horizontal ? (x) => `M${x} ${y1 - 9}v18` : (y) => `M${x1 - 9} ${y}h18`;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return `<path d="M${x1} ${y1}L${x2} ${y2}${horizontal ? t(x1) + t(x2) : t(y1) + t(y2)}" stroke="${C.rule}" stroke-width="2.5" stroke-linecap="round"/>` +
    `<circle cx="${mx}" cy="${my}" r="6" fill="${C.ground}" stroke="${C.ice}" stroke-width="3"/>`;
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
