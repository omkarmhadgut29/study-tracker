import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ApplicationChannel =
  | "Referral"
  | "LinkedIn"
  | "Career Portal"
  | "Recruiter";

export type ApplicationStage =
  | "Shortlisted"
  | "Applied"
  | "OA"
  | "Tech Round 1"
  | "LLD/HLD Round"
  | "HM Round"
  | "Offer"
  | "Rejected";

export interface ICompanyApplication extends Document {
  companyName: string;
  tierOrCtcBand: string;
  roleTitle: string;
  appliedDate: Date;
  channel: ApplicationChannel;
  currentStage: ApplicationStage;
  feedbackAndNextStep: string;
  createdAt: Date;
  updatedAt: Date;
}

const CompanyApplicationSchema = new Schema<ICompanyApplication>(
  {
    companyName: { type: String, required: true, trim: true, index: true },
    tierOrCtcBand: { type: String, required: true, trim: true },
    roleTitle: { type: String, required: true, trim: true, default: "SDE-2 Full Stack" },
    appliedDate: { type: Date, required: true, default: () => new Date() },
    channel: {
      type: String,
      required: true,
      enum: ["Referral", "LinkedIn", "Career Portal", "Recruiter"],
    },
    currentStage: {
      type: String,
      required: true,
      enum: [
        "Shortlisted",
        "Applied",
        "OA",
        "Tech Round 1",
        "LLD/HLD Round",
        "HM Round",
        "Offer",
        "Rejected",
      ],
      default: "Shortlisted",
      index: true,
    },
    feedbackAndNextStep: { type: String, default: "" },
  },
  { timestamps: true }
);

CompanyApplicationSchema.index({ currentStage: 1, updatedAt: -1 });

export const CompanyApplication: Model<ICompanyApplication> =
  mongoose.models.CompanyApplication ||
  mongoose.model<ICompanyApplication>("CompanyApplication", CompanyApplicationSchema);

export type StarTheme =
  | "Ownership"
  | "Architecture"
  | "Incident/Debugging"
  | "Mentorship";

export interface IStarStory extends Document {
  title: string;
  theme: StarTheme;
  situation: string;
  task: string;
  action: string;
  resultMetrics: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const StarStorySchema = new Schema<IStarStory>(
  {
    title: { type: String, required: true, trim: true },
    theme: {
      type: String,
      required: true,
      enum: ["Ownership", "Architecture", "Incident/Debugging", "Mentorship"],
      index: true,
    },
    situation: { type: String, required: true },
    task: { type: String, required: true },
    action: { type: String, required: true },
    resultMetrics: { type: String, required: true },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const StarStory: Model<IStarStory> =
  mongoose.models.StarStory ||
  mongoose.model<IStarStory>("StarStory", StarStorySchema);
