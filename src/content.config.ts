import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

/*
  Every entry on the site is one JSON file in src/content/<collection>/.
  The schema below checks each file when the site builds. A mistake in an
  entry (missing title, bad date, broken link) stops the build, so the
  live site never breaks.
*/

const projects = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(), // one line: what kind of project it is
    order: z.number(), // lower number shows first
    displayDate: z.string().optional(), // e.g. "Sep 2026"
    groups: z.array(z.enum(['ai', 'web', 'systems'])), // used by the filter buttons
    badge: z.string().optional(), // e.g. "Top 10, Yukthi Manthan 2.0"
    summary: z.string(), // 1-2 sentences, always visible
    highlights: z.array(z.string()), // bullet points shown when expanded
    tech: z.array(z.string()),
    repo: z.string().url().optional(),
    live: z.string().url().optional(),
  }),
});

const achievements = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/achievements' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(), // used for sorting, newest first
    displayDate: z.string().optional(), // shown instead of the date if set
    issuer: z.string().optional(),
    description: z.string().optional(),
    category: z.enum(['award', 'competition', 'leadership', 'certification']),
    featured: z.boolean().default(false), // featured entries show larger, first
    link: z.string().url().optional(), // proof or certificate link
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date().optional(), // leave out if unknown; shows last
    displayDate: z.string().optional(),
    role: z.string(),
    description: z.string(),
    result: z.string().optional(), // e.g. "Top 100"
    link: z.string().url().optional(),
  }),
});

export const collections = { projects, achievements, events };
