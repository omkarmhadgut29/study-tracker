import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api-response";
import { requireWriteAuth } from "@/lib/auth/pin";
import { starCreateSchema } from "@/lib/validations/career";
import { createStarStory, listStarStories } from "@/services/career.service";

export async function GET(req: NextRequest) {
  try {
    const theme = req.nextUrl.searchParams.get("theme") ?? undefined;
    const items = await listStarStories(theme);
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
    const parsed = starCreateSchema.parse(body);
    const created = await createStarStory(parsed);
    return ok(created, null, 201);
  } catch (error) {
    return fail(error, 400);
  }
}
