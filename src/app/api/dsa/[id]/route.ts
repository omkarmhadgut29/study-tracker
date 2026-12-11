import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api-response";
import { requireWriteAuth } from "@/lib/auth/pin";
import { dsaUpdateSchema } from "@/lib/validations/dsa";
import { deleteDsaProblem, updateDsaProblem } from "@/services/dsa.service";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authError = await requireWriteAuth();
    if (authError) return authError;

    const { id } = await context.params;
    const body: unknown = await req.json();
    const parsed = dsaUpdateSchema.parse(body);
    const updated = await updateDsaProblem(id, parsed);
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
    const deleted = await deleteDsaProblem(id);
    return ok(deleted);
  } catch (error) {
    return fail(error, 400);
  }
}
