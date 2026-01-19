import { z } from "zod";

export const sendRequestSchema = z.object({
  userId: z.string().uuid(),
});

export const idParamSchema = z.object({
  id: z.string().uuid(),
});
