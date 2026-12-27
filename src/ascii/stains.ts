import type { StainId } from '../data';

// Every colour the page can be stained with. `ground` fills the window, the
// text colours sit on it, and the drawing is printed in the flat tones below
// its characters. Text pairs are at least 4.5:1.

export type Rgb = [number, number, number];
/** The tones of one drawing: characters first, then the flat tones under them. */
export interface Tones {
  ink: Rgb; // contours
  mid: Rgb; // shading and leader lines
  art: Rgb; // vessels
  shade: Rgb;
  body: Rgb;
  lit: Rgb;
  vein: Rgb; // flat tone under vessels
  night: boolean; // characters are light on dark, so light is what they draw
}
interface Stain {
  ground: string;
  ink: string;
  quiet: string;
  accent: string; // hover, focus
  mid: string;
  shade: string;
  body: string;
  lit: string;
  vein: string;
  art: string; // characters on the vein tone
  night: boolean;
}

export const STAINS: Record<StainId, Stain> = {
  amber: {
    ground: '#f4b23c', ink: '#2a1900', quiet: '#5a3a00', accent: '#7a1f00',
    mid: '#5e3900', shade: '#dc8f17', body: '#f0a526', lit: '#ffd27a', vein: '#c46a00', art: '#2a1900', night: false,
  },
  green: {
    ground: '#12492f', ink: '#eaf6ec', quiet: '#b3d3bf', accent: '#ffffff',
    mid: '#b9dfc6', shade: '#0b3522', body: '#185a3b', lit: '#24754f', vein: '#2e8a5e', art: '#eaf6ec', night: true,
  },
  cobalt: {
    ground: '#1f3fd6', ink: '#f1f4ff', quiet: '#ccd6ff', accent: '#ffffff',
    mid: '#cdd8ff', shade: '#1530ab', body: '#2a4de6', lit: '#4a6cf6', vein: '#c3cfff', art: '#1530ab', night: true,
  },
  crimson: {
    ground: '#a8161c', ink: '#fff1ec', quiet: '#ffc9c0', accent: '#ffffff',
    mid: '#ffc9bf', shade: '#7c0c13', body: '#b92026', lit: '#d63a39', vein: '#ffc4b6', art: '#8e0f16', night: true,
  },
  eosin: {
    ground: '#f3a9bc', ink: '#3a0716', quiet: '#711a35', accent: '#8e0f38',
    mid: '#7a1b38', shade: '#e07d99', body: '#ee9bb1', lit: '#fbcfda', vein: '#c9486d', art: '#3a0716', night: false,
  },
};

const PAPER = {
  light: { ink: '#14171a', page: '#ffffff' },
  dark: { ink: '#e8ebed', page: '#0f1214' },
};

const rgb = (hex: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
const mix = (a: Rgb, b: Rgb, t: number) => a.map((x, i) => x + (b[i] - x) * t) as Rgb;

/** The tones of a drawing on a flooded ground. */
export const flooded = (id: StainId): Tones => {
  const s = STAINS[id];
  return {
    ink: rgb(s.ink), mid: rgb(s.mid), art: rgb(s.art),
    shade: rgb(s.shade), body: rgb(s.body), lit: rgb(s.lit), vein: rgb(s.vein), night: s.night,
  };
};

// The strongest shade of each stain that still reads on white and on black.
const MARK: Record<StainId, [light: string, dark: string]> = {
  amber: ['#8a5200', '#f4b23c'],
  green: ['#12492f', '#6cc697'],
  cobalt: ['#1f3fd6', '#8aa0ff'],
  crimson: ['#a8161c', '#ff7a6b'],
  eosin: ['#a52a50', '#f3a9bc'],
};

// A deep stain thinned with white looks dusty, so on light paper these start
// from a livelier shade.
const BRIGHT: Partial<Record<StainId, string>> = { green: '#1c8250', crimson: '#d4222a' };

// Thinned with black, pale stains turn grey and deep ones vanish, so on dark
// paper these start from a stronger shade.
const DEEP: Partial<Record<StainId, string>> = {
  amber: '#cf820e', green: '#1f8a58', cobalt: '#2b4cf2', crimson: '#c01d22', eosin: '#c94a74',
};

/** The tones of a drawing on plain paper, already in its own colour. */
export const tinted = (id: StainId, dark: boolean): Tones => {
  const ink = rgb(PAPER[dark ? 'dark' : 'light'].ink);
  const page = rgb(PAPER[dark ? 'dark' : 'light'].page);
  const dye = rgb((dark ? DEEP : BRIGHT)[id] ?? STAINS[id].ground);
  const mark = rgb(MARK[id][dark ? 1 : 0]);
  const pale = !STAINS[id].night; // takes more dye to show on white
  const [shade, body, lit] = dark
    ? [0.2, 0.42, 0.62]
    : pale
      ? [1, 0.62, 0.3]
      : [0.58, 0.34, 0.16];
  return {
    ink: mix(ink, mark, 0.5),
    mid: mix(ink, mark, 0.6),
    art: dark || pale ? mark : page,
    shade: mix(page, dye, shade),
    body: mix(page, dye, body),
    lit: mix(page, dye, lit),
    vein: dark ? dye : rgb(STAINS[id].ground),
    night: dark,
  };
};
