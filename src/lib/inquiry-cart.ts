export type InquiryCartItem = {
  productId: string;
  productName: string;
  brandName?: string;
  quantity: number;
  unitLandedTaka: number;
};

const STORAGE_KEY = "kbd-inquiry-cart";

export function readInquiryCart(): InquiryCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as InquiryCartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeInquiryCart(items: InquiryCartItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function addToInquiryCart(item: InquiryCartItem) {
  const items = readInquiryCart();
  const idx = items.findIndex((i) => i.productId === item.productId);
  if (idx >= 0) {
    items[idx].quantity += item.quantity;
  } else {
    items.push(item);
  }
  writeInquiryCart(items);
  return items.length;
}
