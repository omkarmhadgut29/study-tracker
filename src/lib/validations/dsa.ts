import { z } from "zod";

export const dsaDifficultySchema = z.enum(["Easy", "Medium", "Hard"]);
export const dsaSolveStatusSchema = z.enum([
  "Yes (Optimal)",
  "Yes (Brute)",
  "Needed Hint",
  "Looked Up",
]);

export const dsaCreateSchema = z.object({
  problemCode: z.string().min(1, "Problem code is required").trim(),
  title: z.string().min(1, "Title is required").trim(),
  problemUrl: z.string().trim().optional().default(""),
  weekNumber: z.coerce.number().int().min(1).max(12),
  solvedDate: z.string().min(1, "Solved date is required"),
  timeSlot: z.string().trim().default("07:00 AM"),
  primaryPattern: z.string().min(1, "Primary pattern is required").trim(),
  subTags: z.array(z.string()).default([]),
  difficulty: dsaDifficultySchema,
  solveStatus: dsaSolveStatusSchema,
  timeTakenMinutes: z.coerce.number().min(0).max(600),
  hoursSpent: z.coerce.number().min(0).max(24),
  timeComplexity: z.string().min(1, "Time complexity is required").trim(),
  spaceComplexity: z.string().min(1, "Space complexity is required").trim(),
  problemSummary: z.string().default(""),
  bruteForceIdea: z.string().default(""),
  triggerSignal: z.string().min(1, "Trigger signal is required").trim(),
  optimalMethodSteps: z.string().default(""),
  solutionCode: z.string().default(""),
  codeLanguage: z.string().default("typescript"),
  mistakesAndPitfalls: z.string().default(""),
  followUpVariations: z.string().default(""),
  needsRevision: z.boolean().default(false),
  nextRevisionDate: z.string().optional().nullable(),
  revisionCount: z.coerce.number().int().min(0).default(0),
});

export const dsaUpdateSchema = dsaCreateSchema.partial().extend({
  markReSolved: z.boolean().optional(),
  scheduleNextDays: z.coerce.number().int().min(0).max(90).optional(),
});

export type DsaCreateInput = z.infer<typeof dsaCreateSchema>;
export type DsaUpdateInput = z.infer<typeof dsaUpdateSchema>;
