import sharp from 'sharp';
import { nearestColor, NEUTRALS, type ColorName } from '../src/lib/spine.ts';

const ENOUGH = 0.1;

/** The largest real colour of a cover, if it fills enough of it. Otherwise the largest of white, grey and black. */
export async function coverColor(file: string | Buffer): Promise<ColorName> {
  const { data } = await sharp(file)
    .rotate()
    .flatten({ background: '#ffffff' })
    .toColourspace('srgb')
    .resize(64, 64, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const votes = new Map<ColorName, number>();
  for (let i = 0; i < data.length; i += 3) {
    const name = nearestColor([data[i]!, data[i + 1]!, data[i + 2]!]);
    votes.set(name, (votes.get(name) ?? 0) + 1);
  }
  const ranked = [...votes].sort((x, y) => y[1] - x[1]);
  const pixels = data.length / 3;
  const real = ranked.find(([name, n]) => !NEUTRALS.includes(name) && n / pixels >= ENOUGH);
  return (real ?? ranked.find(([name]) => NEUTRALS.includes(name)) ?? ranked[0]!)[0];
}
