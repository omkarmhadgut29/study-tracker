import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api-response";
import { requireWriteAuth } from "@/lib/auth/pin";
import { roadmapUpdateSchema } from "@/lib/validations/roadmap";
import { updateRoadmapWeek } from "@/services/dashboard.service";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ weekNumber: string }> }
) {
  try {
    const authError = await requireWriteAuth();
    if (authError) return authError;

    const { weekNumber } = await context.params;
    const weekNum = Number(weekNumber);
    if (!Number.isInteger(weekNum) || weekNum < 1 || weekNum > 12) {
      return fail("Invalid weekNumber (must be 1-12)", 400);
    }

    const body: unknown = await req.json();
    const parsed = roadmapUpdateSchema.parse(body);
    const updated = await updateRoadmapWeek(weekNum, parsed);
    return ok(updated);
  } catch (error) {
    return fail(error, 400);
  }
}
