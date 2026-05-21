import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** Proforma PDF placeholder — 실제 PDF 생성 파이프라인 연동 전 다운로드 엔드포인트 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ invoiceNumber: string }> }
) {
  const { invoiceNumber } = await params;
  const quote = await prisma.quoteRequest.findFirst({
    where: { invoiceNumber },
  });

  if (!quote) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const body = [
    "K-BEAUTY PREMIUM OFFICIAL PROFORMA INVOICE",
    `Invoice: ${invoiceNumber}`,
    `Product: ${quote.productName}`,
    `Trade Product ID: ${quote.tradeProductId}`,
    `Qty: ${quote.requestedQuantity}`,
    `Unit EXW: ${quote.approvedPrice}`,
    `PDF generated at ${new Date().toISOString()}`,
  ].join("\n");

  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${invoiceNumber}.pdf"`,
    },
  });
}
