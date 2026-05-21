import { createHash, randomBytes } from "crypto";

export function hashMemberPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = createHash("sha256").update(`${salt}:${password}`).digest("hex");
  return `${salt}$${hash}`;
}

export function verifyMemberPassword(password: string, stored: string | null): boolean {
  if (!stored || !stored.includes("$")) return false;
  const [salt, hash] = stored.split("$");
  const attempt = createHash("sha256").update(`${salt}:${password}`).digest("hex");
  return attempt === hash;
}

export function normalizeWhatsApp(value: string, countryCode: string): string {
  const digits = value.replace(/\D/g, "");
  const code = countryCode.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith(code)) return `+${digits}`;
  return `+${code}${digits}`;
}
