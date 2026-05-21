/**
 * WhatsApp Business API 연동 예정.
 * 현재는 User.whatsapp / whatsappNotify 만 저장합니다.
 */
export type WhatsAppNotifyPayload = {
  memberId: string;
  whatsapp: string;
  template: "ORDER_CONFIRMED" | "SHIPPING_UPDATE" | "DELIVERED";
  body: string;
};

export async function sendWhatsAppNotification(
  _payload: WhatsAppNotifyPayload
): Promise<{ sent: false; reason: "NOT_CONFIGURED" }> {
  return { sent: false, reason: "NOT_CONFIGURED" };
}
