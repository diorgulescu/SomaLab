import { defineCollection, z } from 'astro:content';

const lessonsCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    moduleNumber: z.number().int().min(0).max(12),
    badge: z.string().optional(),
    ancCompetency: z.string(),
    estimatedMinutes: z.number().int().positive(),
    quizId: z.string(),
    muscles3D: z.array(z.string()),
    bones3D: z.array(z.string()),
    references: z.array(z.string()),
  }),
});

export const collections = {
  lessons: lessonsCollection,
};
