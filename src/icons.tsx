// One rounded icon set, drawn on a 24-unit grid with 2-unit round strokes. Soft corners everywhere, so the icons
// sit with Handoff's rounded type and pill-shaped controls.
import type { ReactNode } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

type Draw = (c: string) => ReactNode;
const fill = (c: string) => ({ fill: c, stroke: 'none' });

const glyphs = {
  home: () => <><Path d="M4 11 12 4.5l8 6.5v8a1.5 1.5 0 0 1-1.5 1.5h-3.5v-5.5h-6V20.5H5.5A1.5 1.5 0 0 1 4 19Z" /></>,
  search: () => <><Circle cx={10.8} cy={10.8} r={6.3} /><Path d="m15.6 15.6 4.4 4.4" /></>,
  activity: () => <><Rect x={4.5} y={4} width={15} height={16.5} rx={3} /><Path d="M8.5 9h7M8.5 13h7M8.5 17h4" /></>,
  account: () => <><Circle cx={12} cy={8.6} r={3.8} /><Path d="M4.8 20c.9-3.8 3.8-5.6 7.2-5.6s6.3 1.8 7.2 5.6" /></>,
  equipment: () => <><Path d="M4 7v4.6c0 .6.2 1.1.6 1.5l6.8 6.8a2 2 0 0 0 2.8 0l5.7-5.7a2 2 0 0 0 0-2.8l-6.8-6.8A2.1 2.1 0 0 0 11.6 4H7a3 3 0 0 0-3 3Z" /><Circle cx={8.5} cy={8.5} r={1.4} /></>,
  desk: () => <><Path d="M3.5 10.5h17M6 10.5V20M18 10.5V20M6 15h12" /><Rect x={8.5} y={4} width={7} height={6.5} rx={1.6} /></>,
  pin: c => <><Path d="M12 21c-4.6-5-6.8-8.3-6.8-11.3a6.8 6.8 0 0 1 13.6 0c0 3-2.2 6.3-6.8 11.3Z" /><Circle cx={12} cy={9.7} r={2.3} {...fill(c)} /></>,
  building: () => <Path d="M4 20h16M5 9.5 12 5l7 4.5M7.5 11v6M12 11v6M16.5 11v6" />,
  camera: () => <><Rect x={3} y={7} width={18} height={13} rx={3.5} /><Path d="m8.5 7 1.4-2.5h4.2L15.5 7" /><Circle cx={12} cy={13.5} r={3.4} /></>,
  arrow: () => <Path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5" />,
  back: () => <Path d="M14.5 5.5 8 12l6.5 6.5" />,
  forward: () => <Path d="M9.5 5.5 16 12l-6.5 6.5" />,
  plus: () => <Path d="M12 5v14M5 12h14" />,
  clock: () => <><Circle cx={12} cy={12} r={8.5} /><Path d="M12 7.5V12l3 2" /></>,
  calendar: () => <><Rect x={4} y={5.5} width={16} height={15} rx={3} /><Path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>,
  return: () => <Path d="M9 6 4.5 10.5 9 15M4.5 10.5H15a4.5 4.5 0 0 1 0 9h-3.5" />,
  note: () => <><Path d="M6 3.8h8.5L19 8.3V19a1.7 1.7 0 0 1-1.7 1.7H6.7A1.7 1.7 0 0 1 5 19V5.5a1.7 1.7 0 0 1 1-1.7Z" /><Path d="M8.5 12h7M8.5 15.8h5" /></>,
  refresh: () => <Path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" />,
  check: () => <Path d="m5 12.5 4.5 4.5L19 7.5" />,
  checkCircle: () => <><Circle cx={12} cy={12} r={8.5} /><Path d="m8.3 12.2 2.6 2.6 5-5.2" /></>,
  hourglass: () => <Path d="M7 3.5h10M7 20.5h10M8 3.5v2.8c0 1.7 1.1 3 2.6 4L12 11.2l1.4-.9c1.5-1 2.6-2.3 2.6-4V3.5M8 20.5v-2.8c0-1.7 1.1-3 2.6-4l1.4-.9 1.4.9c1.5 1 2.6 2.3 2.6 4v2.8" />,
  box: () => <><Path d="M3.8 8 12 4l8.2 4v8.2L12 20.2l-8.2-4Z" /><Path d="M3.8 8 12 12l8.2-4M12 12v8.2" /></>,
  sparkle: () => <Path d="M12 3.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5ZM18.5 15.5c.3 1.9 1 2.6 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.4 2.7-1.1 3-3Z" />,
  pause: () => <><Circle cx={12} cy={12} r={8.5} /><Path d="M10 9v6M14 9v6" /></>,
  alert: c => <><Circle cx={12} cy={12} r={8.5} /><Path d="M12 7.5v5.5" /><Circle cx={12} cy={16.3} r={1.15} {...fill(c)} /></>,
  grid: () => <><Rect x={4} y={4} width={7} height={7} rx={2} /><Rect x={13} y={4} width={7} height={7} rx={2} /><Rect x={4} y={13} width={7} height={7} rx={2} /><Rect x={13} y={13} width={7} height={7} rx={2} /></>,
  list: () => <><Rect x={4} y={4.5} width={16} height={6} rx={2} /><Rect x={4} y={13.5} width={16} height={6} rx={2} /></>,
  close: () => <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  logout: () => <Path d="M14 4.5H7.5a2.5 2.5 0 0 0-2.5 2.5v10a2.5 2.5 0 0 0 2.5 2.5H14M10.5 12H20M16.5 8.5 20 12l-3.5 3.5" />,
  edit: () => <Path d="M4.8 19.2 5.6 15 15.8 4.8a2.4 2.4 0 0 1 3.4 3.4L9 18.4Zm8.6-12 3.4 3.4" />,
  photo: c => <><Rect x={3.5} y={5} width={17} height={14} rx={3} /><Path d="m4 16.5 4.6-4.2 4 3.5 2.6-2.3 4.8 4.3" /><Circle cx={15.5} cy={9.3} r={1.5} {...fill(c)} /></>,
  // equipment categories, for thumbnails too small for the drawings
  mic: () => <><Rect x={8.5} y={3.5} width={7} height={11} rx={3.5} /><Path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5M9 20.5h6" /></>,
  light: () => <><Rect x={4} y={4} width={16} height={10.5} rx={2.5} /><Path d="M12 14.5v6M8.5 20.5h7M8 8h.01M12 8h.01M16 8h.01M8 11h.01M12 11h.01M16 11h.01" /></>,
  laptop: () => <><Rect x={5} y={5} width={14} height={10} rx={2} /><Path d="M3 18.5h18" /></>,
  tripod: () => <><Rect x={8} y={3.5} width={8} height={4} rx={1.5} /><Path d="M12 7.5v4M12 11.5 6.5 20.5M12 11.5v9M12 11.5l5.5 9" /></>,
  case: () => <><Rect x={3.5} y={8} width={17} height={12} rx={3} /><Path d="M9 8V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v2M3.5 13.5h17" /></>,
} satisfies Record<string, Draw>;

export type IconName = keyof typeof glyphs;

export function Icon({ name, color, size = 22, weight = 2 }: { name: IconName; color: string; size?: number; weight?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={weight}
      strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
      {glyphs[name](color)}
    </Svg>
  );
}
