import { z } from "zod";

export const createConversationSchema = z.object({
  participantId: z.string().min(1, "Select a user"),

  type: z.enum(["direct", "group"]),

  title: z.string().optional(),

  interviewId: z.string().optional(),
});

export const sendMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(5000, "Message is too long"),
});

export type CreateConversationFormValues = z.infer<
  typeof createConversationSchema
>;

export type SendMessageFormValues = z.infer<
  typeof sendMessageSchema
>;