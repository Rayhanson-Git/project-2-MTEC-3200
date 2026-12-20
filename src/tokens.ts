// Handoff design tokens: the one place colours, type, spacing, shape and motion are defined.
// Plain values only (no React Native imports), so the tests can check contrast without a renderer.
//
// The look is an instrument readout at night: a navy ground with a teal glow, cream ink, thin teal lines with
// nodes and tick marks, small mono labels, and one crimson signal that marks where a loan is right now.

export const color = {
  // grounds, darkest first
  night: '#05080C',
  ground: '#091218',
  surface: '#0D1B21',
  raised: '#12282F',
  sunken: '#070D12',
  // lines
  hairline: '#1D353C',
  rule: '#347C80',
  deep: '#0F3D3E',
  // ink
  ink: '#EADCC8',
  ink2: '#CEC2AF',
  ice: '#8DBFC3',
  muted: '#7FA7AB',
  // the one warm accent: crimson. `signal` is light enough for small text and marks on the dark grounds;
  // `signalDeep` is for glows and large fills only.
  signal: '#F25856',
  signalDeep: '#DB2B33',
  // states
  go: '#8EDCC9',
  goSurface: '#0F2A28',
  goLine: '#1F4A44',
  wait: '#E9C98F',
  waitSurface: '#2A2216',
  danger: '#FF9A8F',
  dangerSurface: '#2C1418',
  dangerLine: '#7C3034',
  // on the cream primary button
  onInk: '#05080C',
  inkPressed: '#D6C6AE',
  // the teal glow behind every screen
  glow: '#1E5458',
  // photo backdrops behind the category drawings
  media: '#0F2329',
  mediaAlt: '#121F2C',
} as const;

export type ColorName = keyof typeof color;

// Fonts load through expo-font (see src/fonts.ts). Each weight is its own family; never add fontWeight to these.
export const font = {
  display: 'SpaceGrotesk_600SemiBold',
  displayMedium: 'SpaceGrotesk_500Medium',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodyStrong: 'Inter_600SemiBold',
  mono: 'JetBrainsMono_500Medium',
} as const;

// Type scale. Display sizes step by about 1.25; mono labels never go below 11 and are always tracked out.
export const type = {
  hero: { fontFamily: font.display, fontSize: 44, lineHeight: 46, letterSpacing: -1.2 },
  title: { fontFamily: font.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.7 },
  heading: { fontFamily: font.display, fontSize: 22, lineHeight: 27, letterSpacing: -0.3 },
  subheading: { fontFamily: font.displayMedium, fontSize: 18, lineHeight: 23, letterSpacing: -0.15 },
  body: { fontFamily: font.body, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: font.bodyStrong, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: font.bodyMedium, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: font.body, fontSize: 13, lineHeight: 18 },
  button: { fontFamily: font.bodyStrong, fontSize: 15, lineHeight: 20, letterSpacing: 0.1 },
  mono: { fontFamily: font.mono, fontSize: 11, lineHeight: 15, letterSpacing: 1.3 },
  monoLarge: { fontFamily: font.mono, fontSize: 13, lineHeight: 17, letterSpacing: 1 },
  readout: { fontFamily: font.display, fontSize: 30, lineHeight: 32, letterSpacing: -0.6 },
} as const;

export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 } as const;

export const radius = { xs: 4, sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;

export const stroke = { hair: 1, line: 1.5, bold: 2 } as const;

// The minimum touch target on every platform.
export const touch = 44;

export const motion = {
  micro: 120,
  short: 220,
  medium: 320,
  long: 480,
  // loops
  pulse: 2400,
  breathe: 2800,
  shimmer: 1300,
  // stagger between items entering a list
  stagger: 45,
  // cubic-bezier control points, shared with Easing.bezier
  easeOut: [0.16, 1, 0.3, 1],
  easeInOut: [0.65, 0, 0.35, 1],
  easeHop: [0.34, 1.4, 0.64, 1],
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
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}
