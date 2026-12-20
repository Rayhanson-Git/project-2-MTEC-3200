// One monoline icon set, drawn on a 24-unit grid with 1.6-unit round strokes. Small filled dots are the
// nodes that run through the rest of Handoff's drawing.
import type { ReactNode } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

type Draw = (c: string) => ReactNode;
const dot = (x: number, y: number, c: string, r = 1.4) => <Circle cx={x} cy={y} r={r} fill={c} stroke="none" />;

const glyphs = {
  home: c => <><Path d="M4 11.2 12 4.8l8 6.4V19.4H4Z" />{dot(12, 15.2, c, 1.6)}</>,
  search: c => <><Circle cx={10.5} cy={10.5} r={5.8} /><Path d="m15 15 5 5" />{dot(10.5, 10.5, c, 1.1)}</>,
  activity: c => <><Path d="M3.5 12H7l2.4-5.2 4.2 10.4L16 12h4.5" />{dot(3.5, 12, c)}{dot(20.5, 12, c)}</>,
  account: () => <><Circle cx={12} cy={8.8} r={3.6} /><Path d="M5.2 19.6c1-3.7 3.6-5.1 6.8-5.1s5.8 1.4 6.8 5.1" /></>,
  equipment: c => <><Path d="M4 6.6v5L12.6 20l7.4-7.4L11.6 4.2H6.4A2.4 2.4 0 0 0 4 6.6Z" />{dot(8.4, 8.4, c, 1.5)}</>,
  desk: c => <><Path d="M3 10.5h18M5 10.5V20M19 10.5V20M5 15h14" /><Rect x={8.5} y={4.5} width={7} height={6} rx={1} />{dot(12, 7.5, c, 1.1)}</>,
  pin: c => <><Path d="M12 20.8c-4.4-5.2-6.3-8.2-6.3-11.1a6.3 6.3 0 0 1 12.6 0c0 2.9-1.9 5.9-6.3 11.1Z" />{dot(12, 9.6, c, 1.9)}</>,
  building: () => <Path d="M4 19.8h16M5 9.2 12 4.6l7 4.6M7.2 10.6v6.6M12 10.6v6.6M16.8 10.6v6.6" />,
  camera: c => <><Rect x={3.4} y={7.4} width={17.2} height={12} rx={2.6} /><Path d="M8.4 7.4 9.9 5h4.2l1.5 2.4" /><Circle cx={12} cy={13.4} r={3.4} />{dot(17.4, 10.2, c, 0.9)}</>,
  arrow: () => <Path d="M4.5 12h15M14 6.5l5.5 5.5-5.5 5.5" />,
  back: () => <Path d="M14.8 5.4 8.2 12l6.6 6.6" />,
  forward: () => <Path d="M9.2 5.4 15.8 12l-6.6 6.6" />,
  plus: () => <Path d="M12 5v14M5 12h14" />,
  clock: c => <><Circle cx={12} cy={12} r={8.3} /><Path d="M12 7.6V12l3 2" />{dot(12, 12, c, 0.9)}</>,
  return: () => <Path d="M9 6 4.6 10.4 9 14.8M4.6 10.4h10q4.8 0 4.8 4.5t-4.8 4.5H11" />,
  note: () => <><Rect x={5.4} y={3.6} width={13.2} height={16.8} rx={2} /><Path d="M8.8 8.4h6.4M8.8 12h6.4M8.8 15.6h4" /></>,
  refresh: () => <Path d="M19.4 12a7.4 7.4 0 1 1-2.2-5.3M19.4 4.4v4h-4" />,
  check: () => <Path d="m5 12.6 4.6 4.6L19 7.8" />,
  alert: c => <><Circle cx={12} cy={12} r={8.3} /><Path d="M12 7.6v5.2" />{dot(12, 16.2, c, 1)}</>,
  grid: () => <><Rect x={4} y={4} width={6.6} height={6.6} rx={1.6} /><Rect x={13.4} y={4} width={6.6} height={6.6} rx={1.6} /><Rect x={4} y={13.4} width={6.6} height={6.6} rx={1.6} /><Rect x={13.4} y={13.4} width={6.6} height={6.6} rx={1.6} /></>,
  list: c => <><Path d="M9 6.5h11M9 12h11M9 17.5h11" />{dot(5, 6.5, c)}{dot(5, 12, c)}{dot(5, 17.5, c)}</>,
  close: () => <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  logout: () => <Path d="M14 4.5H7.2a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14M10.5 12h9.5M16.6 8.4 20.2 12l-3.6 3.6" />,
  edit: () => <Path d="M4.8 19.2 5.6 15 15.8 4.8l3.4 3.4L9 18.4Zm8.6-12 3.4 3.4" />,
  photo: c => <><Rect x={3.6} y={5} width={16.8} height={14} rx={2.4} /><Path d="m3.8 16.4 4.6-4.4 4 3.6 2.6-2.4 5.2 4.6" />{dot(15.6, 9.2, c, 1.4)}</>,
  // equipment categories, for thumbnails too small for the line drawings
  mic: c => <><Rect x={8.4} y={9.6} width={7.2} height={11} rx={2} /><Path d="M7.6 9.6 8.8 3.6h6.4l1.2 6" /><Path d="M10.4 5.6v2M13.6 5.6v2" />{dot(12, 16.6, c, 1.3)}</>,
  light: c => <><Rect x={3.6} y={4.4} width={16.8} height={10.4} rx={1.8} /><Path d="M12 14.8v5.4M8.4 20.2h7.2" />{dot(7.6, 8.4, c, 0.9)}{dot(12, 8.4, c, 0.9)}{dot(16.4, 8.4, c, 0.9)}{dot(7.6, 11.4, c, 0.9)}{dot(12, 11.4, c, 0.9)}{dot(16.4, 11.4, c, 0.9)}</>,
  laptop: c => <><Rect x={5} y={5} width={14} height={10} rx={1.6} /><Path d="M2.8 18.6h18.4l-1.4-2.6H4.2Z" /><Path d="M8 10h8" stroke={c} />{dot(9.5, 10, c, 1.1)}</>,
  tripod: c => <><Rect x={8.4} y={3.6} width={7.2} height={3.4} rx={1} /><Path d="M12 7v4.6M12 11.6 6.4 20.4M12 11.6v8.8M12 11.6l5.6 8.8M15.6 5.3h3" />{dot(12, 11.6, c, 1.2)}</>,
  case: c => <><Rect x={3.6} y={8} width={16.8} height={11.6} rx={2.2} /><Path d="M9.2 8V5.6h5.6V8M3.6 13h16.8" />{dot(8, 13, c, 1.2)}{dot(16, 13, c, 1.2)}</>,
} satisfies Record<string, Draw>;

export type IconName = keyof typeof glyphs;

export function Icon({ name, color, size = 22, weight = 1.6 }: { name: IconName; color: string; size?: number; weight?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={weight}
      strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
      {glyphs[name](color)}
    </Svg>
  );
}
