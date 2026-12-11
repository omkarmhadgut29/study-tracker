import { ok, fail } from "@/lib/api-response";
import { getDashboardSummary } from "@/services/dashboard.service";

export async function GET() {
  try {
    const summary = await getDashboardSummary();
    return ok(summary);
  } catch (error) {
    return fail(error, 500);
  }
}
