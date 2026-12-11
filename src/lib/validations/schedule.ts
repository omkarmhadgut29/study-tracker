import { z } from "zod";

export const scheduleCategorySchema = z.enum([
  "DSA",
  "LLD / Machine Coding",
  "HLD",
  "Core Stack",
  "Resume & Career",
  "Mock / Contest",
  "Revision & Review",
]);

export const scheduleStatusSchema = z.enum([
  "Pending",
  "In Progress",
  "Completed",
  "Skipped",
]);

export const scheduleCreateSchema = z.object({
  weekNumber: z.coerce.number().int().min(1).max(12),
  date: z.string().min(1, "Date is required"),
  dayName: z.string().min(1, "Day name is required"),
  timeWindow: z.string().min(1, "Time window is required"),
  category: scheduleCategorySchema,
  plannedHours: z.coerce.number().min(0).max(24),
  actualHours: z.coerce.number().min(0).max(24).default(0),
  exactTopic: z.string().min(1, "Topic is required"),
  actionItems: z.string().default(""),
  status: scheduleStatusSchema.default("Pending"),
  notes: z.string().default(""),
});

export const scheduleUpdateSchema = scheduleCreateSchema.partial();

export type ScheduleCreateInput = z.infer<typeof scheduleCreateSchema>;
export type ScheduleUpdateInput = z.infer<typeof scheduleUpdateSchema>;
