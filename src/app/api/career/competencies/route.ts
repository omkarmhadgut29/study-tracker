import { ok, fail } from "@/lib/api-response";
import { listCompetencies } from "@/services/career.service";

export async function GET() {
  try {
    const items = await listCompetencies();
    return ok(items, { total: items.length });
  } catch (error) {
    return fail(error, 500);
  }
}
