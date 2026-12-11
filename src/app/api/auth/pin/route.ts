import { NextRequest } from "next/server";
import { z } from "zod";
import { ok, fail } from "@/lib/api-response";
import {
  isPinProtectionEnabled,
  isSessionPinValid,
  PIN_COOKIE_NAME,
  signPinToken,
  verifyPinInput,
} from "@/lib/auth/pin";

const pinSchema = z.object({
  pin: z.string().min(1, "PIN is required"),
});

export async function GET() {
  try {
    const enabled = isPinProtectionEnabled();
    const unlocked = await isSessionPinValid();
    return ok({ enabled, unlocked });
  } catch (error) {
    return fail(error, 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!isPinProtectionEnabled()) {
      return ok({ enabled: false, unlocked: true });
    }

    const body: unknown = await req.json();
    const { pin } = pinSchema.parse(body);

    if (!verifyPinInput(pin)) {
      return fail("Invalid PIN. Please try again.", 401);
    }

    const token = signPinToken(pin);
    const res = ok({ enabled: true, unlocked: true });
    res.cookies.set(PIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (error) {
    return fail(error, 400);
  }
}

export async function DELETE() {
  const res = ok({ unlocked: false });
  res.cookies.delete(PIN_COOKIE_NAME);
  return res;
}
