/** coxir_EX7_KR_260508.pdf 무역 표준 조건 */

export const DEFAULT_TRADE_TERMS =
  "EXW / T/T in advance / 50% at order, 50% before releasing from the warehouse";

export const DEFAULT_FEE_TERMS =
  "The payer (sender of the payment) will be responsible for covering all payment transaction fees.";

export const EXPORT_COMPANY = {
  name: "Noksibcho Cosmetic Co., Ltd.",
  contact: "Jenny Park",
  tel: "+82-70-8852-2240",
  fax: "+82-2-896-6817",
  email: "int@noksibcho.com",
  address: "Noksibcho Building, 438, Songpa Daero, Seoul, Korea",
};

export const K_BEAUTY_PREMIUM = {
  receiver: "K-BD-Nexus",
  brandDisplay: "coxir",
  fxRateNote: "\\ = KRW (Convert /1450)",
  vatNote: "부가세별도",
  version: "Ver. EX7_KR_260508",
};

export function buildPdfUrl(invoiceNumber: string, baseUrl?: string): string {
  const base =
    baseUrl ??
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3003");
  return `${base}/documents/proforma/${invoiceNumber}`;
}

export function generateInvoiceNumber(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const seq = String(Math.floor(Math.random() * 900) + 100);
  return `KPI-${y}${m}${day}-${seq}`;
}

export function defaultValidUntil(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d;
}
