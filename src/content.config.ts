import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const achievements = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/achievements' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string(),
    category: z.string().optional(),
    link: z.string().url().optional(),
    image: z.string().optional(),
  }),
});

export const collections = { achievements };