import { connectDB } from "@/lib/db/mongoose";
import { EngineeringNote } from "@/models/EngineeringNote";
import type {
  EngineeringCreateInput,
  EngineeringUpdateInput,
} from "@/lib/validations/engineering";

export interface EngineeringFilterParams {
  noteType?: string;
  weekNumber?: number;
  needsRevision?: boolean;
  q?: string;
}

export async function listEngineeringNotes(
  filters: EngineeringFilterParams = {}
) {
  await connectDB();
  const query: Record<string, unknown> = {};

  if (filters.noteType && filters.noteType !== "ALL") {
    query.noteType = filters.noteType;
  }
  if (filters.weekNumber) {
    query.weekNumber = filters.weekNumber;
  }
  if (filters.needsRevision !== undefined) {
    query.needsRevision = filters.needsRevision;
  }
  if (filters.q && filters.q.trim().length > 0) {
    const regex = new RegExp(filters.q.trim(), "i");
    query.$or = [
      { title: regex },
      { stackPillar: regex },
      { oneMinuteSummary: regex },
      { architectureAndPatterns: regex },
    ];
  }

  return EngineeringNote.find(query)
    .sort({ weekNumber: 1, updatedAt: -1 })
    .lean();
}

export async function createEngineeringNote(input: EngineeringCreateInput) {
  await connectDB();
  const doc = await EngineeringNote.create(input);
  return doc.toObject();
}

export async function updateEngineeringNote(
  id: string,
  input: EngineeringUpdateInput
) {
  await connectDB();
  const updated = await EngineeringNote.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new Error("Engineering note not found");
  }
  return updated;
}

export async function deleteEngineeringNote(id: string) {
  await connectDB();
  const deleted = await EngineeringNote.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new Error("Engineering note not found");
  }
  return deleted;
}
