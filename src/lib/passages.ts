/** 「加布列．賈西亞．馬奎斯」 → 「馬奎斯」. Names without the dot are kept whole. */
export const shortAuthor = (author: string) =>
  author.split('、').map((name) => name.split(/[．·・‧]/).at(-1)!.trim()).join('、');

export interface Flow {
  /** Empty lines before each passage. */
  gaps: number[];
  pages: number;
}

/** Leaves one empty line between passages, and starts a new page when a passage only fits whole on the next one. */
export function flowPassages(lines: number[], perPage: number): Flow {
  let at = 0;
  const gaps = lines.map((size) => {
    const used = at % perPage;
    const room = perPage - used;
    const gap = used === 0 ? 0 : 1 + size > room && (size <= perPage || room < 4) ? room : 1;
    at += gap + size;
    return gap;
  });
  return { gaps, pages: Math.max(1, Math.ceil(at / perPage)) };
}

/** Right-bound, read right to left. Spread 0 has the inside of the cover on its right, so its text is on the left only. */
export function pagesOn(spread: number, single: boolean): { left: number; right?: number } {
  if (single || spread === 0) return { left: spread };
  return { right: spread * 2 - 1, left: spread * 2 };
}

export const spreadCount = (pages: number, single: boolean) => (single ? pages : 1 + Math.ceil((pages - 1) / 2));
