import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ScheduleCategory =
  | "DSA"
  | "LLD / Machine Coding"
  | "HLD"
  | "Core Stack"
  | "Resume & Career"
  | "Mock / Contest"
  | "Revision & Review";

export type ScheduleTaskStatus = "Pending" | "In Progress" | "Completed" | "Skipped";

export interface IScheduleTask extends Document {
  weekNumber: number;
  date: Date;
  dayName: string;
  timeWindow: string;
  category: ScheduleCategory;
  plannedHours: number;
  actualHours: number;
  exactTopic: string;
  actionItems: string;
  status: ScheduleTaskStatus;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const ScheduleTaskSchema = new Schema<IScheduleTask>(
  {
    weekNumber: { type: Number, required: true, min: 1, max: 12, index: true },
    date: { type: Date, required: true, index: true },
    dayName: { type: String, required: true, trim: true },
    timeWindow: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        "DSA",
        "LLD / Machine Coding",
        "HLD",
        "Core Stack",
        "Resume & Career",
        "Mock / Contest",
        "Revision & Review",
      ],
    },
    plannedHours: { type: Number, required: true, min: 0 },
    actualHours: { type: Number, default: 0, min: 0 },
    exactTopic: { type: String, required: true, trim: true },
    actionItems: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed", "Skipped"],
      default: "Pending",
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

ScheduleTaskSchema.index({ weekNumber: 1, date: 1 });
ScheduleTaskSchema.index({ weekNumber: 1, status: 1 });

export const ScheduleTask: Model<IScheduleTask> =
  mongoose.models.ScheduleTask ||
  mongoose.model<IScheduleTask>("ScheduleTask", ScheduleTaskSchema);
