import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api-response";
import { requireWriteAuth } from "@/lib/auth/pin";
import { dsaCreateSchema } from "@/lib/validations/dsa";
import { createDsaProblem, listDsaProblems } from "@/services/dsa.service";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const weekParam = sp.get("weekNumber");
    const needsRevParam = sp.get("needsRevision");

    const items = await listDsaProblems({
      q: sp.get("q") ?? undefined,
      weekNumber: weekParam && weekParam !== "ALL" ? Number(weekParam) : undefined,
      primaryPattern: sp.get("primaryPattern") ?? undefined,
      difficulty: sp.get("difficulty") ?? undefined,
      solveStatus: sp.get("solveStatus") ?? undefined,
      needsRevision:
        needsRevParam === "true"
          ? true
          : needsRevParam === "false"
            ? false
            : undefined,
    });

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
    const parsed = dsaCreateSchema.parse(body);
    const created = await createDsaProblem(parsed);
    return ok(created, null, 201);
  } catch (error) {
    return fail(error, 400);
  }
}
