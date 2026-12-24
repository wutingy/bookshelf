export const PALETTE = {
  白: { fill: '#FBFAF6', ink: '#2E2A25' },
  骨白: { fill: '#DCD0B8', ink: '#2E2A25' },
  暖灰: { fill: '#A09A90', ink: '#2E2A25' },
  炭黑: { fill: '#3B3835', ink: '#F6EFE0' },
  咖啡棕: { fill: '#6B4A34', ink: '#F6EFE0' },
  駝色: { fill: '#BFA47F', ink: '#2E2A25' },
  赭黃: { fill: '#CC983A', ink: '#2E2A25' },
  陶土橘: { fill: '#CC8052', ink: '#2E2A25' },
  磚紅: { fill: '#99483A', ink: '#F6EFE0' },
  乾燥玫瑰: { fill: '#C98F88', ink: '#2E2A25' },
  梅紫: { fill: '#6C4965', ink: '#F6EFE0' },
  深藍: { fill: '#3D5266', ink: '#F6EFE0' },
  霧藍: { fill: '#86A6B3', ink: '#2E2A25' },
  松綠: { fill: '#46604E', ink: '#F6EFE0' },
  橄欖綠: { fill: '#989A58', ink: '#2E2A25' },
} as const;

export type ColorName = keyof typeof PALETTE;
export const COLOR_NAMES = Object.keys(PALETTE) as [ColorName, ...ColorName[]];
/** 白 is close to the wall, so a book only gets it when spineColor asks for it. */
const AUTO_COLORS = COLOR_NAMES.filter((name) => name !== '白');

export const FORMATS = ['文庫本', '小開本', '一般', '大開本'] as const;
export type Format = (typeof FORMATS)[number];
const HEIGHT: Record<Format, number> = { 文庫本: 198, 小開本: 208, 一般: 226, 大開本: 238 };

const MOTIFS = ['lines', 'pair', 'band', 'lines', 'none'] as const;
export type Motif = (typeof MOTIFS)[number];

export const TEXTURES = ['rocky-wall', 'dark-wall', 'subtle-grunge', 'old-wall', 'light-paper-fibers', 'snow', 'black-paper', 'mocha', 'crease'] as const;
export type Texture = (typeof TEXTURES)[number];

export interface SpineInput {
  title: string;
  spineTitle?: string;
  pages?: number;
  format?: Format;
  spineColor?: ColorName;
  coverColor?: ColorName;
}

export interface Spine {
  text: string;
  color: ColorName;
  fill: string;
  ink: string;
  motif: Motif;
  width: number;
  height: number;
  fontSize: number;
  lines: 1 | 2;
  upright: boolean;
  paint: Paint;
}

export function hash(text: string): number {
  let h = 0x811c9dc5;
  for (const ch of text) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 15;
  return h >>> 0;
}

export interface Paint {
  texture: Texture;
  opacity: number;
  offset: string;
  outline: string;
}

const LIGHT: readonly ColorName[] = ['骨白', '駝色', '暖灰'];

/** Hand-cut edges and a texture patch. The same seed always gives the same paint. */
export function paintOf(seed: string, color: ColorName, cut = 1.3): Paint {
  const h = hash(`${seed}/paint`);
  // On charcoal, "snow" is so soft that it reads as a grey gradient.
  const choices = color === '炭黑' ? TEXTURES.filter((t) => t !== 'snow') : TEXTURES;
  const jitter = (i: number) => ((hash(`${seed}/${i}`) % 100) / 100) * cut;
  const px = (n: number) => `${n.toFixed(1)}px`;
  const far = (n: number) => `calc(100% - ${px(n)})`;
  const points = [
    [px(jitter(0)), px(jitter(1))], ['50%', px(jitter(2))], [far(jitter(3)), px(jitter(4))],
    [far(jitter(5)), '35%'], [far(jitter(6)), '70%'], [far(jitter(7)), '100%'],
    [px(jitter(8)), '100%'], [px(jitter(9)), '65%'], [px(jitter(10)), '30%'],
  ];
  return {
    texture: choices[h % choices.length]!,
    opacity: color === '白' ? 0.12 : LIGHT.includes(color) ? 0.85 : color === '炭黑' ? 0.55 : 0.65,
    offset: `${-(h % 397)}px ${-((h >>> 9) % 389)}px`,
    outline: `polygon(${points.map((p) => p.join(' ')).join(',')})`,
  };
}

const TOP = 16;
const MOTIF_SPACE = 56;
const LEADING = 1.12;
const MIN_FONT = 14;
const MIN_FONT_TWO_LINES = 12;

/** Text length in em. Latin runs lie on their side and take about half the room, unless set upright. */
function lengthInEm(text: string, upright: boolean): number {
  let n = 0;
  for (const ch of text) n += !upright && /[\u0020-\u024f]/.test(ch) ? 0.56 : LEADING;
  return n;
}

export function spineOf(book: SpineInput): Spine {

  const h = hash(book.title);
  const color = book.spineColor ?? book.coverColor ?? AUTO_COLORS[h % AUTO_COLORS.length]!;
  const name = book.spineTitle ?? book.title;
  const upright = (name.match(/[A-Za-z0-9]+/g) ?? []).every((run) => run.length <= 2);
  const text = upright ? name.replace(/\s+/g, '') : name;

  let width = book.pages ? Math.round(Math.min(58, Math.max(42, 36 + book.pages / 31))) : 46;
  let height = HEIGHT[book.format ?? FORMATS[(h >>> 8) % FORMATS.length]!] + ((h >>> 24) % 9) - 4;
  let motif: Motif = MOTIFS[(h >>> 16) % MOTIFS.length]!;
  let lines: 1 | 2 = 1;

  const em = lengthInEm(text, upright);
  const biggest = Math.min(22.5, width * 0.45);
  const fit = (room: number) => Math.min(biggest, room / em);

  let fontSize = fit(height - TOP - MOTIF_SPACE);
  if (fontSize < 17) {
    motif = 'none';
    fontSize = fit(height - TOP * 2);
  }
  if (fontSize < MIN_FONT && !book.format) {
    height = HEIGHT.大開本;
    fontSize = fit(height - TOP * 2);
  }
  if (fontSize < MIN_FONT) {
    lines = 2;
    width = Math.max(width, 50);
    fontSize = Math.max(MIN_FONT_TWO_LINES, Math.min(16, ((height - TOP * 2) * 2) / (em + 2)));
  }

  const { fill, ink } = PALETTE[color];
  return { text, color, fill, ink, motif, width, height, fontSize: Math.round(fontSize * 10) / 10, lines, upright, paint: paintOf(book.title, color) };
}

type Rgb = [number, number, number];

export function hexToRgb(hex: string): Rgb {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
}

const linear = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);

export function toOklab([r8, g8, b8]: Rgb): Rgb {
  const [r, g, b] = [linear(r8), linear(g8), linear(b8)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export const NEUTRALS: readonly ColorName[] = ['骨白', '暖灰', '炭黑'];

/** Sorted by hue angle first, then lightness, so every cover colour has one home in a muted palette. */
export function nearestColor(rgb: Rgb): ColorName {
  const [l, a, b] = toOklab(rgb);
  const chroma = Math.hypot(a, b);
  const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  if (chroma < 0.035 || (l < 0.3 && chroma < 0.06)) return l > 0.86 ? '骨白' : l > 0.42 ? '暖灰' : '炭黑';
  if (hue >= 335 || hue < 15) return l > 0.58 ? '乾燥玫瑰' : hue >= 335 && hue < 355 ? '梅紫' : '磚紅';
  if (hue < 42) return l > 0.72 || (l > 0.6 && chroma < 0.1) ? '乾燥玫瑰' : l < 0.36 || (chroma < 0.09 && l < 0.6) ? '咖啡棕' : '磚紅';
  if (hue < 105) {
    if (l < (hue < 75 ? 0.55 : 0.5)) return '咖啡棕';
    if (l > 0.85 && chroma < 0.07) return '骨白';
    return chroma < 0.1 ? '駝色' : hue < 75 ? '陶土橘' : '赭黃';
  }
  if (hue < 138) return l > 0.87 && hue < 115 ? '赭黃' : '橄欖綠';
  if (hue < 200) return l > 0.75 && hue > 165 ? '霧藍' : '松綠';
  if (hue < 285) return l > 0.6 ? '霧藍' : '深藍';
  return '梅紫';
}

export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = hexToRgb(hex).map(linear) as Rgb;
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
