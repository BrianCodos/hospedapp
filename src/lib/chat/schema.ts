import { z } from "zod";
const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().max(16000),
  quote: z.string().optional(),
  items: z.array(z.string()).optional(),
});
export const chatSchema = z.object({
  id: z.string().uuid(),
  title: z.string().max(16000),
  updatedAt: z.string().datetime(),
  messages: z.array(messageSchema).max(200),
});
export type ChatMessage = z.infer<typeof messageSchema>;
export type RecentChat = z.infer<typeof chatSchema>;
