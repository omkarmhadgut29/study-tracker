import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api-response";
import { requireWriteAuth } from "@/lib/auth/pin";
import { companyUpdateSchema } from "@/lib/validations/career";
import { deleteCompany, updateCompany } from "@/services/career.service";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authError = await requireWriteAuth();
    if (authError) return authError;

    const { id } = await context.params;
    const body: unknown = await req.json();
    const parsed = companyUpdateSchema.parse(body);
    const updated = await updateCompany(id, parsed);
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
    const deleted = await deleteCompany(id);
    return ok(deleted);
  } catch (error) {
    return fail(error, 400);
  }
}
