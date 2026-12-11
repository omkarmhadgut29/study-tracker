import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api-response";
import { requireWriteAuth } from "@/lib/auth/pin";
import { scheduleUpdateSchema } from "@/lib/validations/schedule";
import {
  deleteScheduleTask,
  updateScheduleTask,
} from "@/services/schedule.service";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authError = await requireWriteAuth();
    if (authError) return authError;

    const { id } = await context.params;
    const body: unknown = await req.json();
    const parsed = scheduleUpdateSchema.parse(body);
    const updated = await updateScheduleTask(id, parsed);
    return ok(updated);
  } catch (error) {
    return fail(error, 400);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authError = await requireWriteAuth();
    if (authError) return authError;

    const { id } = await context.params;
    const deleted = await deleteScheduleTask(id);
    return ok(deleted);
  } catch (error) {
    return fail(error, 400);
  }
}
