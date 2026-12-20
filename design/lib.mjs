// Drawing kit for the Handoff artwork.
// Everything is plain SVG built from numbers, so the same script always draws the same pictures.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '..');

// The app's own palette (src/ui.tsx), plus the amber of the equipment tag in the welcome photo.
export const C = {
  background: '#09131B',
  surface: '#10262F',
  raised: '#163B43',
  line: '#355761',
  text: '#F8EFE1',
  muted: '#B8D0D2',
  accent: '#F2DFC3',
  accentShade: '#DFC5A3',
  onAccent: '#172429',
  mint: '#A9E4D9',
  media: '#204651',
  mediaAlt: '#283950',
  amber: '#E3A452',
  amberShade: '#C4843A',
  deep: '#0E2229',
};

export const r2 = (n) => Math.round(n * 100) / 100;

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function svg(w, h, body, { title = '', desc = '', defs = '', style = '' } = {}) {
  const label = title ? ` role="img" aria-labelledby="t${desc ? ' d' : ''}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${label} fill="none">` +
    (title ? `<title id="t">${esc(title)}</title>` : '') + (desc ? `<desc id="d">${esc(desc)}</desc>` : '') +
    (style || defs ? `<defs>${style ? `<style>${style}</style>` : ''}${defs}</defs>` : '') + body + `</svg>\n`;
}

// An equipment tag: the amber luggage tag from the checkout desk, hanging from a string.
// (x, y) is the hole; the tag hangs below it, turned by `turn` degrees.
export function tag(x, y, { turn = -10, scale = 1, fill = C.amber, shade = C.amberShade, hole = C.deep, lines = true } = {}) {
  const w = 64, h = 104;
  const body = `M${-w / 2} 6 L${-w / 2 + 16} -14 H${w / 2 - 16} L${w / 2} 6 V${h - 20} Q${w / 2} ${h - 14} ${w / 2 - 6} ${h - 14} H${-w / 2 + 6} Q${-w / 2} ${h - 14} ${-w / 2} ${h - 20} Z`;
  let out = `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${turn}) scale(${scale})">`;
  out += `<path d="${body}" fill="${fill}"/>`;
  out += `<path d="M${w / 2 - 10} -4 L${w / 2} 6 V${h - 20} Q${w / 2} ${h - 14} ${w / 2 - 6} ${h - 14} H${w / 2 - 10} Z" fill="${shade}" opacity=".55"/>`;
  out += `<circle cx="0" cy="0" r="7" fill="${hole}"/>`;
  if (lines) out += `<path d="M-16 34H16M-16 50H8M-16 66H12" stroke="${shade}" stroke-width="5" stroke-linecap="round"/>`;
  return out + '</g>';
}

// String from an anchor point to a tag hole, with a little sag.
export function string(x1, y1, x2, y2, { sag = 18, color = C.accentShade, width = 4 } = {}) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
  return `<path d="M${r2(x1)} ${r2(y1)}Q${r2(mx)} ${r2(my)} ${r2(x2)} ${r2(y2)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
}

export const shadow = (cx, cy, rx, ry, opacity = 0.32) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity="${opacity}"/>`;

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
