import type { ImageMetadata } from 'astro';
import config from '../data/objects.json';
import type { Book } from './books';
import { pickObjects } from './pick-object';

type Files = Record<string, ImageMetadata>;
const byName = (files: Files) => new Map(Object.entries(files).map(([path, image]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), image]));

const covers = byName(import.meta.glob<ImageMetadata>('../assets/covers/*.jpg', { eager: true, import: 'default' }));
const objects = byName(import.meta.glob<ImageMetadata>('../assets/objects/*.{webp,png}', { eager: true, import: 'default' }));

export interface ShelfObject {
  src: string;
  width: number;
  height: number;
  hanging: boolean;
}

export const coverOf = (book: Book) => covers.get(book.id);

/** Object files are drawn at twice their size on the page. */
function toObject(name: string, scale = 1): ShelfObject {
  const image = objects.get(name);
  if (!image) throw new Error(`沒有「${name}」這個小物。現有：${[...objects.keys()].join('、')}`);
  return { src: image.src, width: Math.round((image.width / 2) * scale), height: Math.round((image.height / 2) * scale), hanging: config.hanging.includes(name) };
}

export const homeLamp = () => toObject(config.lamp);

export function homeObjects(): ShelfObject[] {
  const scales: Record<string, number> = config.homeScale;
  return config.home.map((name) => toObject(name, scales[name]));
}

export function objectsOf(book: Book): ShelfObject[] {
  const standing = [...objects.keys()].filter((name) => !config.hanging.includes(name));
  return pickObjects({ id: book.id, object: book.data.object }, standing).map((name) => toObject(name));
}
