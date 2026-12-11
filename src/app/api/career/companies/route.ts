import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api-response";
import { requireWriteAuth } from "@/lib/auth/pin";
import { companyCreateSchema } from "@/lib/validations/career";
import { createCompany, listCompanies } from "@/services/career.service";

export async function GET(req: NextRequest) {
  try {
    const stage = req.nextUrl.searchParams.get("stage") ?? undefined;
    const items = await listCompanies(stage);
    return ok(items, { total: items.length });
  } catch (error) {
    return fail(error, 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const authError = await requireWriteAuth();
    if (authError) return authError;

    const body: unknown = await req.json();
    const parsed = companyCreateSchema.parse(body);
    const created = await createCompany(parsed);
    return ok(created, null, 201);
  } catch (error) {
    return fail(error, 400);
  }
}
