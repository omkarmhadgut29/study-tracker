import mongoose, { Schema, type Document, type Model } from "mongoose";

export type CompetencyPriority = "P0 - Critical" | "P1 - High" | "P2 - Medium";

export interface ISkillCompetency extends Document {
  pillarName: string;
  currentLevel: number;
  targetLevel: number;
  priority: CompetencyPriority;
  keyBenchmark: string;
  actionStatus: string;
  lastAuditedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SkillCompetencySchema = new Schema<ISkillCompetency>(
  {
    pillarName: { type: String, required: true, unique: true, trim: true },
    currentLevel: { type: Number, required: true, min: 1, max: 5 },
    targetLevel: { type: Number, required: true, min: 1, max: 5 },
    priority: {
      type: String,
      required: true,
      enum: ["P0 - Critical", "P1 - High", "P2 - Medium"],
    },
    keyBenchmark: { type: String, required: true, trim: true },
    actionStatus: { type: String, required: true, trim: true },
    lastAuditedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
);

SkillCompetencySchema.index({ priority: 1 });

export const SkillCompetency: Model<ISkillCompetency> =
  mongoose.models.SkillCompetency ||
  mongoose.model<ISkillCompetency>("SkillCompetency", SkillCompetencySchema);
