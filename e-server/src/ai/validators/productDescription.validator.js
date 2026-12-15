import { z } from "zod";

export const productDescriptionOutputSchema = z
  .object({
    intro: z.string().trim().min(1).max(300),
    highlights: z.array(z.string().trim().min(1).max(150)).max(4),
  })
  .strict();

export const productDescriptionResponseSchema = {
  type: "object",
  properties: {
    intro: { type: "string" },
    highlights: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: ["intro", "highlights"],
  additionalProperties: false,
};
