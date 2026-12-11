import { z } from "zod";

export const engineeringNoteTypeSchema = z.enum(["LLD", "HLD", "CORE_STACK"]);

export const interviewQaItemSchema = z.object({
  question: z.string().min(1, "Question is required").trim(),
  answer: z.string().min(1, "Answer is required").trim(),
});

export const engineeringCreateSchema = z.object({
  noteType: engineeringNoteTypeSchema,
  weekNumber: z.coerce.number().int().min(1).max(12),
  title: z.string().min(1, "Title is required").trim(),
  stackPillar: z.string().min(1, "Stack pillar is required").trim(),
  githubRepoUrl: z.string().trim().optional().default(""),
  oneMinuteSummary: z.string().min(1, "1-minute summary is required").trim(),
  requirementsOrScale: z.string().default(""),
  architectureAndPatterns: z.string().default(""),
  tradeOffsAndEdgeCases: z.string().default(""),
  codeOrDiagramSnippet: z.string().default(""),
  interviewQaCheck: z.array(interviewQaItemSchema).default([]),
  needsRevision: z.boolean().default(false),
});

export const engineeringUpdateSchema = engineeringCreateSchema.partial();

export type EngineeringCreateInput = z.infer<typeof engineeringCreateSchema>;
export type EngineeringUpdateInput = z.infer<typeof engineeringUpdateSchema>;
