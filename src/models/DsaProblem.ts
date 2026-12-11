import mongoose, { Schema, type Document, type Model } from "mongoose";

export type DsaDifficulty = "Easy" | "Medium" | "Hard";
export type DsaSolveStatus =
  | "Yes (Optimal)"
  | "Yes (Brute)"
  | "Needed Hint"
  | "Looked Up";

export interface IDsaProblem extends Document {
  problemCode: string;
  title: string;
  problemUrl?: string;
  weekNumber: number;
  solvedDate: Date;
  timeSlot: string;
  primaryPattern: string;
  subTags: string[];
  difficulty: DsaDifficulty;
  solveStatus: DsaSolveStatus;
  timeTakenMinutes: number;
  hoursSpent: number;
  timeComplexity: string;
  spaceComplexity: string;
  problemSummary: string;
  bruteForceIdea: string;
  triggerSignal: string;
  optimalMethodSteps: string;
  solutionCode: string;
  codeLanguage: string;
  mistakesAndPitfalls: string;
  followUpVariations: string;
  needsRevision: boolean;
  nextRevisionDate?: Date;
  revisionCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const DsaProblemSchema = new Schema<IDsaProblem>(
  {
    problemCode: { type: String, required: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    problemUrl: { type: String, trim: true, default: "" },
    weekNumber: { type: Number, required: true, min: 1, max: 12, index: true },
    solvedDate: { type: Date, required: true, index: true },
    timeSlot: { type: String, default: "07:00 AM", trim: true },
    primaryPattern: { type: String, required: true, trim: true, index: true },
    subTags: { type: [String], default: [] },
    difficulty: {
      type: String,
      required: true,
      enum: ["Easy", "Medium", "Hard"],
    },
    solveStatus: {
      type: String,
      required: true,
      enum: ["Yes (Optimal)", "Yes (Brute)", "Needed Hint", "Looked Up"],
    },
    timeTakenMinutes: { type: Number, required: true, min: 0 },
    hoursSpent: { type: Number, required: true, min: 0 },
    timeComplexity: { type: String, required: true, trim: true },
    spaceComplexity: { type: String, required: true, trim: true },
    problemSummary: { type: String, default: "" },
    bruteForceIdea: { type: String, default: "" },
    triggerSignal: { type: String, required: true, trim: true },
    optimalMethodSteps: { type: String, default: "" },
    solutionCode: { type: String, default: "" },
    codeLanguage: { type: String, default: "typescript" },
    mistakesAndPitfalls: { type: String, default: "" },
    followUpVariations: { type: String, default: "" },
    needsRevision: { type: Boolean, default: false, index: true },
    nextRevisionDate: { type: Date, index: true },
    revisionCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

DsaProblemSchema.index({ needsRevision: 1, nextRevisionDate: 1 });
DsaProblemSchema.index({ primaryPattern: 1, difficulty: 1 });
DsaProblemSchema.index({ weekNumber: 1, solvedDate: -1 });

export const DsaProblem: Model<IDsaProblem> =
  mongoose.models.DsaProblem ||
  mongoose.model<IDsaProblem>("DsaProblem", DsaProblemSchema);
