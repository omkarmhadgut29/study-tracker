import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api-response";
import { requireWriteAuth } from "@/lib/auth/pin";
import { engineeringCreateSchema } from "@/lib/validations/engineering";
import {
  createEngineeringNote,
  listEngineeringNotes,
} from "@/services/engineering.service";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const weekParam = sp.get("weekNumber");
    const needsRevParam = sp.get("needsRevision");

    const notes = await listEngineeringNotes({
      noteType: sp.get("noteType") ?? undefined,
      weekNumber: weekParam && weekParam !== "ALL" ? Number(weekParam) : undefined,
      needsRevision:
        needsRevParam === "true"
          ? true
          : needsRevParam === "false"
            ? false
            : undefined,
      q: sp.get("q") ?? undefined,
    });

    return ok(notes, { total: notes.length });
  } catch (error) {
    return fail(error, 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const authError = await requireWriteAuth();
    if (authError) return authError;

    const body: unknown = await req.json();
    const parsed = engineeringCreateSchema.parse(body);
    const created = await createEngineeringNote(parsed);
    return ok(created, null, 201);
  } catch (error) {
    return fail(error, 400);
  }
}
