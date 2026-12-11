import mongoose, { Schema, type Document, type Model } from "mongoose";

export type EngineeringNoteType = "LLD" | "HLD" | "CORE_STACK";

export interface IInterviewQaItem {
  question: string;
  answer: string;
}

export interface IEngineeringNote extends Document {
  noteType: EngineeringNoteType;
  weekNumber: number;
  title: string;
  stackPillar: string;
  githubRepoUrl?: string;
  oneMinuteSummary: string;
  requirementsOrScale: string;
  architectureAndPatterns: string;
  tradeOffsAndEdgeCases: string;
  codeOrDiagramSnippet: string;
  interviewQaCheck: IInterviewQaItem[];
  needsRevision: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const InterviewQaSchema = new Schema<IInterviewQaItem>(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const EngineeringNoteSchema = new Schema<IEngineeringNote>(
  {
    noteType: {
      type: String,
      required: true,
      enum: ["LLD", "HLD", "CORE_STACK"],
      index: true,
    },
    weekNumber: { type: Number, required: true, min: 1, max: 12, index: true },
    title: { type: String, required: true, trim: true },
    stackPillar: { type: String, required: true, trim: true, index: true },
    githubRepoUrl: { type: String, trim: true, default: "" },
    oneMinuteSummary: { type: String, required: true, trim: true },
    requirementsOrScale: { type: String, default: "" },
    architectureAndPatterns: { type: String, default: "" },
    tradeOffsAndEdgeCases: { type: String, default: "" },
    codeOrDiagramSnippet: { type: String, default: "" },
    interviewQaCheck: { type: [InterviewQaSchema], default: [] },
    needsRevision: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

EngineeringNoteSchema.index({ noteType: 1, weekNumber: 1 });
EngineeringNoteSchema.index({ needsRevision: 1, updatedAt: -1 });

export const EngineeringNote: Model<IEngineeringNote> =
  mongoose.models.EngineeringNote ||
  mongoose.model<IEngineeringNote>("EngineeringNote", EngineeringNoteSchema);
