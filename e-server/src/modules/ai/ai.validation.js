import { z } from "zod";

export const conversationParamsSchema = z
  .object({
    conversationId: z.string().uuid(),
  })
  .strict();

export const sendMessageSchema = z
  .object({
    message: z.string().trim().min(1).max(2000),
  })
  .strict();