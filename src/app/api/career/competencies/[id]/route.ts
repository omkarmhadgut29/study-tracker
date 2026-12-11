import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api-response";
import { requireWriteAuth } from "@/lib/auth/pin";
import { competencyUpdateSchema } from "@/lib/validations/career";
import { updateCompetency } from "@/services/career.service";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authError = await requireWriteAuth();
    if (authError) return authError;

    const { id } = await context.params;
    const body: unknown = await req.json();
    const parsed = competencyUpdateSchema.parse(body);
    const updated = await updateCompetency(id, parsed);
    return ok(updated);
  } catch (error) {
    return fail(error, 400);
  }
}
