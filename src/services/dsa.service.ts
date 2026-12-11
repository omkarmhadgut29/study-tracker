import { connectDB } from "@/lib/db/mongoose";
import { DsaProblem } from "@/models/DsaProblem";
import type { DsaCreateInput, DsaUpdateInput } from "@/lib/validations/dsa";

export interface DsaFilterParams {
  q?: string;
  weekNumber?: number;
  primaryPattern?: string;
  difficulty?: string;
  solveStatus?: string;
  needsRevision?: boolean;
}

export async function listDsaProblems(filters: DsaFilterParams = {}) {
  await connectDB();
  const query: Record<string, unknown> = {};

  if (filters.weekNumber) {
    query.weekNumber = filters.weekNumber;
  }
  if (filters.primaryPattern && filters.primaryPattern !== "ALL") {
    query.primaryPattern = filters.primaryPattern;
  }
  if (filters.difficulty && filters.difficulty !== "ALL") {
    query.difficulty = filters.difficulty;
  }
  if (filters.solveStatus && filters.solveStatus !== "ALL") {
    query.solveStatus = filters.solveStatus;
  }
  if (filters.needsRevision !== undefined) {
    query.needsRevision = filters.needsRevision;
  }
  if (filters.q && filters.q.trim().length > 0) {
    const regex = new RegExp(filters.q.trim(), "i");
    query.$or = [
      { problemCode: regex },
      { title: regex },
      { triggerSignal: regex },
      { primaryPattern: regex },
      { subTags: regex },
    ];
  }

  return DsaProblem.find(query)
    .sort({ solvedDate: -1, createdAt: -1 })
    .lean();
}

export async function createDsaProblem(input: DsaCreateInput) {
  await connectDB();
  const doc = await DsaProblem.create({
    ...input,
    solvedDate: new Date(input.solvedDate),
    nextRevisionDate: input.nextRevisionDate
      ? new Date(input.nextRevisionDate)
      : undefined,
  });
  return doc.toObject();
}

export async function updateDsaProblem(id: string, input: DsaUpdateInput) {
  await connectDB();
  const existing = await DsaProblem.findById(id);
  if (!existing) {
    throw new Error("DSA problem not found");
  }

  const { markReSolved, scheduleNextDays, ...rest } = input;
  const updateData: Record<string, unknown> = { ...rest };

  if (rest.solvedDate) {
    updateData.solvedDate = new Date(rest.solvedDate);
  }
  if (rest.nextRevisionDate !== undefined) {
    updateData.nextRevisionDate = rest.nextRevisionDate
      ? new Date(rest.nextRevisionDate)
      : null;
  }

  if (markReSolved) {
    updateData.revisionCount = (existing.revisionCount || 0) + 1;
    if (scheduleNextDays && scheduleNextDays > 0) {
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + scheduleNextDays);
      updateData.needsRevision = true;
      updateData.nextRevisionDate = nextDate;
    } else {
      updateData.needsRevision = false;
      updateData.nextRevisionDate = null;
    }
  }

  const updated = await DsaProblem.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  ).lean();

  return updated;
}

export async function deleteDsaProblem(id: string) {
  await connectDB();
  const deleted = await DsaProblem.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new Error("DSA problem not found");
  }
  return deleted;
}
