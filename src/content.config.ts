import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),          // one line, used on the home index and as the meta description
    area: z.string(),             // e.g. Sensor fusion
    stack: z.array(z.string()),
    context: z.string(),          // honest origin: coursework, MSc module, personal tool
    repo: z.string().url().optional(),
    order: z.number(),
    cover: z.string().default(""), // path under /public, empty for none
    coverAlt: z.string().default(""),
    coverKind: z.enum(['image', 'video']).default('image'),
    published: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects };
