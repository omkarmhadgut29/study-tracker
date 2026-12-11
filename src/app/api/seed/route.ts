import { ok, fail } from "@/lib/api-response";
import { requireWriteAuth } from "@/lib/auth/pin";
import { seedStarterData } from "@/services/seed.service";

export async function POST() {
  try {
    const authError = await requireWriteAuth();
    if (authError) return authError;

    const result = await seedStarterData();
    return ok(result);
  } catch (error) {
    return fail(error, 500);
  }
}
