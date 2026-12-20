// Draws the Handoff artwork into ../assets.
// Run from design/: npm install && npm run build
//
// - assets/illustrations/*.png: one drawing per equipment category, shown on listings that have no photo yet.
//   The categories match src/listing-data.ts.
// - assets/app-icon/*.png: the app icon, the Android adaptive icon and the web favicon.
// - assets/app-icon/mark.png: the mark on its plate, shown on the welcome screen.
// - assets/icons/clock.png and return.png: line icons in the style of the other app icons.
// - assets/logo.svg: the Handoff mark.
import { C, r2, svg, tag, string, shadow, write, png } from './lib.mjs';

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
const frame = (body) => svg(W, H, body);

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
  return frame(b);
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
  return frame(b);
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
  return frame(b);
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
  return frame(b);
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
  return frame(b);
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
  return frame(b);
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

function illustrations() {
  const drawings = { camera, audio, lighting, computing, accessories, other };
  for (const [name, draw] of Object.entries(drawings)) {
    png(`assets/illustrations/${name}.png`, draw(), 540);
  }
}

logo();
appIcons();
brandMark();
icons();
illustrations();
