
// import { z } from "zod";

// export const interviewSchema = z.object({
//   candidateId: z.string().min(1, "Select a candidate"),

//   applicationId: z.string().optional(),

//   title: z.string().min(3, "Title must contain at least 3 characters"),

//   description: z.string().optional(),

//   scheduledAt: z.string().min(1, "Select interview date and time"),

//   duration: z.number().min(5).max(300),

//   mode: z.enum(["online", "offline"]),

//   meetingLink: z.string().optional(),

//   location: z.string().optional(),
// }).superRefine((data, ctx) => {
//   if (data.mode === "online" && !data.meetingLink?.trim()) {
//     ctx.addIssue({
//       code: "custom",
//       path: ["meetingLink"],
//       message: "Meeting link is required for online interviews",
//     });
//   }

//   if (data.mode === "offline" && !data.location?.trim()) {
//     ctx.addIssue({
//       code: "custom",
//       path: ["location"],
//       message: "Location is required for offline interviews",
//     });
//   }
// });

// export const interviewRoundSchema = z.object({
//   title: z.string().min(3),
//   description: z.string().optional(),
//   roundNumber: z.number().int().min(1),
//   scheduledAt: z.string().optional(),
//   duration: z.number().min(5).max(300),
//   interviewerId: z.string().optional(),
// });

// export const interviewFeedbackSchema = z.object({
//   feedback: z.string().min(10, "Feedback must contain at least 10 characters"),
//   score: z.number().min(0).max(100),
// });

// export type InterviewFormValues = z.infer<typeof interviewSchema>;
// export type InterviewRoundFormValues = z.infer<typeof interviewRoundSchema>;
// export type InterviewFeedbackFormValues = z.infer<typeof interviewFeedbackSchema>;
import { z } from "zod";

export const interviewSchema = z.object({
  applicationId: z.string().min(1, "Select an application"),

  interviewerId: z.string().min(1, "Select an interviewer"),

  title: z.string().min(3, "Title must contain at least 3 characters"),

  interviewType: z.enum([
    "technical",
    "hr",
    "behavioral",
    "coding",
    "managerial",
    "final",
  ]),

  scheduledAt: z.string().min(1, "Select interview date and time"),

  duration: z.number()
    .int()
    .min(15, "Minimum duration is 15 minutes")
    .max(240, "Maximum duration is 240 minutes"),

  meetingLink: z.union([
    z.string().url("Enter a valid meeting URL"),
    z.literal(""),
  ]).optional(),

  notes: z.string().max(3000).optional(),
});

export type InterviewFormValues = z.infer<typeof interviewSchema>;