import { z } from "zod";

export const roadmapPhaseSchema = z.enum([
  "Phase 1: Foundations",
  "Phase 2: Scale & HLD",
  "Phase 3: Closing",
]);

export const roadmapStatusSchema = z.enum([
  "Not Started",
  "In Progress",
  "Completed",
]);

export const roadmapUpdateSchema = z.object({
  status: roadmapStatusSchema.optional(),
  loggedHours: z.coerce.number().min(0).max(200).optional(),
  targetHours: z.coerce.number().min(0).max(200).optional(),
  dsaPatternFocus: z.string().min(1).optional(),
  backendSystemDesignFocus: z.string().min(1).optional(),
  sundayDeliverable: z.string().min(1).optional(),
  retrospective: z
    .object({
      topWins: z.array(z.string()),
      blockers: z.string(),
      revisionCarryOver: z.string(),
    })
    .optional(),
});

export type RoadmapUpdateInput = z.infer<typeof roadmapUpdateSchema>;
