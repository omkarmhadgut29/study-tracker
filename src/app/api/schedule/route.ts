import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api-response";
import { requireWriteAuth } from "@/lib/auth/pin";
import { scheduleCreateSchema } from "@/lib/validations/schedule";
import {
  createScheduleTask,
  listScheduleTasks,
} from "@/services/schedule.service";

export async function GET(req: NextRequest) {
  try {
    const weekParam = req.nextUrl.searchParams.get("weekNumber");
    const weekNumber = weekParam ? Number(weekParam) : undefined;
    const tasks = await listScheduleTasks(
      weekNumber && !Number.isNaN(weekNumber) ? weekNumber : undefined
    );
    return ok(tasks, { total: tasks.length });
  } catch (error) {
    return fail(error, 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const authError = await requireWriteAuth();
    if (authError) return authError;

    const body: unknown = await req.json();
    const parsed = scheduleCreateSchema.parse(body);
    const created = await createScheduleTask(parsed);
    return ok(created, null, 201);
  } catch (error) {
    return fail(error, 400);
  }
}
