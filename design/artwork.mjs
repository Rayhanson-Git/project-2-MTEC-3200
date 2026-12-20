// Draws the Handoff artwork into ../assets.
// Run from design/: npm install && npm run build
//
// - assets/illustrations/*.png: one line drawing per equipment category, shown on listings that have no photo yet.
//   The categories match src/listing-data.ts.
// - assets/app-icon/*.png: the app icon, the Android adaptive icon and the web favicon.
// - assets/logo.svg: the Handoff mark.
// - assets/hero.svg and assets/social-preview.png: the README banner and GitHub's link preview.
//
// The style matches the app: thin cream and teal lines with nodes, ruler ticks and dimension marks, and one
// crimson mark per picture. The mark's geometry is the same as BrandMark in src/brand.tsx.
import { C, F, r2, svg, tag, string, baseline, dimension, write, png, text, paragraph, label, measure } from './lib.mjs';

const W = 720, H = 540;
const INK = `stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`;
const ICE = `stroke="${C.ice}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;
const RULE = `stroke="${C.rule}" stroke-width="2.5" stroke-linecap="round"`;

// --------------------------------------------------------------- the mark
// A lender and a borrower; the item goes out along the top arc and comes back along the bottom one.
const M = {
  lender: [130, 280], borrower: [382, 280], r: 44,
  out: 'M184 246Q256 92 328 246',
  back: 'M328 314Q256 468 184 314',
  item: [234, 147, 44],
};

function mark({ plate = true, ring = false } = {}) {
  let out = '';
  if (plate) {
    out += `<rect width="512" height="512" rx="116" fill="url(#plate)"/>`;
    out += `<rect x="3" y="3" width="506" height="506" rx="113" stroke="${C.rule}" stroke-width="6"/>`;
  }
  if (ring) out += tickRing(256, 256, 214, 72, 10, 5, C.rule, 3);
  const line = (d, c) => `<path d="${d}" stroke="${c}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>`;
  out += `<circle cx="${M.lender[0]}" cy="${M.lender[1]}" r="${M.r}" stroke="${C.ink}" stroke-width="24"/>`;
  out += `<circle cx="${M.borrower[0]}" cy="${M.borrower[1]}" r="${M.r}" stroke="${C.ink}" stroke-width="24"/>`;
  out += line(M.out, C.ink) + line(M.back, C.ice);
  const [x, y, s] = M.item;
  out += `<rect x="${x - 8}" y="${y - 8}" width="${s + 16}" height="${s + 16}" rx="15" fill="${plate ? C.surface : C.ground}"/>`;
  out += `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="10" fill="${C.signal}"/>`;
  return out;
}

function tickRing(cx, cy, r, count, long, short, color, width) {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2, l = i % 6 === 0 ? long : short;
    d += `M${r2(cx + Math.cos(a) * r)} ${r2(cy + Math.sin(a) * r)}L${r2(cx + Math.cos(a) * (r + l))} ${r2(cy + Math.sin(a) * (r + l))}`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="${width}"/>`;
}

const plateDefs = `<radialGradient id="plate" cx=".32" cy=".24" r=".9"><stop offset="0" stop-color="${C.raised}"/><stop offset=".6" stop-color="${C.surface}"/><stop offset="1" stop-color="${C.ground}"/></radialGradient>`;

function logo() {
  write('assets/logo.svg', svg(512, 512, mark(), {
    title: 'Handoff',
    desc: 'The Handoff mark: two rings for a lender and a borrower, joined by a cream arc that carries the item out and a teal arc that brings it back, with the item as a crimson square at the top.',
    defs: plateDefs,
  }));
}

function appIcons() {
  // iOS and the default icon: full-bleed plate, no rounded corners (the system rounds them).
  const full = svg(1024, 1024, `<rect width="1024" height="1024" fill="url(#plate)"/>` +
    `<g transform="translate(112 112) scale(1.5625)">${mark({ plate: false, ring: true })}</g>`, { defs: plateDefs });
  png('assets/app-icon/icon.png', full, 1024);
  // Android adaptive icon: the mark alone, inside the 66% safe zone; the background colour comes from app.json.
  const fg = svg(1024, 1024, `<g transform="translate(232 232) scale(1.09375)">${mark({ plate: false })}</g>`);
  png('assets/app-icon/adaptive-icon.png', fg, 1024);
  png('assets/app-icon/favicon.png', svg(512, 512, mark(), { defs: plateDefs }), 64);
}

// -------------------------------------------------------- category drawings
// Each drawing stands on a ruler, with one dimension line and the crimson tag hanging off the gear.

function camera() {
  let b = baseline(438);
  b += dimension(196, 118, 524, 118);
  // body, viewfinder hump, grip and shutter
  b += `<rect x="196" y="190" width="328" height="210" rx="34" ${INK}/>`;
  b += `<path d="M300 190L322 150H418L440 190" ${INK}/>`;
  b += `<path d="M250 190V400" ${ICE}/>`;
  b += `<rect x="212" y="164" width="46" height="18" rx="8" ${ICE}/>`;
  b += `<circle cx="478" cy="226" r="9" ${ICE}/>`;
  // lens: rings and an alignment cross, like a viewfinder
  b += `<path d="M268 296H492M380 184V408" ${RULE} stroke-dasharray="3 9"/>`;
  b += `<circle cx="380" cy="296" r="92" ${INK} fill="${C.ground}"/>`;
  b += `<circle cx="380" cy="296" r="66" ${ICE}/>`;
  b += `<circle cx="380" cy="296" r="38" ${ICE}/>`;
  b += `<circle cx="380" cy="296" r="9" fill="${C.ice}"/>`;
  b += `<path d="M334 262A58 58 0 0 1 392 240" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  // strap lug and tag
  b += `<circle cx="196" cy="230" r="9" fill="${C.ground}" ${ICE}/>`;
  b += string(190, 236, 140, 292, { sag: 10 });
  b += tag(140, 296, { turn: 8 });
  return b;
}

function audio() {
  let b = baseline(474);
  b += dimension(232, 100, 232, 446);
  // microphone head: two capsules behind a guard
  b += `<path d="M270 196L294 100H426L450 196" ${INK}/>`;
  b += `<circle cx="330" cy="148" r="32" ${ICE}/><circle cx="390" cy="148" r="32" ${ICE}/>`;
  for (const x of [318, 330, 342, 378, 390, 402]) b += `<path d="M${x} 128V168" stroke="${C.ice}" stroke-width="3" opacity=".55"/>`;
  // body
  b += `<rect x="286" y="196" width="148" height="250" rx="32" ${INK}/>`;
  // screen with a level meter
  b += `<rect x="306" y="226" width="108" height="70" rx="10" ${ICE}/>`;
  b += `<path d="M318 262H330L336 246L344 282L352 238L360 288L368 252L376 270L382 262H402" ${ICE}/>`;
  // controls
  b += `<circle cx="360" cy="352" r="24" ${INK}/><circle cx="360" cy="352" r="8" fill="${C.ink}"/>`;
  b += `<path d="M318 404H344M376 404H402" ${ICE}/>`;
  // wrist strap and tag
  b += `<path d="M302 444C282 478 252 480 240 462" ${ICE} stroke-dasharray="2 8"/>`;
  b += string(434, 396, 500, 388, { sag: 22 });
  b += tag(500, 392, { turn: -16 });
  return b;
}

function lighting() {
  let b = baseline(476);
  b += dimension(184, 92, 536, 92);
  // panel with its LEDs, every third one dark
  b += `<rect x="184" y="120" width="352" height="206" rx="20" ${INK}/>`;
  b += `<rect x="206" y="142" width="308" height="162" rx="10" ${ICE}/>`;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 9; col++) {
      const lit = (row + col) % 3 !== 0, x = r2(230 + col * 32.5), y = r2(164 + row * 29.5);
      b += lit ? `<circle cx="${x}" cy="${y}" r="7" fill="${C.ink2}"/>` : `<circle cx="${x}" cy="${y}" r="6" stroke="${C.rule}" stroke-width="2.5"/>`;
    }
  }
  // yoke, stand and three legs
  b += `<path d="M222 246V314Q222 334 242 334H478Q498 334 498 314V246" ${ICE}/>`;
  b += `<path d="M360 334V440M360 436L270 472M360 436L450 472M360 436V474" ${INK}/>`;
  b += `<circle cx="360" cy="400" r="9" fill="${C.ground}" ${ICE}/>`;
  // tag on the yoke knob
  b += `<circle cx="498" cy="314" r="11" fill="${C.ground}" ${ICE}/>`;
  b += string(504, 320, 572, 330, { sag: 18 });
  b += tag(572, 334, { turn: -10 });
  return b;
}

function computing() {
  let b = baseline(436);
  b += dimension(150, 92, 570, 92);
  // lid and screen
  b += `<rect x="200" y="118" width="320" height="222" rx="18" ${INK}/>`;
  b += `<rect x="220" y="138" width="280" height="182" rx="8" ${ICE}/>`;
  // on the screen: a loan moving along its line
  b += `<path d="M252 230H468" stroke="${C.rule}" stroke-width="3"/><path d="M252 230H306" stroke="${C.ice}" stroke-width="4"/>`;
  [252, 306, 360, 414, 468].forEach((x, i) => {
    b += i < 1 ? `<circle cx="${x}" cy="230" r="8" fill="${C.ice}"/>`
      : i === 1 ? `<circle cx="${x}" cy="230" r="12" stroke="${C.ink}" stroke-width="4" fill="${C.ground}"/><circle cx="${x}" cy="230" r="5" fill="${C.ink}"/>`
      : `<circle cx="${x}" cy="230" r="7" stroke="${C.rule}" stroke-width="3" fill="${C.ground}"/>`;
  });
  b += `<path d="M252 178H344M252 194H310M252 278H330" stroke="${C.ice}" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
  // base and trackpad
  b += `<path d="M150 350H570L548 398Q544 408 532 408H188Q176 408 172 398Z" ${INK}/>`;
  b += `<path d="M322 374H398" ${ICE}/>`;
  // tag tied to the hinge
  b += string(176, 352, 128, 360, { sag: 18 });
  b += tag(128, 364, { turn: 12 });
  return b;
}

function accessories() {
  let b = baseline(478);
  b += dimension(150, 96, 150, 474);
  // tripod: head, pan handle, centre column and three legs with their locks
  const head = [360, 198];
  for (const [fx, fy] of [[226, 474], [360, 478], [494, 474]]) {
    b += `<path d="M${head[0]} ${head[1]}L${fx} ${fy}" ${INK}/>`;
    const jx = head[0] + (fx - head[0]) * 0.55, jy = head[1] + (fy - head[1]) * 0.55;
    b += `<circle cx="${r2(jx)}" cy="${r2(jy)}" r="11" fill="${C.ground}" ${ICE}/>`;
  }
  b += `<path d="M360 150V300" ${ICE}/>`;
  b += `<rect x="298" y="118" width="124" height="38" rx="12" ${INK} fill="${C.ground}"/>`;
  b += `<rect x="322" y="96" width="76" height="22" rx="8" ${ICE}/>`;
  b += `<path d="M422 138H500" ${INK}/>`;
  b += string(496, 140, 540, 196, { sag: 6 });
  b += tag(540, 200, { turn: -6 });
  return b;
}

function other() {
  let b = baseline(452);
  b += dimension(172, 120, 548, 120);
  // hard case with a handle, a seam, two latches and corner guards
  b += `<path d="M300 206V176Q300 158 318 158H402Q420 158 420 176V206" ${INK}/>`;
  b += `<rect x="172" y="206" width="376" height="224" rx="28" ${INK}/>`;
  b += `<path d="M172 294H548" ${ICE}/>`;
  for (const x of [256, 464]) b += `<rect x="${x - 22}" y="276" width="44" height="38" rx="8" ${ICE} fill="${C.ground}"/><circle cx="${x}" cy="295" r="5" fill="${C.ice}"/>`;
  for (const [x, y] of [[196, 230], [524, 230], [196, 406], [524, 406]]) b += `<circle cx="${x}" cy="${y}" r="6" fill="${C.ice}"/>`;
  b += string(412, 188, 470, 150, { sag: 20 });
  b += tag(470, 154, { turn: -18 });
  return b;
}

const drawings = { camera, audio, lighting, computing, accessories, other };

// A category drawing placed with its 720 x 540 canvas scaled to `width`, top-left at (x, y).
const placed = (name, x, y, width) => `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2(width / W)})">${drawings[name]()}</g>`;

function illustrations() {
  for (const [name, draw] of Object.entries(drawings)) {
    png(`assets/illustrations/${name}.png`, svg(W, H, draw()), 540);
  }
}

// ------------------------------------------------------------ README art
const icon = {
  pin: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 19.4C7 14.6 5.2 11.8 5.2 9.1A5.8 5.8 0 0 1 16.8 9.1C16.8 11.8 15 14.6 11 19.4Z"/><circle cx="11" cy="9" r="1.8" fill="${c}"/></g>`,
  clock: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="7.6"/><path d="M11 7V11L13.8 12.8"/></g>`,
  note: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="3.4" width="12" height="15.4" rx="2"/><path d="M8 7.8H14M8 11H14M8 14.4H11.6"/></g>`,
};

// The approved camera loan as its handoff pass, drawn at phone scale (x, y is the screen's top-left).
function phone(x, y, w = 280, h = 600, animated = true) {
  const pad = 16, cw = w - pad * 2, px = x + pad;
  let b = `<rect x="${x - 11}" y="${y - 11}" width="${w + 22}" height="${h + 22}" rx="44" fill="${C.night}" stroke="${C.rule}" stroke-width="1.5"/>`;
  b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="34" fill="${C.ground}"/>`;
  b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="34" fill="url(#screen)"/>`;
  b += `<rect x="${x + w / 2 - 44}" y="${y + 10}" width="88" height="22" rx="11" fill="${C.night}"/>`;
  let cy = y + 58;
  b += text('‹  My activity', { font: F.medium, size: 11.5, x: px, y: cy, fill: C.ice });
  cy += 18;
  // the pass
  const ph = 640;
  b += `<rect x="${px}" y="${cy}" width="${cw}" height="${ph}" rx="14" fill="${C.raised}" stroke="${C.ink2}" stroke-width="1"/>`;
  b += `<circle cx="${px + 15}" cy="${cy + 21}" r="2.6" fill="${C.signal}"/>`;
  b += label('Handoff pass', { x: px + 23, y: cy + 25, size: 9, fill: C.ink2, tracking: 0.14 });
  b += label('No. 2378', { x: px + cw - 13, y: cy + 25, size: 9, anchor: 'end', tracking: 0.1 });
  let iy = cy + 40;
  b += `<rect x="${px + 13}" y="${iy}" width="46" height="46" rx="7" fill="${C.media}"/>`;
  // the category glyph, as the app shows it in small thumbnails
  b += `<g transform="translate(${px + 19} ${iy + 6}) scale(1.4)" stroke="${C.ink2}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">` +
    `<rect x="3.4" y="7.4" width="17.2" height="12" rx="2.6"/><path d="M8.4 7.4 9.9 5h4.2l1.5 2.4"/><circle cx="12" cy="13.4" r="3.4"/></g>`;
  b += text('Mirrorless camera', { font: F.display, size: 17, x: px + 70, y: iy + 21, fill: C.ink, tracking: -0.01 });
  b += text('Photography Lab', { size: 11, x: px + 70, y: iy + 38, fill: C.ice });
  iy += 62;
  // from and to, with the item still with the lender
  b += label('From', { x: px + 13, y: iy, size: 8, fill: C.muted });
  b += label('To', { x: px + cw - 13, y: iy, size: 8, fill: C.muted, anchor: 'end' });
  b += text('Photography Lab', { font: F.medium, size: 10.5, x: px + 13, y: iy + 15, fill: C.ink });
  b += text('You', { font: F.medium, size: 10.5, x: px + cw - 13, y: iy + 15, fill: C.ink, anchor: 'end' });
  const wx0 = px + 112, wx1 = px + cw - 40;
  b += `<path d="M${wx0} ${iy + 8}H${wx1}" stroke="${C.rule}"/><circle cx="${wx0}" cy="${iy + 8}" r="3" stroke="${C.ice}" fill="${C.ground}"/><circle cx="${wx1}" cy="${iy + 8}" r="3" stroke="${C.ice}" fill="${C.ground}"/>`;
  b += `<rect x="${wx0 + 7}" y="${iy + 4}" width="8" height="8" rx="2" fill="${C.signal}"/>`;
  iy += 34;
  b += `<rect x="${px + 13}" y="${iy}" width="78" height="18" rx="3" fill="${C.goSurface}"/><circle cx="${px + 22}" cy="${iy + 9}" r="2.6" fill="${C.go}"/>`;
  b += label('Approved', { x: px + 29, y: iy + 12.5, size: 8.5, fill: C.go });
  b += text('Pick it up at the time and place below.', { size: 11, x: px + 13, y: iy + 38, fill: C.ink2 });
  iy += 56;
  // perforation
  const perf = (py) => {
    let d = `<circle cx="${px}" cy="${py}" r="8" fill="${C.ground}" stroke="${C.rule}"/><circle cx="${px + cw}" cy="${py}" r="8" fill="${C.ground}" stroke="${C.rule}"/>`;
    for (let dx = px + 16; dx < px + cw - 16; dx += 9) d += `<path d="M${dx} ${py}h4" stroke="${C.rule}"/>`;
    return d;
  };
  b += perf(iy);
  iy += 24;
  b += label('Your pickup', { x: px + 13, y: iy, size: 9, fill: C.ink, tracking: 0.14 });
  const rows = [['pin', 'Where', 'Photography Lab desk', true], ['clock', 'When', 'Dec 21, 11:00 AM', true], ['note', 'Directions', 'Ask at the front counter', false]];
  rows.forEach(([name, caption, value, strong], i) => {
    const ry = iy + 14 + i * 44;
    b += `<circle cx="${px + 27}" cy="${ry + 16}" r="13" stroke="${strong ? C.ink2 : C.rule}" fill="${strong ? C.raised : 'none'}"/>`;
    b += icon[name](px + 16, ry + 5, strong ? C.ink : C.ice);
    b += label(caption, { x: px + 50, y: ry + 10, size: 8, fill: C.muted });
    b += text(value, { font: strong ? F.displayMedium : F.body, size: strong ? 13.5 : 11.5, x: px + 50, y: ry + 27, fill: strong ? C.ink : C.ink2 });
  });
  iy += 14 + rows.length * 44 + 8;
  b += perf(iy);
  iy += 24;
  b += label('Loan progress', { x: px + 13, y: iy, size: 9 });
  const steps = ['Requested', 'Approved for pickup', 'Collected', 'Return reported', 'Receipt confirmed'];
  const top = iy + 22, gap = 34, nx = px + 26;
  b += `<path d="M${nx} ${top}V${top + gap * 4}" stroke="${C.hairline}" stroke-width="1.5"/><path d="M${nx} ${top}V${top + gap}" stroke="${C.ice}" stroke-width="1.5"/>`;
  if (animated) b += `<path d="M${nx} ${top}V${top + gap}" stroke="${C.signal}" stroke-width="2.4" stroke-linecap="round" pathLength="100" class="hf-flow"/>`;
  steps.forEach((step, i) => {
    const sy = top + i * gap;
    if (i === 0) b += `<circle cx="${nx}" cy="${sy}" r="4.5" fill="${C.ice}"/>`;
    else if (i === 1) b += (animated ? `<circle cx="${nx}" cy="${sy}" r="12" stroke="${C.signal}" class="hf-halo"/>` : '') + `<circle cx="${nx}" cy="${sy}" r="8" stroke="${C.signal}" stroke-width="1.4" fill="${C.ground}"/><circle cx="${nx}" cy="${sy}" r="3.4" fill="${C.signal}"/>`;
    else b += `<circle cx="${nx}" cy="${sy}" r="4.5" stroke="${C.rule}" stroke-width="1.4" fill="${C.ground}"/>`;
    b += text(step, { font: i === 1 ? F.medium : F.body, size: 11.5, x: nx + 20, y: sy + 4, fill: i === 1 ? C.ink : i === 0 ? C.ink2 : C.muted });
    if (i === 1) b += label('Now', { x: px + cw - 38, y: sy + 3.5, size: 8.5, fill: C.signal, anchor: 'end' });
    b += label(String(i + 1).padStart(2, '0'), { x: px + cw - 13, y: sy + 3.5, size: 8.5, fill: i === 1 ? C.ink : C.muted, anchor: 'end' });
  });
  return b;
}

// The welcome map: lender and borrower with tick rings, the item out along the top arc and back along the bottom.
function map(cx, cy, s = 1, animated = true) {
  const L = [cx - 106 * s, cy], R = [cx + 106 * s, cy];
  const out = `M${r2(L[0] + 26 * s)} ${r2(cy - 12 * s)}Q${cx} ${r2(cy - 76 * s)} ${r2(R[0] - 26 * s)} ${r2(cy - 12 * s)}`;
  const back = `M${r2(R[0] - 26 * s)} ${r2(cy + 12 * s)}Q${cx} ${r2(cy + 76 * s)} ${r2(L[0] + 26 * s)} ${r2(cy + 12 * s)}`;
  let b = '';
  b += `<path d="M${r2(cx - 230 * s)} ${cy}H${r2(L[0] - 36 * s)}M${r2(R[0] + 36 * s)} ${cy}H${r2(cx + 230 * s)}" stroke="${C.hairline}"/>`;
  b += tickRing(L[0], L[1], 26 * s, 36, 5 * s, 2.5 * s, C.rule, 1.2) + tickRing(R[0], R[1], 26 * s, 36, 5 * s, 2.5 * s, C.rule, 1.2);
  b += `<path d="${out}" stroke="${C.ink2}" stroke-width="1.6"/><path d="${back}" stroke="${C.ice}" stroke-width="1.6" stroke-dasharray="3 6"/>`;
  if (animated) {
    b += `<path d="${out}" stroke="${C.signal}" stroke-width="3" stroke-linecap="round" pathLength="100" class="hf-flow"/>`;
    b += `<path d="${back}" stroke="${C.ice}" stroke-width="3" stroke-linecap="round" pathLength="100" class="hf-flow" style="animation-delay:-2.6s"/>`;
  }
  for (const [nx, ny] of [L, R]) b += `<circle cx="${nx}" cy="${ny}" r="${17 * s}" fill="${C.ground}" stroke="${C.ink}" stroke-width="1.6"/><circle cx="${nx}" cy="${ny}" r="${4 * s}" fill="${C.ink}"/>`;
  if (animated) b += `<circle cx="${R[0]}" cy="${R[1]}" r="${22 * s}" stroke="${C.signal}" class="hf-halo"/>`;
  const ix = cx, iy = cy - 44 * s;
  b += `<rect x="${r2(ix - 7 * s)}" y="${r2(iy - 7 * s)}" width="${r2(14 * s)}" height="${r2(14 * s)}" rx="${r2(3 * s)}" fill="${C.signal}"/>`;
  b += label('Lender', { x: L[0], y: cy + 50 * s, size: 12, anchor: 'middle' });
  b += label('Borrower', { x: R[0], y: cy + 50 * s, size: 12, anchor: 'middle' });
  return b;
}

const flowStyle = `
.hf-flow{stroke-dasharray:6 94;animation:hf-flow 5.2s linear infinite}@keyframes hf-flow{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.hf-halo{transform-box:fill-box;transform-origin:center;animation:hf-halo 2.8s ease-out infinite}
@keyframes hf-halo{0%{transform:scale(.8);opacity:0}15%{opacity:.6}100%{transform:scale(1.9);opacity:0}}
@media (prefers-reduced-motion: reduce){*{animation:none!important}.hf-flow{stroke-dasharray:none;opacity:.0}.hf-halo{opacity:0}}`;

const sharedDefs = (Wd, Hd) => plateDefs +
  `<radialGradient id="glow" cx="${Wd * 0.78}" cy="0" r="${Hd * 1.3}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1E5458" stop-opacity=".7"/><stop offset="1" stop-color="#1E5458" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="ember" cx="0" cy="${Hd}" r="${Hd * 0.9}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.signalDeep}" stop-opacity=".14"/><stop offset="1" stop-color="${C.signalDeep}" stop-opacity="0"/></radialGradient>` +
  `<linearGradient id="screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16444A" stop-opacity=".55"/><stop offset=".5" stop-color="${C.ground}" stop-opacity="0"/></linearGradient>` +
  `<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="${C.ice}" opacity=".13"/></pattern>`;

function headline(x, y, size) {
  return text('Handoff', { font: F.display, size, x: x - size * 0.05, y, fill: C.ink, tracking: -0.035 });
}

function steps(x, y, size = 13) {
  let b = '', cx = x;
  ['Request', 'Pickup', 'Return'].forEach((step, i) => {
    if (i) { b += `<path d="M${cx + 6} ${y - size * 0.36}h22" stroke="${C.rule}" stroke-width="1.4"/>`; cx += 40; }
    b += i === 1 ? `<circle cx="${cx}" cy="${y - size * 0.36}" r="4" fill="${C.signal}"/>` : `<circle cx="${cx}" cy="${y - size * 0.36}" r="3.5" stroke="${C.ice}" stroke-width="1.3"/>`;
    b += label(step, { x: cx + 12, y, size });
    cx += 12 + measure(step.toUpperCase(), F.mono, size, 0.12);
  });
  return b;
}

function hero() {
  const Wd = 1280, Hd = 460;
  let b = `<g clip-path="url(#frame)"><rect width="${Wd}" height="${Hd}" fill="${C.ground}"/>`;
  b += `<rect width="${Wd}" height="${Hd}" fill="url(#glow)"/><rect width="${Wd}" height="${Hd}" fill="url(#ember)"/>`;
  b += `<rect x="620" width="${Wd - 620}" height="${Hd}" fill="url(#dots)"/>`;
  // left: the story
  b += `<g transform="translate(64 56) scale(0.09375)">${mark()}</g>`;
  b += label('MTEC3200 Project 2 · Expo Go · Supabase', { x: 124, y: 85, size: 13 });
  b += headline(62, 188, 92);
  b += steps(66, 230, 13);
  b += paragraph('Ask for campus equipment before you make the trip, see exactly where to pick it up, and keep every loan visible until it is back with its lender.',
    { x: 64, y: 276, width: 520, size: 18, lineHeight: 1.5, fill: C.ink2, maxLines: 3 }).svg;
  const stats = [['07', 'campus interviews'], ['03', 'roles: borrower, lender, staff'], ['05', 'stages, request to return']];
  stats.forEach(([n, t], i) => {
    const sx = 64 + i * 180;
    b += `<path d="M${sx} 362H${sx + 160}" stroke="${C.rule}" stroke-width="1.2"/><path d="M${sx} 358v8" stroke="${C.ice}" stroke-width="1.2"/>`;
    b += text(n, { font: F.display, size: 34, x: sx, y: 404, fill: i === 2 ? C.ink : C.ink, tracking: -0.02 });
    b += paragraph(t.toUpperCase(), { font: F.mono, x: sx + 52, y: 388, width: 110, size: 10, lineHeight: 1.45, fill: C.ice, maxLines: 3 }).svg;
  });
  // right: the map and the phone with the pass
  b += `<path d="M640 34v-14h14M914 20h14v14M640 426v14h14M928 426v14h-14" stroke="${C.rule}" stroke-width="1.2"/>`;
  b += map(784, 232, 0.92);
  b += phone(952, 46, 270, 600);
  b += `</g><rect x=".5" y=".5" width="${Wd - 1}" height="${Hd - 1}" rx="24" stroke="${C.hairline}"/>`;
  write('assets/hero.svg', svg(Wd, Hd, b, {
    title: 'Handoff: campus equipment checkout',
    desc: 'Handoff, an Expo app for MTEC3200 Project 2: ask for campus equipment before you make the trip, see where to pick it up, and keep every loan visible until it is back. Seven campus interviews, three roles, five stages from request to return. A map shows the item travelling from lender to borrower and back, beside a phone with the handoff pass for an approved camera loan: where, when, directions and the loan progress line.',
    defs: `<clipPath id="frame"><rect width="${Wd}" height="${Hd}" rx="24"/></clipPath>` + sharedDefs(Wd, Hd),
    style: flowStyle,
  }));
}

// GitHub's social preview: 1280 x 640, shown when the repository link is shared. Static, so no animation.
function social() {
  const Wd = 1280, Hd = 640;
  let b = `<rect width="${Wd}" height="${Hd}" fill="${C.ground}"/><rect width="${Wd}" height="${Hd}" fill="url(#glow)"/><rect width="${Wd}" height="${Hd}" fill="url(#ember)"/>`;
  b += `<rect x="640" width="${Wd - 640}" height="${Hd}" fill="url(#dots)"/>`;
  b += `<g transform="translate(80 84) scale(0.15625)">${mark()}</g>`;
  b += label('Campus equipment checkout', { x: 176, y: 135, size: 18 });
  b += headline(76, 316, 132);
  b += steps(82, 372, 18);
  b += paragraph('Request campus equipment, coordinate pickup and keep loan status clear.', { x: 82, y: 438, width: 560, size: 28, lineHeight: 1.4, fill: C.ink2, maxLines: 3 }).svg;
  b += label('MTEC3200 Project 2 · Expo · Supabase', { x: 82, y: 566, size: 16 });
  b += map(806, 330, 0.95, false);
  b += phone(960, 70, 270, 640, false);
  png('assets/social-preview.png', svg(Wd, Hd, b, { defs: sharedDefs(Wd, Hd) }), 1280);
}

logo();
appIcons();
illustrations();
hero();
social();
