// Draws the Handoff artwork into ../assets.
// Run from design/: npm install && npm run build
//
// - assets/illustrations/*.png: one drawing per equipment category, shown on listings that have no photo yet.
//   The categories match src/listing-data.ts.
// - assets/app-icon/*.png: the app icon, the Android adaptive icon and the web favicon.
// - assets/app-icon/mark.png: the mark on its plate, shown on the welcome screen.
// - assets/icons/clock.png and return.png: line icons in the style of the other app icons.
// - assets/logo.svg: the Handoff mark.
// - assets/hero.svg and assets/social-preview.png: the README banner and GitHub's link preview.
import { C, F, r2, svg, tag, string, shadow, write, png, text, paragraph, label } from './lib.mjs';

const W = 720, H = 540;

// --------------------------------------------------------------- the mark
// A checkout tag with two arrows passing an item from one hand to the next.
function mark(size, { plate = true } = {}) {
  const s = size / 512;
  let out = '';
  if (plate) {
    out += `<rect width="512" height="512" rx="116" fill="url(#plate)"/>`;
    out += `<rect x="6" y="6" width="500" height="500" rx="110" stroke="${C.line}" stroke-width="4" opacity=".7"/>`;
  }
  // the tag, turned slightly, as if it has just been handed over
  out += `<g transform="translate(256 268) rotate(-14)">`;
  out += `<path d="M-118 -96 L-62 -160 H62 L118 -96 V150 Q118 176 92 176 H-92 Q-118 176 -118 150 Z" fill="${C.accent}"/>`;
  out += `<path d="M84 -136 L118 -96 V150 Q118 176 92 176 H84 Z" fill="${C.accentShade}"/>`;
  out += `<circle cx="0" cy="-108" r="22" fill="${plate ? C.surface : C.background}"/>`;
  // two arrows: one going out, one coming back
  out += `<path d="M-62 -6 H44" stroke="${C.onAccent}" stroke-width="30" stroke-linecap="round"/>`;
  out += `<path d="M20 -40 L60 -6 L20 28" stroke="${C.onAccent}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`;
  out += `<path d="M62 84 H-44" stroke="${C.amberShade}" stroke-width="30" stroke-linecap="round"/>`;
  out += `<path d="M-20 50 L-60 84 L-20 118" stroke="${C.amberShade}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`;
  out += `</g>`;
  // the string through the hole
  out += `<path d="M232 162 C200 110 214 64 262 52" stroke="${C.mint}" stroke-width="16" stroke-linecap="round"/>`;
  return `<g transform="scale(${r2(s)})">${out}</g>`;
}

const plateDefs = `<linearGradient id="plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.raised}"/><stop offset="1" stop-color="${C.surface}"/></linearGradient>`;

function logo() {
  write('assets/logo.svg', svg(512, 512, mark(512), {
    title: 'Handoff',
    desc: 'The Handoff mark: a cream checkout tag on an evergreen plate, with one arrow passing an item out and one bringing it back.',
    defs: plateDefs,
  }));
}

function appIcons() {
  // iOS and the default icon: full-bleed plate, no rounded corners (the system rounds them).
  const full = svg(1024, 1024, `<rect width="1024" height="1024" fill="url(#plate)"/>` +
    `<g transform="translate(112 112) scale(1.5625)">${mark(512, { plate: false })}</g>`, { defs: plateDefs });
  png('assets/app-icon/icon.png', full, 1024);
  // Android adaptive icon: the mark alone, inside the 66% safe zone; the background colour comes from app.json.
  const fg = svg(1024, 1024, `<g transform="translate(232 232) scale(1.09375)">${mark(512, { plate: false })}</g>`);
  png('assets/app-icon/adaptive-icon.png', fg, 1024);
  png('assets/app-icon/favicon.png', svg(512, 512, mark(512), { defs: plateDefs }), 64);
}

// -------------------------------------------------------- category drawings

function camera() {
  let b = shadow(360, 452, 230, 26);
  // strap
  b += `<path d="M196 226 C150 300 170 420 250 440" stroke="${C.onAccent}" stroke-width="12" stroke-linecap="round" opacity=".55"/>`;
  // viewfinder hump and shutter
  b += `<path d="M296 186 L318 148 H418 L440 186 Z" fill="${C.accentShade}"/>`;
  b += `<rect x="212" y="176" width="54" height="22" rx="8" fill="${C.mint}"/>`;
  b += `<rect x="452" y="178" width="34" height="18" rx="7" fill="${C.accentShade}"/>`;
  // body
  b += `<rect x="176" y="186" width="368" height="206" rx="30" fill="${C.accent}"/>`;
  b += `<path d="M176 216 Q176 186 206 186 H246 V392 H206 Q176 392 176 362 Z" fill="${C.accentShade}"/>`;
  b += `<rect x="176" y="312" width="368" height="10" fill="${C.accentShade}" opacity=".5"/>`;
  // lens
  b += `<circle cx="388" cy="292" r="104" fill="${C.onAccent}"/>`;
  b += `<circle cx="388" cy="292" r="84" fill="${C.raised}" stroke="${C.mint}" stroke-width="7"/>`;
  b += `<circle cx="388" cy="292" r="56" fill="${C.deep}"/>`;
  b += `<circle cx="388" cy="292" r="26" fill="${C.media}"/>`;
  b += `<path d="M352 258 A50 50 0 0 1 404 244" stroke="${C.text}" stroke-width="9" stroke-linecap="round" opacity=".8"/>`;
  // strap lug and tag
  b += `<rect x="168" y="214" width="18" height="26" rx="6" fill="${C.onAccent}"/>`;
  b += string(176, 236, 134, 296, { sag: 10 });
  b += tag(134, 300, { turn: 8 });
  return b;
}

function audio() {
  let b = shadow(360, 470, 150, 22);
  // microphone head: two crossed capsules behind a guard
  b += `<path d="M262 200 L290 96 H430 L458 200 Z" fill="${C.accentShade}"/>`;
  b += `<circle cx="326" cy="144" r="40" fill="${C.raised}" stroke="${C.mint}" stroke-width="7"/>`;
  b += `<circle cx="394" cy="144" r="40" fill="${C.raised}" stroke="${C.mint}" stroke-width="7"/>`;
  for (const x of [306, 326, 346, 374, 394, 414]) b += `<path d="M${x} 118V170" stroke="${C.mint}" stroke-width="4" opacity=".55"/>`;
  b += `<path d="M262 200 L290 96 H430 L458 200" stroke="${C.accent}" stroke-width="10" stroke-linejoin="round"/>`;
  // body
  b += `<rect x="282" y="196" width="156" height="262" rx="34" fill="${C.accent}"/>`;
  b += `<path d="M402 196 H404 Q438 196 438 230 V424 Q438 458 404 458 H402 Z" fill="${C.accentShade}"/>`;
  // screen with a waveform
  b += `<rect x="304" y="226" width="112" height="76" rx="12" fill="${C.deep}"/>`;
  b += `<path d="M314 264 L328 264 L334 246 L342 286 L350 236 L358 292 L366 252 L374 272 L380 264 L406 264" stroke="${C.mint}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  // buttons
  b += `<circle cx="360" cy="356" r="26" fill="${C.onAccent}"/><circle cx="360" cy="356" r="11" fill="#E2665F"/>`;
  b += `<rect x="314" y="398" width="34" height="14" rx="7" fill="${C.accentShade}"/><rect x="372" y="398" width="34" height="14" rx="7" fill="${C.accentShade}"/>`;
  // wrist strap and tag
  b += `<path d="M300 452 C280 486 248 488 236 470" stroke="${C.onAccent}" stroke-width="10" stroke-linecap="round" opacity=".6"/>`;
  b += string(438, 400, 500, 392, { sag: 22 });
  b += tag(500, 396, { turn: -16 });
  return b;
}

function lighting() {
  let b = shadow(360, 476, 190, 20);
  // stand
  b += `<path d="M360 330 V438" stroke="${C.mint}" stroke-width="14" stroke-linecap="round"/>`;
  b += `<path d="M360 432 L270 470 M360 432 L450 470 M360 432 V474" stroke="${C.mint}" stroke-width="12" stroke-linecap="round"/>`;
  // yoke
  b += `<path d="M222 246 V316 Q222 336 242 336 H478 Q498 336 498 316 V246" stroke="${C.accentShade}" stroke-width="14" stroke-linecap="round"/>`;
  // panel
  b += `<rect x="184" y="128" width="352" height="210" rx="22" fill="${C.accent}"/>`;
  b += `<rect x="206" y="150" width="308" height="166" rx="12" fill="${C.deep}"/>`;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 9; col++) {
      const lit = (row + col) % 3 !== 0;
      b += `<circle cx="${230 + col * 32.5}" cy="${172 + row * 30.5}" r="9" fill="${lit ? C.text : C.accentShade}" opacity="${lit ? 0.95 : 0.6}"/>`;
    }
  }
  b += `<rect x="440" y="324" width="58" height="10" rx="5" fill="${C.accentShade}"/>`;
  // tag on the yoke knob
  b += `<circle cx="498" cy="316" r="13" fill="${C.onAccent}"/>`;
  b += string(498, 316, 572, 330, { sag: 18 });
  b += tag(572, 334, { turn: -10 });
  return b;
}

function computing() {
  let b = shadow(360, 442, 250, 22);
  // lid
  b += `<rect x="196" y="120" width="328" height="226" rx="20" fill="${C.accent}"/>`;
  b += `<rect x="216" y="140" width="288" height="190" rx="10" fill="${C.deep}"/>`;
  // a catalog on the screen: two cards and a bar
  b += `<rect x="232" y="156" width="256" height="20" rx="10" fill="${C.raised}"/>`;
  b += `<rect x="232" y="190" width="120" height="120" rx="10" fill="${C.media}"/><rect x="368" y="190" width="120" height="120" rx="10" fill="${C.mediaAlt}"/>`;
  b += `<rect x="246" y="276" width="62" height="12" rx="6" fill="${C.mint}"/><rect x="382" y="276" width="44" height="12" rx="6" fill="${C.accentShade}"/>`;
  b += `<circle cx="292" cy="232" r="20" stroke="${C.mint}" stroke-width="6"/><path d="M406 216 L430 232 L406 248 Z" fill="${C.accent}"/>`;
  // base
  b += `<path d="M150 352 H570 L548 400 Q544 410 532 410 H188 Q176 410 172 400 Z" fill="${C.accentShade}"/>`;
  b += `<rect x="150" y="342" width="420" height="20" rx="8" fill="${C.accent}"/>`;
  b += `<rect x="318" y="370" width="84" height="22" rx="6" fill="${C.accent}" opacity=".7"/>`;
  // tag tied to the hinge
  b += string(170, 352, 128, 360, { sag: 18 });
  b += tag(128, 364, { turn: 12 });
  return b;
}

function accessories() {
  let b = shadow(360, 478, 200, 18);
  // legs
  const head = [360, 168];
  const feet = [[214, 470], [360, 478], [506, 470]];
  for (const [fx, fy] of feet) {
    b += `<path d="M${head[0]} ${head[1] + 30} L${fx} ${fy}" stroke="${C.accent}" stroke-width="18" stroke-linecap="round"/>`;
    const jx = head[0] + (fx - head[0]) * 0.55, jy = head[1] + 30 + (fy - head[1] - 30) * 0.55;
    b += `<circle cx="${r2(jx)}" cy="${r2(jy)}" r="13" fill="${C.mint}"/>`;
  }
  // centre column and head
  b += `<rect x="348" y="150" width="24" height="150" rx="8" fill="${C.accentShade}"/>`;
  b += `<rect x="296" y="120" width="128" height="40" rx="12" fill="${C.accent}"/>`;
  b += `<rect x="318" y="96" width="84" height="26" rx="8" fill="${C.onAccent}"/>`;
  b += `<path d="M424 140 H500" stroke="${C.mint}" stroke-width="12" stroke-linecap="round"/>`;
  // tag on the pan handle
  b += string(496, 140, 536, 196, { sag: 6 });
  b += tag(536, 200, { turn: -6 });
  return b;
}

function other() {
  let b = shadow(360, 452, 220, 22);
  // handle
  b += `<path d="M300 214 V176 Q300 156 320 156 H400 Q420 156 420 176 V214" stroke="${C.mint}" stroke-width="18" stroke-linecap="round"/>`;
  // case
  b += `<rect x="172" y="206" width="376" height="226" rx="28" fill="${C.accent}"/>`;
  b += `<path d="M512 206 Q548 206 548 242 V396 Q548 432 512 432 Z" fill="${C.accentShade}"/>`;
  b += `<rect x="172" y="286" width="376" height="16" fill="${C.accentShade}"/>`;
  for (const x of [196, 524]) b += `<rect x="${x - 6}" y="214" width="12" height="210" rx="6" fill="${C.accentShade}" opacity=".7"/>`;
  // latches
  for (const x of [256, 464]) b += `<rect x="${x - 24}" y="272" width="48" height="44" rx="8" fill="${C.onAccent}"/><rect x="${x - 10}" y="286" width="20" height="16" rx="4" fill="${C.mint}"/>`;
  // tag on the handle
  b += string(410, 190, 470, 152, { sag: 20 });
  b += tag(470, 156, { turn: -18 });
  return b;
}

// ------------------------------------------------------------------- icons
// Two extra line icons for the pickup details, drawn to match assets/icons (64 px, white, round strokes).
function icons() {
  const line = (d) => svg(64, 64, `<g stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">${d}</g>`);
  png('assets/icons/clock.png', line('<circle cx="32" cy="32" r="23"/><path d="M32 18V32L41 38"/>'), 64);
  png('assets/icons/return.png', line('<path d="M24 14L12 26L24 38"/><path d="M12 26H38Q52 26 52 40Q52 52 38 52H26"/>'), 64);
}

// The mark on its plate, for the welcome screen.
function brandMark() {
  png('assets/app-icon/mark.png', svg(512, 512, mark(512), { defs: plateDefs }), 192);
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
// Small line icons drawn at 22 px for the phone in the hero, in the style of assets/icons.
const icon = {
  pin: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20C6 14 4 11 4 8.5A7 7 0 0 1 18 8.5C18 11 16 14 11 20Z"/><circle cx="11" cy="8.5" r="2.5"/></g>`,
  clock: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="M11 6.5V11L14 13"/></g>`,
  note: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="2" stroke-linecap="round"><rect x="4" y="3" width="14" height="16" rx="1.5"/><path d="M8 8H14M8 11.5H14M8 15H12"/></g>`,
  back: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4L4 8L8 12"/><path d="M4 8H13Q18 8 18 13Q18 18 13 18H9"/></g>`,
};

// The loan screen as the borrower sees it after approval, drawn at phone scale (x, y is the screen's top-left).
function phone(x, y, w = 300, h = 560) {
  const pad = 18, cw = w - pad * 2;
  let b = `<rect x="${x - 12}" y="${y - 12}" width="${w + 24}" height="${h + 24}" rx="46" fill="#04090D" stroke="${C.line}" stroke-width="2"/>`;
  b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="${C.background}"/>`;
  b += `<rect x="${x + w / 2 - 46}" y="${y + 10}" width="92" height="24" rx="12" fill="#04090D"/>`;
  let cy = y + 58;
  b += text('Back to my activity', { font: F.medium, size: 12, x: x + pad, y: cy, fill: C.mint });
  cy += 22;
  // item header
  b += `<rect x="${x + pad}" y="${cy}" width="52" height="52" rx="10" fill="${C.media}"/>`;
  b += placed('camera', x + pad + 2, cy + 6, 48);
  b += text('Mirrorless camera', { font: F.heavy, size: 19, x: x + pad + 64, y: cy + 24, fill: C.text, tracking: -0.02 });
  b += text('Photography Lab', { size: 12.5, x: x + pad + 64, y: cy + 44, fill: C.muted });
  cy += 70;
  // status card
  b += `<rect x="${x + pad}" y="${cy}" width="${cw}" height="74" rx="14" fill="${C.surface}" stroke="${C.line}"/>`;
  b += `<rect x="${x + pad + 12}" y="${cy + 12}" width="84" height="22" rx="5" fill="#1F4548"/><circle cx="${x + pad + 23}" cy="${cy + 23}" r="3" fill="${C.mint}"/>`;
  b += text('Approved', { font: F.medium, size: 11.5, x: x + pad + 31, y: cy + 27.5, fill: C.mint });
  b += text('Pick it up at the time and place below.', { size: 12, x: x + pad + 12, y: cy + 57, fill: C.muted });
  cy += 88;
  // pickup panel
  const rows = [['pin', 'Where', 'Photography Lab desk'], ['clock', 'When', 'Mon, Dec 21 · 11:00 AM'],
    ['note', 'Directions', 'Ask at the front counter'], ['back', 'Proposed return', 'Wed, Dec 23 · 3:00 PM']];
  const ph = 42 + rows.length * 50;
  b += `<rect x="${x + pad}" y="${cy}" width="${cw}" height="${ph}" rx="14" fill="${C.raised}" stroke="${C.accent}"/>`;
  b += label('Your pickup', { x: x + pad + 13, y: cy + 26, size: 10.5 });
  rows.forEach(([name, caption, value], i) => {
    const ry = cy + 40 + i * 50;
    b += `<rect x="${x + pad + 12}" y="${ry + 2}" width="28" height="28" rx="8" fill="${C.surface}"/>`;
    b += icon[name](x + pad + 15, ry + 5, i < 2 ? C.accent : C.mint);
    b += text(caption, { size: 10.5, x: x + pad + 50, y: ry + 12, fill: C.muted });
    b += text(value, { font: i < 2 ? F.heavy : F.medium, size: i < 2 ? 13.5 : 12.5, x: x + pad + 50, y: ry + 30, fill: C.text });
  });
  cy += ph + 14;
  // the start of the progress card, running off the bottom of the frame
  b += `<rect x="${x + pad}" y="${cy}" width="${cw}" height="200" rx="14" fill="${C.surface}" stroke="${C.line}"/>`;
  b += text('Loan progress', { font: F.medium, size: 13, x: x + pad + 13, y: cy + 26, fill: C.text });
  ['Requested', 'Approved for pickup', 'Collected'].forEach((step, i) => {
    const sy = cy + 50 + i * 26;
    b += `<circle cx="${x + pad + 18}" cy="${sy - 4}" r="5" fill="${i === 0 ? C.mint : i === 1 ? C.accent : 'none'}" stroke="${i > 1 ? C.muted : 'none'}"/>`;
    b += text(step, { font: i === 1 ? F.medium : F.body, size: 12, x: x + pad + 32, y: sy, fill: i === 1 ? C.text : C.muted });
  });
  return b;
}

function hero() {
  const Wd = 1280, Hd = 460;
  let b = `<g clip-path="url(#frame)"><rect width="${Wd}" height="${Hd}" fill="${C.background}"/>`;
  // a soft desk light behind the phone
  b += `<circle cx="1000" cy="250" r="300" fill="url(#glow)"/>`;
  // left: the story
  b += `<g transform="translate(64 58) scale(0.109375)">${mark(512)}</g>`;
  b += label('MTEC3200 Project 2 · Expo Go · Supabase', { x: 134, y: 96, fill: C.mint });
  b += text('Handoff', { font: F.heavy, size: 76, x: 60, y: 192, fill: C.text, tracking: -0.03 });
  b += paragraph('Ask for campus equipment before you make the trip, see exactly where to pick it up, and keep every loan visible until it is back with its lender.',
    { x: 64, y: 240, width: 560, size: 20, lineHeight: 1.5, fill: C.muted, maxLines: 3 }).svg;
  const stats = [['7', 'campus interviews'], ['3', 'roles: borrower, lender, staff'], ['5', 'steps from request to return']];
  stats.forEach(([n, t], i) => {
    const sx = 64 + i * 190;
    b += `<path d="M${sx} 352H${sx + 160}" stroke="${C.line}" stroke-width="2"/>`;
    b += text(n, { font: F.heavy, size: 38, x: sx, y: 400, fill: C.accent });
    b += paragraph(t, { x: sx + 36, y: 384, width: 130, size: 13, lineHeight: 1.35, fill: C.muted, maxLines: 2 }).svg;
  });
  // right: two pieces of gear waiting on the desk, and the phone with the pickup
  b += placed('camera', 650, 92, 230);
  b += placed('audio', 700, 250, 170);
  b += phone(900, 52, 280, 600);
  b += `</g><rect x=".5" y=".5" width="${Wd - 1}" height="${Hd - 1}" rx="24" stroke="${C.line}"/>`;
  write('assets/hero.svg', svg(Wd, Hd, b, {
    title: 'Handoff: campus equipment checkout',
    desc: 'Handoff, an Expo app for MTEC3200 Project 2: ask for campus equipment before you make the trip, see where to pick it up, and keep every loan visible until it is back. Seven campus interviews, three roles, five steps from request to return. A phone shows the approved camera loan with its pickup place, time, directions and proposed return.',
    defs: `<clipPath id="frame"><rect width="${Wd}" height="${Hd}" rx="24"/></clipPath>` + plateDefs +
      `<radialGradient id="glow"><stop offset="0" stop-color="${C.raised}" stop-opacity=".9"/><stop offset="1" stop-color="${C.background}" stop-opacity="0"/></radialGradient>`,
  }));
}

// GitHub's social preview: 1280 x 640, shown when the repository link is shared.
function social() {
  const Wd = 1280, Hd = 640;
  let b = `<rect width="${Wd}" height="${Hd}" fill="${C.background}"/><circle cx="1010" cy="330" r="360" fill="url(#glow)"/>`;
  b += `<g transform="translate(80 92) scale(0.1875)">${mark(512)}</g>`;
  b += text('Handoff', { font: F.heavy, size: 104, x: 76, y: 320, fill: C.text, tracking: -0.03 });
  b += paragraph('Request campus equipment, coordinate pickup and keep loan status clear.', { x: 82, y: 388, width: 600, size: 30, lineHeight: 1.4, fill: C.muted, maxLines: 3 }).svg;
  b += label('MTEC3200 Project 2 · Expo · Supabase', { x: 82, y: 540, size: 18, fill: C.mint });
  b += placed('audio', 730, 330, 220);
  b += placed('lighting', 760, 60, 220);
  b += phone(930, 70, 280, 640);
  png('assets/social-preview.png', svg(Wd, Hd, b, { defs: plateDefs +
    `<radialGradient id="glow"><stop offset="0" stop-color="${C.raised}" stop-opacity=".9"/><stop offset="1" stop-color="${C.background}" stop-opacity="0"/></radialGradient>` }), 1280);
}

logo();
appIcons();
brandMark();
icons();
illustrations();
hero();
social();
