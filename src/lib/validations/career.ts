import { z } from "zod";

export const competencyUpdateSchema = z.object({
  currentLevel: z.coerce.number().int().min(1).max(5).optional(),
  targetLevel: z.coerce.number().int().min(1).max(5).optional(),
  priority: z.enum(["P0 - Critical", "P1 - High", "P2 - Medium"]).optional(),
  keyBenchmark: z.string().min(1).optional(),
  actionStatus: z.string().min(1).optional(),
});

export const companyChannelSchema = z.enum([
  "Referral",
  "LinkedIn",
  "Career Portal",
  "Recruiter",
]);

export const companyStageSchema = z.enum([
  "Shortlisted",
  "Applied",
  "OA",
  "Tech Round 1",
  "LLD/HLD Round",
  "HM Round",
  "Offer",
  "Rejected",
]);

export const companyCreateSchema = z.object({
  companyName: z.string().min(1, "Company name is required").trim(),
  tierOrCtcBand: z.string().min(1, "Tier / CTC band is required").trim(),
  roleTitle: z.string().min(1).default("SDE-2 Full Stack"),
  appliedDate: z.string().optional(),
  channel: companyChannelSchema,
  currentStage: companyStageSchema.default("Shortlisted"),
  feedbackAndNextStep: z.string().default(""),
});

export const companyUpdateSchema = companyCreateSchema.partial();

export const starThemeSchema = z.enum([
  "Ownership",
  "Architecture",
  "Incident/Debugging",
  "Mentorship",
]);

export const starCreateSchema = z.object({
  title: z.string().min(1, "Title is required").trim(),
  theme: starThemeSchema,
  situation: z.string().min(1, "Situation is required"),
  task: z.string().min(1, "Task is required"),
  action: z.string().min(1, "Action is required"),
  resultMetrics: z.string().min(1, "Result metrics are required"),
  tags: z.array(z.string()).default([]),
});

export const starUpdateSchema = starCreateSchema.partial();

export type CompetencyUpdateInput = z.infer<typeof competencyUpdateSchema>;
export type CompanyCreateInput = z.infer<typeof companyCreateSchema>;
export type CompanyUpdateInput = z.infer<typeof companyUpdateSchema>;
export type StarCreateInput = z.infer<typeof starCreateSchema>;
export type StarUpdateInput = z.infer<typeof starUpdateSchema>;
