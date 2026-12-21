// Draws the Handoff artwork into ../assets.
// Run from design/: npm install && npm run build
//
// - assets/illustrations/*.png: one drawing per equipment category, shown on listings that have no photo yet.
//   The categories match src/listing-data.ts. The app puts each drawing on its category's tile colour.
// - assets/app-icon/*.png: the app icon, the Android adaptive icon and the web favicon.
// - assets/logo.svg: the Handoff mark.
// - assets/hero.svg and assets/social-preview.png: the README banner and GitHub's link preview.
//
// The style matches the app: flat, rounded shapes in a warm palette, each object cut out like a sticker with a
// white edge, so the same drawing sits on the light and the dark category tiles. The mark's geometry is the same
// as BrandMark in src/brand.tsx.
import { C, F, r2, svg, write, png, text, paragraph, measure } from './lib.mjs';

// --------------------------------------------------------------- the mark
// A parcel handed from one person to another; each arm has its own sleeve colour.
const M = {
  giverSleeve: 'M-20 520 L196 330',
  giverHand: 'M120 398 L214 318',
  takerSleeve: 'M560 214 L382 256',
  takerHand: 'M440 242 L356 262',
  giverThumb: 'M236 330 L262 300',
  takerThumb: 'M336 236 L322 206',
  parcel: { x: 166, y: 156, width: 184, height: 156, rx: 30, band: 48, lid: 206, turn: -8 },
  colors: { hand: '#FFFFFF', giver: '#BDEBD6', taker: '#E6E1FF' },
};

// `reach` runs the sleeves further out, for the Android icon, whose round mask would otherwise cut them short.
function handover({ reach = false } = {}) {
  const arm = (d, w, c) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const p = M.parcel;
  let b = arm(reach ? 'M-260 750 L196 330' : M.giverSleeve, 104, M.colors.giver) + arm(M.giverHand, 92, M.colors.hand);
  b += arm(reach ? 'M820 150 L382 256' : M.takerSleeve, 104, M.colors.taker) + arm(M.takerHand, 92, M.colors.hand);
  b += `<g transform="rotate(${p.turn} 256 236)"><rect x="${p.x}" y="${p.y}" width="${p.width}" height="${p.height}" rx="${p.rx}" fill="${C.sun}"/>`;
  b += `<rect x="${p.x + (p.width - p.band) / 2}" y="${p.y}" width="${p.band}" height="${p.height}" fill="${C.band}"/>`;
  b += `<path d="M${p.x} ${p.lid}H${p.x + p.width}" stroke="${C.band}" stroke-width="14"/></g>`;
  b += arm(M.giverThumb, 40, M.colors.hand) + arm(M.takerThumb, 40, M.colors.hand);
  return b;
}

const tileClip = (id, size = 512, rx = 120) => `<clipPath id="${id}"><rect width="${size}" height="${size}" rx="${rx}"/></clipPath>`;

// At small sizes (the favicon, the app's header) the mark zooms in on the parcel and hands so it still reads.
const SMALL_ZOOM = 'scale(1.3763) translate(-70 -60)';

function mark(id = 'tile', { rounded = true, small = false } = {}) {
  const clip = rounded ? ` clip-path="url(#${id})"` : '';
  const drawing = small ? `<g transform="${SMALL_ZOOM}">${handover()}</g>` : handover();
  return `<g${clip}><rect width="512" height="512" fill="${C.brand}"/>${drawing}</g>`;
}

function logo() {
  write('assets/logo.svg', svg(512, 512, mark(), {
    title: 'Handoff',
    desc: 'The Handoff mark: on a persimmon tile, one hand passes a yellow parcel to another hand reaching in from the other side.',
    defs: tileClip('tile'),
  }));
}

function appIcons() {
  // iOS and the default icon: full bleed, no rounded corners (the system rounds them).
  png('assets/app-icon/icon.png', svg(1024, 1024, `<g transform="scale(2)">${mark('tile', { rounded: false })}</g>`), 1024);
  // Android adaptive icon: the handover alone, inside the safe zone; the persimmon background comes from app.json.
  png('assets/app-icon/adaptive-icon.png', svg(1024, 1024, `<g transform="translate(192 192) scale(1.25)">${handover({ reach: true })}</g>`), 1024);
  png('assets/app-icon/favicon.png', svg(512, 512, mark('tile', { small: true }), { defs: tileClip('tile') }), 64);
}

// -------------------------------------------------------- category drawings
// Each drawing is a set of flat shapes. `sticker` draws them twice: first all in white with a thick white stroke,
// which makes the cut-out edge, then in colour on top.
const W = 720, H = 540;

function sticker(shapes) {
  const edge = shapes.map(([tag, attrs, paint]) => {
    // a stroked line gets an edge as much wider than itself as a filled shape gets around it
    const width = /stroke-width="([\d.]+)"/.exec(paint);
    const filled = !paint.includes('fill="none"');
    return `<${tag} ${attrs} fill="${filled ? '#FFFFFF' : 'none'}" stroke="#FFFFFF" stroke-width="${30 + (width ? Number(width[1]) : 0)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }).join('');
  const body = shapes.map(([tag, attrs, paint]) => `<${tag} ${attrs} ${paint}/>`).join('');
  return `<ellipse cx="360" cy="478" rx="220" ry="22" fill="#2A201B" opacity=".08"/>${edge}${body}`;
}
const fill = (c) => `fill="${c}"`;
const line = (c, w = 10) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const spark = (x, y, s = 1, c = C.sun) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -26C3 -8 8 -3 26 0 8 3 3 8 0 26-3 8-8 3-26 0-8-3-3-8 0-26Z" fill="${c}"/>`;

function camera() {
  return sticker([
    ['rect', 'x="152" y="176" width="416" height="262" rx="52"', fill(C.charcoal)],
    ['path', 'd="M262 176 290 124H430L458 176Z"', fill(C.slate)],
    ['rect', 'x="182" y="150" width="62" height="34" rx="12"', fill(C.coral)],
    ['rect', 'x="152" y="246" width="416" height="34"', fill(C.slate)],
    ['circle', 'cx="372" cy="300" r="118"', fill(C.sun)],
    ['circle', 'cx="372" cy="300" r="86"', fill(C.charcoal)],
    ['circle', 'cx="372" cy="300" r="56"', fill('#24263A')],
    ['circle', 'cx="350" cy="276" r="20"', fill(C.sky)],
    ['circle', 'cx="514" cy="216" r="16"', fill(C.coral)],
  ]) + spark(606, 132, 1.1) + spark(118, 404, 0.7, C.coral);
}

function audio() {
  return sticker([
    ['path', 'd="M270 196 288 96H432L450 196Z"', fill(C.charcoal)],
    ['rect', 'x="246" y="190" width="228" height="268" rx="48"', fill(C.lilac)],
    ['rect', 'x="282" y="224" width="156" height="94" rx="20"', fill('#E9FFF5')],
    ['path', 'd="M300 272h22l12-26 18 52 16-40 14 26h20"', line(C.goInk, 8)],
    ['circle', 'cx="360" cy="382" r="36"', fill(C.sun)],
    ['circle', 'cx="360" cy="382" r="13"', fill(C.charcoal)],
    ['rect', 'x="296" y="430" width="128" height="14" rx="7"', fill('#6E5FD6')],
  ]) + `<path d="M312 116v58M336 116v58M360 116v58M384 116v58M408 116v58" stroke="#5A5D7A" stroke-width="8" stroke-linecap="round"/>`
    + spark(540, 150, 1) + spark(178, 386, 0.7, C.coral);
}

function lighting() {
  let leds = '';
  for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) {
    leds += `<circle cx="${r2(250 + col * 36.7)}" cy="${r2(160 + row * 38)}" r="12" fill="${(row + col) % 4 === 0 ? '#FFE9A8' : C.sun}"/>`;
  }
  return sticker([
    ['path', 'd="M360 330V448M360 440 272 470M360 440 448 470"', line(C.charcoal, 22)],
    ['rect', 'x="196" y="110" width="328" height="226" rx="38"', fill(C.charcoal)],
    ['rect', 'x="220" y="134" width="280" height="178" rx="22"', fill('#FFF6D6')],
  ]) + leds + `<path d="M150 150 112 126M146 224H102M150 298 112 322M570 150 608 126M574 224H618M570 298 608 322" stroke="${C.sun}" stroke-width="12" stroke-linecap="round"/>`;
}

function computing() {
  return sticker([
    ['rect', 'x="196" y="110" width="328" height="232" rx="30"', fill(C.slate)],
    ['rect', 'x="218" y="132" width="284" height="188" rx="16"', fill('#2B2E45')],
    ['rect', 'x="244" y="160" width="120" height="22" rx="11"', fill(C.coral)],
    ['rect', 'x="244" y="200" width="200" height="16" rx="8"', fill(C.sky)],
    ['rect', 'x="244" y="232" width="150" height="16" rx="8"', fill(C.mint)],
    ['rect', 'x="244" y="264" width="90" height="34" rx="17"', fill(C.sun)],
    ['path', 'd="M146 352H574L556 410Q552 422 538 422H182Q168 422 164 410Z"', fill('#C9D1E6')],
    ['rect', 'x="318" y="364" width="84" height="12" rx="6"', fill('#A9B3CC')],
  ]) + spark(588, 120, 0.9) + spark(132, 260, 0.6, C.mint);
}

function accessories() {
  return sticker([
    ['path', 'd="M360 196 240 462M360 196 360 466M360 196 480 462"', line(C.charcoal, 24)],
    ['rect', 'x="292" y="126" width="136" height="54" rx="20"', fill(C.coral)],
    ['rect', 'x="324" y="94" width="72" height="34" rx="12"', fill(C.charcoal)],
    ['path', 'd="M428 152H512"', line(C.charcoal, 18)],
    ['circle', 'cx="294" cy="342" r="18"', fill(C.sun)],
    ['circle', 'cx="360" cy="342" r="18"', fill(C.sun)],
    ['circle', 'cx="426" cy="342" r="18"', fill(C.sun)],
  ]) + spark(574, 250, 0.9) + spark(170, 168, 0.7, C.coral);
}

function other() {
  return sticker([
    ['path', 'd="M296 212V172Q296 150 318 150H402Q424 150 424 172V212"', line(C.charcoal, 22)],
    ['rect', 'x="152" y="204" width="416" height="246" rx="44"', fill(C.mint)],
    ['rect', 'x="152" y="300" width="416" height="26"', fill('#47A982')],
    ['rect', 'x="226" y="284" width="56" height="58" rx="14"', fill(C.sun)],
    ['rect', 'x="438" y="284" width="56" height="58" rx="14"', fill(C.sun)],
    ['rect', 'x="318" y="362" width="84" height="52" rx="12"', fill('#FFFFFF')],
    ['path', 'd="M334 380h52M334 396h34"', line(C.coral, 7)],
  ]) + spark(596, 168, 1) + spark(128, 300, 0.6, C.lilac);
}

const drawings = { camera, audio, lighting, computing, accessories, other };
const tiles = { camera: C.tileCamera, audio: C.tileAudio, lighting: C.tileLighting, computing: C.tileComputing, accessories: C.tileAccessories, other: C.tileOther };

function illustrations() {
  for (const [name, draw] of Object.entries(drawings)) {
    png(`assets/illustrations/${name}.png`, svg(W, H, draw()), 540);
  }
}

// A category drawing on its tile, scaled to `width`, top-left at (x, y).
const tile = (name, x, y, width, rx = 20) => {
  const h = width * 0.75;
  return `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(width)}" height="${r2(h)}" rx="${rx}" fill="${tiles[name]}"/>` +
    `<g transform="translate(${r2(x + width * 0.08)} ${r2(y + h * 0.08)}) scale(${r2((width * 0.84) / W)})">${drawings[name]()}</g>`;
};

// ------------------------------------------------------------ README art
const icon = {
  pin: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M12 21c-4.6-5-6.8-8.3-6.8-11.3a6.8 6.8 0 0 1 13.6 0c0 3-2.2 6.3-6.8 11.3Z"/><circle cx="12" cy="9.7" r="2.3" fill="${c}" stroke="none"/></g>`,
  clock: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="2" stroke-linecap="round" fill="none"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></g>`,
  calendar: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="2.2" stroke-linecap="round" fill="none"><rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></g>`,
  check: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="m5 12.5 4.5 4.5L19 7.5"/></g>`,
  box: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M3.8 8 12 4l8.2 4v8.2L12 20.2l-8.2-4Z"/><path d="M3.8 8 12 12l8.2-4M12 12v8.2"/></g>`,
};

// The approved camera loan as its handoff pass, drawn at phone scale (x, y is the screen's top-left).
function phone(x, y, w = 280, h = 600) {
  const pad = 14, cw = w - pad * 2, px = x + pad;
  let b = `<rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" rx="46" fill="${C.ink}"/>`;
  b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="${C.ground}"/>`;
  b += `<rect x="${x + w / 2 - 42}" y="${y + 10}" width="84" height="22" rx="11" fill="${C.ink}"/>`;
  let cy = y + 62;
  b += text('‹  My activity', { font: F.medium, size: 12, x: px + 4, y: cy, fill: C.brandInk });
  cy += 16;
  // the pass: a green hero over a white body
  const heroH = 104;
  b += `<g filter="url(#lift)"><rect x="${px}" y="${cy}" width="${cw}" height="236" rx="22" fill="${C.surface}"/></g>`;
  b += `<path d="M${px} ${cy + 22}a22 22 0 0 1 22-22H${px + cw - 22}a22 22 0 0 1 22 22V${cy + heroH}H${px}Z" fill="${C.goSurface}"/>`;
  b += icon.calendar(px + 12, cy + 12, C.goInk);
  b += text('Handoff pass', { font: F.medium, size: 11, x: px + 34, y: cy + 27, fill: C.goInk });
  b += `<rect x="${px + cw - 74}" y="${cy + 12}" width="62" height="22" rx="11" fill="${C.surface}"/>`;
  b += text('Pass 2378', { font: F.medium, size: 10.5, x: px + cw - 43, y: cy + 27, fill: C.goInk, anchor: 'middle' });
  b += `<circle cx="${px + 34}" cy="${cy + 68}" r="22" fill="${C.goInk}"/>` + icon.calendar(px + 22, cy + 56, C.goSurface);
  b += text('Ready to pick up', { font: F.display, size: 18, x: px + 66, y: cy + 64, fill: C.goInk });
  b += text('Tue, Dec 22, 11:00 AM', { font: F.medium, size: 11.5, x: px + 66, y: cy + 82, fill: C.goInk });
  let iy = cy + heroH + 14;
  b += tile('camera', px + 12, iy, 54, 14);
  b += text('Mirrorless camera', { font: F.displayBold, size: 14.5, x: px + 76, y: iy + 18, fill: C.ink });
  b += text('Photography Lab', { size: 11, x: px + 76, y: iy + 34, fill: C.ink2 });
  iy += 58;
  // from and to, with the parcel still at the lender's end
  b += `<circle cx="${px + 34}" cy="${iy + 18}" r="16" fill="${C.outSurface}"/>` + text('PL', { font: F.bold, size: 10.5, x: px + 34, y: iy + 22, fill: C.outInk, anchor: 'middle' });
  b += `<circle cx="${px + cw - 34}" cy="${iy + 18}" r="16" fill="${C.tint}"/>` + text('You', { font: F.bold, size: 9.5, x: px + cw - 34, y: iy + 21.5, fill: C.brandInk, anchor: 'middle' });
  b += `<rect x="${px + 58}" y="${iy + 15}" width="${cw - 116}" height="6" rx="3" fill="${C.sunken}"/>`;
  b += `<rect x="${px + 58}" y="${iy + 5}" width="26" height="26" rx="9" fill="${C.sun}"/>` + `<g transform="translate(${px + 61} ${iy + 8}) scale(.85)">${icon.box(0, 0, '#4A3300')}</g>`;
  // the pickup card
  let py = cy + 252;
  b += `<rect x="${px}" y="${py}" width="${cw}" height="150" rx="22" fill="${C.sunSoft}"/>`;
  b += text('Your pickup', { font: F.display, size: 15, x: px + 14, y: py + 28, fill: C.ink });
  [['pin', 'Where', 'Photography Lab desk'], ['clock', 'When', 'Dec 22, 11:00 AM']].forEach(([name, caption, value], i) => {
    const ry = py + 44 + i * 50;
    b += `<circle cx="${px + 32}" cy="${ry + 18}" r="17" fill="${C.surface}"/>` + `<g transform="translate(${px + 21} ${ry + 7}) scale(.92)">${icon[name](0, 0, C.ink)}</g>`;
    b += text(caption, { font: F.medium, size: 10, x: px + 58, y: ry + 12, fill: C.muted });
    b += text(value, { font: F.displayBold, size: 14, x: px + 58, y: ry + 30, fill: C.ink });
  });
  // the stepper, cropped by the screen's edge
  py += 166;
  b += `<rect x="${px}" y="${py}" width="${cw}" height="200" rx="22" fill="${C.surface}"/>`;
  b += text('Loan progress', { font: F.display, size: 15, x: px + 14, y: py + 28, fill: C.ink });
  const steps = ['Requested', 'Approved for pickup', 'Picked up'];
  steps.forEach((step, i) => {
    const sy = py + 54 + i * 34;
    if (i < 2) b += `<rect x="${px + 28}" y="${sy}" width="4" height="34" rx="2" fill="${i === 0 ? C.brand : C.line}" opacity="${i === 0 ? 0.55 : 1}"/>`;
    b += i === 0 ? `<circle cx="${px + 30}" cy="${sy}" r="12" fill="${C.tint}"/>` + `<g transform="translate(${px + 22} ${sy - 8}) scale(.68)">${icon.check(0, 0, C.brandInk)}</g>`
      : i === 1 ? `<circle cx="${px + 30}" cy="${sy}" r="18" fill="${C.goInk}" opacity=".18"/><circle cx="${px + 30}" cy="${sy}" r="12" fill="${C.goInk}"/>` + `<g transform="translate(${px + 22.5} ${sy - 7.5}) scale(.62)">${icon.calendar(0, 0, C.goSurface)}</g>`
        : `<circle cx="${px + 30}" cy="${sy}" r="11" fill="${C.sunken}" stroke="${C.line}" stroke-width="2"/>` + text('3', { font: F.medium, size: 10, x: px + 30, y: sy + 3.5, fill: C.muted, anchor: 'middle' });
    b += text(step, { font: i === 1 ? F.medium : F.body, size: 12, x: px + 52, y: sy + 4, fill: i === 1 ? C.ink : i === 0 ? C.ink2 : C.muted });
    if (i === 1) b += `<rect x="${px + cw - 50}" y="${sy - 10}" width="38" height="20" rx="10" fill="${C.goSurface}"/>` + text('Now', { font: F.medium, size: 10, x: px + cw - 31, y: sy + 4, fill: C.goInk, anchor: 'middle' });
  });
  return b;
}

const sharedDefs = (Wd, Hd) => tileClip('tile') +
  `<radialGradient id="peach" cx="${Wd * 0.92}" cy="0" r="${Hd * 1.2}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.tintStrong}" stop-opacity=".85"/><stop offset="1" stop-color="${C.tintStrong}" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="sunwash" cx="0" cy="0" r="${Hd * 0.9}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sunSoft}"/><stop offset="1" stop-color="${C.sunSoft}" stop-opacity="0"/></radialGradient>` +
  `<filter id="lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#5A3A22" flood-opacity=".14"/></filter>`;

function chips(x, y, items, size = 15) {
  let b = '', cx = x;
  for (const [label, bg, ink] of items) {
    const w = measure(label, F.medium, size) + size * 2;
    b += `<rect x="${r2(cx)}" y="${y}" width="${r2(w)}" height="${size * 2.2}" rx="${size * 1.1}" fill="${bg}"/>`;
    b += text(label, { font: F.medium, size, x: cx + size, y: y + size * 1.47, fill: ink });
    cx += w + 10;
  }
  return b;
}

function scene(cx, cy, s = 1) {
  // three category tiles fanned behind the phone
  let b = `<g transform="translate(${cx} ${cy}) rotate(-8) scale(${s})">${tile('camera', -100, -75, 200, 28)}</g>`;
  b += `<g transform="translate(${cx + 40 * s} ${cy + 150 * s}) rotate(6) scale(${s * 0.8})">${tile('audio', -100, -75, 200, 28)}</g>`;
  b += `<g transform="translate(${cx - 20 * s} ${cy - 150 * s}) rotate(4) scale(${s * 0.7})">${tile('lighting', -100, -75, 200, 28)}</g>`;
  return b;
}

function hero() {
  const Wd = 1280, Hd = 460;
  let b = `<g clip-path="url(#frame)"><rect width="${Wd}" height="${Hd}" fill="${C.ground}"/>`;
  b += `<rect width="${Wd}" height="${Hd}" fill="url(#peach)"/><rect width="${Wd}" height="${Hd}" fill="url(#sunwash)"/>`;
  b += `<g transform="translate(64 52) scale(0.109375)">${mark('tile', { small: true })}</g>`;
  b += text('Handoff', { font: F.display, size: 30, x: 136, y: 92, fill: C.ink });
  b += text('Borrow campus gear,', { font: F.display, size: 54, x: 62, y: 184, fill: C.ink });
  b += text('the easy way.', { font: F.display, size: 54, x: 62, y: 244, fill: C.brand });
  b += paragraph('Ask before you make the trip, see exactly where to pick it up, and know where every loan stands until it is back with its lender.',
    { x: 64, y: 292, width: 540, size: 19, lineHeight: 1.5, fill: C.ink2, maxLines: 3 }).svg;
  b += chips(64, 372, [['7 campus interviews', C.waitSurface, C.waitInk], ['3 roles', C.outSurface, C.outInk], ['5 steps, request to return', C.goSurface, C.goInk]]);
  b += scene(800, 230, 1);
  b += `<g filter="url(#lift)">${phone(960, 44, 270, 600)}</g>`;
  b += `</g>`;
  write('assets/hero.svg', svg(Wd, Hd, b, {
    title: 'Handoff: borrow campus gear, the easy way',
    desc: 'Handoff, an Expo app for MTEC3200 Project 2: ask for campus equipment before you make the trip, see where to pick it up, and know where every loan stands until it is back. Seven campus interviews, three roles, five steps from request to return. Beside drawings of a camera, an audio recorder and a light panel, a phone shows the handoff pass for an approved camera loan: ready to pick up, where and when, and its progress.',
    defs: `<clipPath id="frame"><rect width="${Wd}" height="${Hd}" rx="28"/></clipPath>` + sharedDefs(Wd, Hd),
  }));
}

// GitHub's social preview: 1280 x 640, shown when the repository link is shared.
function social() {
  const Wd = 1280, Hd = 640;
  let b = `<rect width="${Wd}" height="${Hd}" fill="${C.ground}"/><rect width="${Wd}" height="${Hd}" fill="url(#peach)"/><rect width="${Wd}" height="${Hd}" fill="url(#sunwash)"/>`;
  b += `<g transform="translate(80 80) scale(0.15625)">${mark('tile', { small: true })}</g>`;
  b += text('Handoff', { font: F.display, size: 46, x: 180, y: 140, fill: C.ink });
  b += text('Borrow campus gear,', { font: F.display, size: 60, x: 76, y: 290, fill: C.ink });
  b += text('the easy way.', { font: F.display, size: 60, x: 76, y: 362, fill: C.brand });
  b += paragraph('Request campus equipment, coordinate pickup and keep every loan clear.', { x: 80, y: 436, width: 600, size: 27, lineHeight: 1.4, fill: C.ink2, maxLines: 2 }).svg;
  b += chips(80, 540, [['MTEC3200 Project 2', C.sunSoft, C.waitInk], ['Expo', C.outSurface, C.outInk], ['Supabase', C.goSurface, C.goInk]], 17);
  b += scene(850, 330, 1.05);
  b += `<g filter="url(#lift)">${phone(960, 64, 270, 640)}</g>`;
  png('assets/social-preview.png', svg(Wd, Hd, b, { defs: sharedDefs(Wd, Hd) }), 1280);
}

logo();
appIcons();
illustrations();
hero();
social();
