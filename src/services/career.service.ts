import { connectDB } from "@/lib/db/mongoose";
import { SkillCompetency } from "@/models/SkillCompetency";
import {
  CompanyApplication,
  StarStory,
  type ApplicationStage,
  type StarTheme,
} from "@/models/CareerTracker";
import type {
  CompanyCreateInput,
  CompanyUpdateInput,
  CompetencyUpdateInput,
  StarCreateInput,
  StarUpdateInput,
} from "@/lib/validations/career";

export async function listCompetencies() {
  await connectDB();
  return SkillCompetency.find().sort({ priority: 1, pillarName: 1 }).lean();
}

export async function updateCompetency(
  id: string,
  input: CompetencyUpdateInput
) {
  await connectDB();
  const updated = await SkillCompetency.findByIdAndUpdate(
    id,
    { $set: { ...input, lastAuditedAt: new Date() } },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new Error("Skill competency not found");
  }
  return updated;
}

export async function listCompanies(stage?: string) {
  await connectDB();
  const filter =
    stage && stage !== "ALL"
      ? { currentStage: stage as ApplicationStage }
      : {};
  return CompanyApplication.find(filter).sort({ updatedAt: -1 }).lean();
}

export async function createCompany(input: CompanyCreateInput) {
  await connectDB();
  const doc = await CompanyApplication.create({
    ...input,
    appliedDate: input.appliedDate ? new Date(input.appliedDate) : new Date(),
  });
  return doc.toObject();
}

export async function updateCompany(id: string, input: CompanyUpdateInput) {
  await connectDB();
  const payload: Record<string, unknown> = { ...input };
  if (input.appliedDate) {
    payload.appliedDate = new Date(input.appliedDate);
  }
  const updated = await CompanyApplication.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new Error("Company application not found");
  }
  return updated;
}

export async function deleteCompany(id: string) {
  await connectDB();
  const deleted = await CompanyApplication.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new Error("Company application not found");
  }
  return deleted;
}

export async function listStarStories(theme?: string) {
  await connectDB();
  const filter =
    theme && theme !== "ALL" ? { theme: theme as StarTheme } : {};
  return StarStory.find(filter).sort({ updatedAt: -1 }).lean();
}

export async function createStarStory(input: StarCreateInput) {
  await connectDB();
  const doc = await StarStory.create(input);
  return doc.toObject();
}

export async function updateStarStory(id: string, input: StarUpdateInput) {
  await connectDB();
  const updated = await StarStory.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new Error("STAR story not found");
  }
  return updated;
}

export async function deleteStarStory(id: string) {
  await connectDB();
  const deleted = await StarStory.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new Error("STAR story not found");
  }
  return deleted;
}
