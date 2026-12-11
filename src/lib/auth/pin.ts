import crypto from "node:crypto";
import { cookies } from "next/headers";
import { fail } from "@/lib/api-response";

export const PIN_COOKIE_NAME = "sde2_vault_pin";

export function isPinProtectionEnabled(): boolean {
  const pin = process.env.APP_ACCESS_PIN?.trim();
  return Boolean(pin && pin.length > 0);
}

export function signPinToken(pin: string): string {
  return crypto
    .createHmac("sha256", `sde2-vault-secret:${pin}`)
    .update("authorized")
    .digest("hex");
}

export function verifyPinInput(candidatePin: string): boolean {
  const configured = process.env.APP_ACCESS_PIN?.trim();
  if (!configured) return true;
  const a = Buffer.from(candidatePin.trim());
  const b = Buffer.from(configured);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isSessionPinValid(): Promise<boolean> {
  const configured = process.env.APP_ACCESS_PIN?.trim();
  if (!configured) return true;

  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(PIN_COOKIE_NAME)?.value;
  if (!cookieVal) return false;

  const expected = signPinToken(configured);
  const a = Buffer.from(cookieVal);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function requireWriteAuth() {
  const valid = await isSessionPinValid();
  if (!valid) {
    return fail("PIN authentication required to modify data.", 401);
  }
  return null;
}
