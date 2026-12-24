import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import categories from './data/categories.json';
import subcategories from './data/subcategories.json';
import { readDate } from './lib/read-date';
import { COLOR_NAMES, FORMATS } from './lib/spine';

const text = z.string().trim().min(1);

const books = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/books' }),
  schema: z.strictObject({
    title: text,
    spineTitle: text.optional(),
    author: text,
    translator: text.optional(),
    publisher: text.optional(),
    year: z.number().int().min(1000).max(2100).optional(),
    category: z.enum(categories as [string, ...string[]]),
    subcategory: text.optional(),
    tags: z.array(text).default([]).refine((t) => new Set(t).size === t.length, '標籤重複了'),
    pages: z.number().int().positive().optional(),
    format: z.enum(FORMATS).optional(),
    spineColor: z.enum(COLOR_NAMES).optional(),
    coverColor: z.enum(COLOR_NAMES).optional(),
    object: text.optional(),
    passages: z.array(z.strictObject({ text, page: z.number().int().positive().optional() })).default([]),
    finished: z
      .union([z.number(), z.string(), z.date()])
      .refine((v) => readDate(v) !== null, '閱讀日期要寫成 2024、2024-05 或 2024-05-03')
      .transform((v) => readDate(v)!)
      .nullish(),
    reread: z.boolean().default(false),
    sample: z.boolean().default(false),
  }).refine((b) => !b.subcategory || (subcategories as Record<string, string[]>)[b.category]?.includes(b.subcategory), '這個分類底下沒有這個小分類'),
});

export const collections = { books };
