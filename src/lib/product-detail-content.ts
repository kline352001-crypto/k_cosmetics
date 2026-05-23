export type ProductDetailBlock =
  | { type: "paragraph"; text: string }
  | { type: "image"; url: string };

const IMAGE_URL_RE =
  /^https?:\/\/.+\.(jpg|jpeg|png|webp|gif|avif)(\?.*)?$/i;

export function isProductImageUrl(line: string): boolean {
  return IMAGE_URL_RE.test(line.trim());
}

/** 설명 필드: 줄바꿈 = 문단, 이미지 URL 한 줄 = 상세 이미지 블록 */
export function parseDescriptionToBlocks(
  description: string | null | undefined
): ProductDetailBlock[] {
  if (!description?.trim()) return [];

  const blocks: ProductDetailBlock[] = [];
  for (const line of description.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (isProductImageUrl(trimmed)) {
      blocks.push({ type: "image", url: trimmed });
    } else {
      blocks.push({ type: "paragraph", text: trimmed });
    }
  }
  return blocks;
}

export function parseImageUrlList(raw: string): string[] {
  return raw
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && /^https?:\/\//i.test(s));
}

export function mergeProductImages(
  fromField: string[],
  fromDescription: ProductDetailBlock[]
): string[] {
  const fromDesc = fromDescription
    .filter((b): b is { type: "image"; url: string } => b.type === "image")
    .map((b) => b.url);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const url of [...fromField, ...fromDesc]) {
    if (seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}
