import * as z from "zod";

export const collectionSchema = z.object({
  name: z.string().min(1, "Name is required").max(50, "Name is too long"),
  description: z.string().max(200, "Description is too long").optional(),
  color: z.object({
    hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    opacity: z.number().min(0).max(100),
  }),
});

export type CollectionFormValues = z.infer<typeof collectionSchema>;
