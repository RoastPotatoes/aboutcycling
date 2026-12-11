import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().optional(),
    gpxFile: z.string().optional()
  }),
});

const bikes = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/bikes" }),
  schema: z.object({
    title: z.string(),
    description: z.string()
  }),
});

const updates = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/updates" }),
  schema: z.object({
    date: z.coerce.date(),
    title: z.string(),
    description: z.string().optional(),
    bikeSlug: z.string(), // Add bikeSlug to link each update to a specific bike
  }),
});


const events = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/events" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().optional(),
    eventURL: z.string().optional(),
    kilometers: z.number().optional(),  // Optional number field for kilometers
    gpxFile: z.string().optional()
  }),
});

export const collections = { blog, bikes, events , updates};
