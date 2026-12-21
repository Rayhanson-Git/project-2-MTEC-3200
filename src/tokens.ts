// Handoff design tokens: the one place colours, type, spacing, shape and motion are defined.
// Plain values only (no React Native imports), so the tests can check contrast without a renderer.
//
// The look is a friendly campus counter: a warm white ground, white cards with soft shadows, a persimmon brand
// colour for actions, sunflower yellow for good moments, and status colours drawn from the Okabe-Ito
// colour-blind-safe set. Every status also carries an icon and a word, so colour is never the only signal.
// There are two palettes with the same names, one for each system appearance; src/theme.tsx picks between them.

const light = {
  // grounds and containers, back to front
  ground: '#FFF9F4',
  surface: '#FFFFFF',
  raised: '#FFFFFF',
  sunken: '#FBF3EC',
  field: '#FFFFFF',
  // soft brand-tinted container, for selected chips, the active tab and secondary buttons
  tint: '#FFEADF',
  tintStrong: '#FFD9C7',
  // lines: `line` is decoration only; `edge` marks a control and stays at 3:1 or more
  line: '#EDDFD3',
  edge: '#A08D80',
  // text
  ink: '#2A201B',
  ink2: '#574A42',
  muted: '#76665C',
  // the brand: persimmon. `brand` fills buttons and carries white text; `brandInk` is brand-coloured text and icons.
  brand: '#C8461F',
  brandPressed: '#A93816',
  onBrand: '#FFFFFF',
  brandInk: '#B03C17',
  // sunflower, for the celebration, highlights and the pickup card
  sun: '#FFC53D',
  sunSoft: '#FFF2CF',
  onSun: '#4A3300',
  // statuses: an ink for the label and icon, and a container behind it
  waitInk: '#8A5200',
  waitSurface: '#FFEFCB',
  goInk: '#0A6B4B',
  goSurface: '#DAF3E6',
  outInk: '#1F5C99',
  outSurface: '#E0EDFA',
  doneInk: '#5B5049',
  doneSurface: '#F3ECE6',
  declinedInk: '#9C2D66',
  declinedSurface: '#FBE4EF',
  danger: '#B42318',
  dangerSurface: '#FDE8E4',
  // the keyboard focus ring
  focus: '#2A201B',
  // drop shadows are drawn in this colour
  shadow: '#5A3A22',
  // the tile behind each equipment category's drawing
  tileCamera: '#FFE2D4',
  tileAudio: '#E6E1FF',
  tileLighting: '#FFEFC0',
  tileComputing: '#DCEDFF',
  tileAccessories: '#D9F2E3',
  tileOther: '#F2E5D9',
};

export type Palette = { [Name in keyof typeof light]: string };
export type ColorName = keyof Palette;

const dark: Palette = {
  ground: '#1A1614',
  surface: '#25201D',
  raised: '#2F2925',
  sunken: '#14110F',
  field: '#1E1A17',
  tint: '#3D271C',
  tintStrong: '#553222',
  line: '#352D28',
  edge: '#8C7C71',
  ink: '#FAF2EC',
  ink2: '#D9CCC3',
  muted: '#B3A398',
  brand: '#FF8F66',
  brandPressed: '#FFAA8A',
  onBrand: '#2B1206',
  brandInk: '#FF9F7B',
  sun: '#FFCF5C',
  sunSoft: '#3A3017',
  onSun: '#2E2000',
  waitInk: '#F7C35F',
  waitSurface: '#3A2C10',
  goInk: '#6BD3A5',
  goSurface: '#123326',
  outInk: '#8CBFF2',
  outSurface: '#15293E',
  doneInk: '#D3C7BF',
  doneSurface: '#2F2925',
  declinedInk: '#F29AC5',
  declinedSurface: '#3D1A2C',
  danger: '#FF9B8F',
  dangerSurface: '#3F1A15',
  focus: '#FAF2EC',
  shadow: '#000000',
  tileCamera: '#40291F',
  tileAudio: '#2C2944',
  tileLighting: '#3B3220',
  tileComputing: '#1E2C3D',
  tileAccessories: '#1D3328',
  tileOther: '#352A22',
};

export const palettes = { light, dark } as const;
export type Scheme = keyof typeof palettes;

// Fonts load through expo-font (see src/fonts.ts). Each weight is its own family; never add fontWeight to these.
// Nunito's rounded letters are for headings and numbers; Figtree is for reading and controls.
export const font = {
  display: 'Nunito_800ExtraBold',
  displayBold: 'Nunito_700Bold',
  body: 'Figtree_400Regular',
  bodyMedium: 'Figtree_500Medium',
  bodyStrong: 'Figtree_600SemiBold',
  bodyBold: 'Figtree_700Bold',
} as const;

// Type scale. Body text is 16, captions never go below 13, and nothing is set in capitals.
export const type = {
  hero: { fontFamily: font.display, fontSize: 40, lineHeight: 46, letterSpacing: -0.6 },
  title: { fontFamily: font.display, fontSize: 30, lineHeight: 36, letterSpacing: -0.4 },
  heading: { fontFamily: font.display, fontSize: 22, lineHeight: 28, letterSpacing: -0.2 },
  subheading: { fontFamily: font.displayBold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 23 },
  bodyStrong: { fontFamily: font.bodyStrong, fontSize: 16, lineHeight: 22 },
  label: { fontFamily: font.bodyMedium, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: font.body, fontSize: 14, lineHeight: 20 },
  small: { fontFamily: font.bodyStrong, fontSize: 13, lineHeight: 18 },
  button: { fontFamily: font.bodyBold, fontSize: 16, lineHeight: 20 },
  stat: { fontFamily: font.display, fontSize: 28, lineHeight: 32 },
} as const;

export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 } as const;

// Soft, generous corners: cards at 24, thumbnails at 16, buttons and chips fully round.
export const radius = { xs: 6, sm: 10, md: 16, lg: 24, xl: 32, pill: 999 } as const;

export const stroke = { hair: 1, line: 1.5, bold: 2, thick: 4 } as const;

// The minimum touch target on every platform (44 pt on iOS; 48 dp where there is room on Android).
export const touch = 44;
export const touchComfort = 48;

// Shadows as CSS box-shadow strings, which React Native's new architecture and the web both draw.
export const elevation = {
  light: {
    card: '0px 1px 2px rgba(90, 58, 34, 0.06), 0px 6px 18px rgba(90, 58, 34, 0.07)',
    float: '0px 2px 6px rgba(90, 58, 34, 0.08), 0px 12px 32px rgba(90, 58, 34, 0.12)',
    button: '0px 2px 0px rgba(120, 40, 10, 0.18), 0px 6px 14px rgba(200, 70, 31, 0.22)',
  },
  dark: {
    card: '0px 1px 2px rgba(0, 0, 0, 0.35)',
    float: '0px 8px 28px rgba(0, 0, 0, 0.45)',
    button: '0px 2px 0px rgba(0, 0, 0, 0.35)',
  },
} as const satisfies Record<Scheme, Record<string, string>>;

export const motion = {
  micro: 120,
  short: 220,
  medium: 320,
  long: 520,
  // loops
  breathe: 2600,
  shimmer: 1300,
  float: 4200,
  bounce: 900,
  // the celebration after an approval or a return
  celebrate: 1500,
  // stagger between items entering a list
  stagger: 50,
  // cubic-bezier control points, shared with Easing.bezier; easing curves are for fades and colour, which never overshoot
  easeOut: [0.16, 1, 0.3, 1],
  easeInOut: [0.65, 0, 0.35, 1],
  // springs are for things that move or grow: presses, the stepper, the celebration
  spring: {
    press: { damping: 15, stiffness: 320, mass: 0.6 },
    gentle: { damping: 16, stiffness: 160, mass: 1 },
    bouncy: { damping: 9, stiffness: 190, mass: 0.8 },
  },
} as const;

// WCAG relative luminance and contrast, used by the tests to keep every text pairing readable.
function channel(value: number) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string) {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrast(foreground: string, background: string) {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}
