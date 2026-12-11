import mongoose, { Schema, type Document, type Model } from "mongoose";

export type RoadmapPhase =
  | "Phase 1: Foundations"
  | "Phase 2: Scale & HLD"
  | "Phase 3: Closing";

export type RoadmapStatus = "Not Started" | "In Progress" | "Completed";

export interface IWeeklyRetrospective {
  topWins: string[];
  blockers: string;
  revisionCarryOver: string;
}

export interface IRoadmapWeek extends Document {
  weekNumber: number;
  phase: RoadmapPhase;
  startDate: Date;
  endDate: Date;
  dsaPatternFocus: string;
  backendSystemDesignFocus: string;
  sundayDeliverable: string;
  targetHours: number;
  loggedHours: number;
  status: RoadmapStatus;
  retrospective: IWeeklyRetrospective;
  createdAt: Date;
  updatedAt: Date;
}

const RoadmapWeekSchema = new Schema<IRoadmapWeek>(
  {
    weekNumber: { type: Number, required: true, unique: true, min: 1, max: 12, index: true },
    phase: {
      type: String,
      required: true,
      enum: ["Phase 1: Foundations", "Phase 2: Scale & HLD", "Phase 3: Closing"],
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    dsaPatternFocus: { type: String, required: true, trim: true },
    backendSystemDesignFocus: { type: String, required: true, trim: true },
    sundayDeliverable: { type: String, required: true, trim: true },
    targetHours: { type: Number, default: 17.5, min: 0 },
    loggedHours: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["Not Started", "In Progress", "Completed"],
      default: "Not Started",
    },
    retrospective: {
      topWins: { type: [String], default: [] },
      blockers: { type: String, default: "" },
      revisionCarryOver: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

RoadmapWeekSchema.index({ phase: 1, weekNumber: 1 });

export const RoadmapWeek: Model<IRoadmapWeek> =
  mongoose.models.RoadmapWeek ||
  mongoose.model<IRoadmapWeek>("RoadmapWeek", RoadmapWeekSchema);
