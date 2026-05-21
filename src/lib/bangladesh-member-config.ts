/** SIGN IN 폼 — 방글라데시 바이어 기본 설정 */

export const BD_COUNTRY = "BANGLADESH";
export const BD_PHONE_CODE = "+880";

/** 8 divisions (বিভাগ) */
export const BANGLADESH_DIVISIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
] as const;

/** Major cities / districts (select + custom) */
export const BANGLADESH_CITIES = [
  "Dhaka",
  "Gazipur",
  "Narayanganj",
  "Manikganj",
  "Chattogram",
  "Cox's Bazar",
  "Comilla",
  "Feni",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Jessore",
  "Barishal",
  "Rangpur",
  "Mymensingh",
  "Bogura",
  "Other (type below)",
] as const;

export const PHONE_CODES_BD_FIRST = [
  { label: "Bangladesh (+880)", value: "+880" },
  { label: "India (+91)", value: "+91" },
  { label: "Korea (+82)", value: "+82" },
  { label: "UAE (+971)", value: "+971" },
  { label: "Malaysia (+60)", value: "+60" },
  { label: "Singapore (+65)", value: "+65" },
  { label: "UK (+44)", value: "+44" },
  { label: "USA (+1)", value: "+1" },
] as const;

export const MEMBER_COUNTRIES_BD_FIRST = [
  BD_COUNTRY,
  "INDIA",
  "KOREA (REP OF,)",
  "MALAYSIA",
  "SINGAPORE",
  "UNITED ARAB EMIRATES",
  "SAUDI ARABIA",
  "U.S.A",
  "UNITED KINGDOM",
  "JAPAN",
  "CHINA(PEOPLE'S REP)",
  "THAILAND",
  "INDONESIA",
  "PHILIPPINES",
  "VIET NAM",
] as const;

/** Local mobile: 01XXXXXXXXX (11 digits) */
export function sanitizeBdLocalPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("880")) return digits.slice(3, 13);
  if (digits.startsWith("01")) return digits.slice(0, 11);
  if (digits.length === 10 && digits.startsWith("1")) return `0${digits}`;
  return digits.slice(0, 11);
}

export function isValidBdMobile(local: string): boolean {
  return /^01[3-9]\d{8}$/.test(sanitizeBdLocalPhone(local));
}

export function isBangladeshCountry(country: string): boolean {
  return country.trim().toUpperCase() === BD_COUNTRY;
}
