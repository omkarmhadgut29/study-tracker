import { connectDB } from "@/lib/db/mongoose";
import { ScheduleTask } from "@/models/ScheduleTask";
import { RoadmapWeek } from "@/models/RoadmapWeek";
import type {
  ScheduleCreateInput,
  ScheduleUpdateInput,
} from "@/lib/validations/schedule";

async function syncRoadmapWeekLoggedHours(weekNumber: number): Promise<void> {
  const agg = await ScheduleTask.aggregate<{ total: number }>([
    { $match: { weekNumber } },
    { $group: { _id: null, total: { $sum: "$actualHours" } } },
  ]);
  const totalHours = Number((agg[0]?.total ?? 0).toFixed(2));
  await RoadmapWeek.updateOne(
    { weekNumber },
    { $set: { loggedHours: totalHours } }
  );
}

export async function listScheduleTasks(weekNumber?: number) {
  await connectDB();
  const filter = weekNumber ? { weekNumber } : {};
  return ScheduleTask.find(filter).sort({ weekNumber: 1, date: 1, _id: 1 }).lean();
}

export async function createScheduleTask(input: ScheduleCreateInput) {
  await connectDB();
  const task = await ScheduleTask.create({
    ...input,
    date: new Date(input.date),
  });
  await syncRoadmapWeekLoggedHours(task.weekNumber);
  return task.toObject();
}

export async function updateScheduleTask(
  id: string,
  input: ScheduleUpdateInput
) {
  await connectDB();
  const updatePayload: Record<string, unknown> = { ...input };
  if (input.date) {
    updatePayload.date = new Date(input.date);
  }

  const updated = await ScheduleTask.findByIdAndUpdate(
    id,
    { $set: updatePayload },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new Error("Schedule task not found");
  }

  await syncRoadmapWeekLoggedHours(updated.weekNumber);
  return updated;
}

export async function deleteScheduleTask(id: string) {
  await connectDB();
  const deleted = await ScheduleTask.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new Error("Schedule task not found");
  }
  await syncRoadmapWeekLoggedHours(deleted.weekNumber);
  return deleted;
}
