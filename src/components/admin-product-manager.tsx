"use client";

import React, { useEffect, useState } from "react";
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  getBrands,
  getCategories,
  updateProduct,
} from "@/app/actions";
import type { AdminProductRecord } from "@/lib/b2b-types";
import { computeTotalLandedPrice, formatKrw, formatTaka } from "@/lib/product-pricing";

const GOLD = "#D4AF37";
const ROSE = "#FDF2F2";
const MUTED = "#888";
const INK = "#1A1A1A";

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "10px",
  letterSpacing: "0.15em",
  color: MUTED,
  marginBottom: "6px",
  fontWeight: 700,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid rgba(212,175,55,0.35)",
  background: ROSE,
  fontSize: "13px",
  boxSizing: "border-box",
  fontFamily: "'DM Sans', sans-serif",
};

type BrandRow = { id: string; name: string };
type CategoryRow = { id: string; name: string };

const emptyForm = {
  productName: "",
  brandId: "",
  categoryId: "",
  price: "",
  stock: "0",
  barcode: "",
  capacity: "",
  weightGrams: "",
  description: "",
  imageUrls: "",
  isNewProduct: false,
  isBestSellingInKorea: false,
  msrpKrwToBdt: "",
  currentPriceBdt: "",
  discountRate: "",
  intlShippingFee: "0",
  customsDuty: "0",
  localDeliveryFee: "0",
};

export function AdminProductManager() {
  const [products, setProducts] = useState<AdminProductRecord[]>([]);
  const [brands, setBrands] = useState<BrandRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [rows, brandRows, catRows] = await Promise.all([
        getAdminProducts(),
        getBrands(),
        getCategories(),
      ]);
      setProducts(rows);
      setBrands(brandRows);
      setCategories(catRows);
    } catch {
      setError("데이터를 불러오지 못했습니다. 페이지를 새로고침해 주세요.");
      setProducts([]);
      setBrands([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
  }

  function startEdit(p: AdminProductRecord) {
    setEditingId(p.id);
    setForm({
      productName: p.productName,
      brandId: p.brandId,
      categoryId: p.categoryId,
      price: String(p.price),
      stock: String(p.stock),
      barcode: p.barcode ?? "",
      capacity: p.capacity ?? "",
      weightGrams: p.weightGrams != null ? String(p.weightGrams) : "",
      description: p.description ?? "",
      imageUrls: (p.images ?? []).join("\n"),
      isNewProduct: Boolean(p.isNewProduct),
      isBestSellingInKorea: Boolean(p.isBestSellingInKorea),
      msrpKrwToBdt: p.msrpKrwToBdt != null ? String(p.msrpKrwToBdt) : "",
      currentPriceBdt: p.currentPriceBdt != null ? String(p.currentPriceBdt) : "",
      discountRate: p.discountRate != null ? String(p.discountRate) : "",
      intlShippingFee:
        p.intlShippingFee != null ? String(p.intlShippingFee) : "0",
      customsDuty: p.customsDuty != null ? String(p.customsDuty) : "0",
      localDeliveryFee:
        p.localDeliveryFee != null ? String(p.localDeliveryFee) : "0",
    });
    setError("");
    setMessage("");
  }

  async function handleSubmit() {
    setError("");
    setMessage("");
    const price = Number(String(form.price).replace(/,/g, "").trim());
    const stock = Number(String(form.stock).replace(/,/g, "").trim()) || 0;
    const weightGrams = Number(String(form.weightGrams).replace(/,/g, "").trim());

    if (!form.productName.trim()) {
      setError("상품명을 입력해 주세요.");
      return;
    }
    if (!form.brandId || !form.categoryId) {
      setError("브랜드와 카테고리를 선택해 주세요.");
      return;
    }
    if (Number.isNaN(price) || price <= 0) {
      setError("소비자 가격(₩)을 입력해 주세요.");
      return;
    }
    if (Number.isNaN(weightGrams) || weightGrams <= 0 || !Number.isInteger(weightGrams)) {
      setError("무게(g)를 1 이상의 정수(gram)로 입력해 주세요.");
      return;
    }

    const msrpKrwToBdt = Number(String(form.msrpKrwToBdt).replace(/,/g, "").trim());
    const currentPriceBdt = Number(String(form.currentPriceBdt).replace(/,/g, "").trim());
    const discountRateRaw = String(form.discountRate).replace(/,/g, "").trim();
    const discountRate = discountRateRaw ? Number(discountRateRaw) : undefined;
    const intlShippingFee =
      Number(String(form.intlShippingFee).replace(/,/g, "").trim()) || 0;
    const customsDuty = Number(String(form.customsDuty).replace(/,/g, "").trim()) || 0;
    const localDeliveryFee =
      Number(String(form.localDeliveryFee).replace(/,/g, "").trim()) || 0;

    if (Number.isNaN(msrpKrwToBdt) || msrpKrwToBdt <= 0) {
      setError("한국 MSRP 병행 타카(৳)를 입력해 주세요.");
      return;
    }
    if (Number.isNaN(currentPriceBdt) || currentPriceBdt <= 0) {
      setError("물품가격 (타카)를 입력해 주세요.");
      return;
    }
    if (currentPriceBdt > msrpKrwToBdt) {
      setError("물품가격은 MSRP(타카) 이하여야 합니다.");
      return;
    }

    setSubmitting(true);
    const payload = {
      productName: form.productName,
      brandId: form.brandId,
      categoryId: form.categoryId,
      price,
      stock,
      barcode: form.barcode,
      capacity: form.capacity,
      weightGrams,
      description: form.description,
      imageUrls: form.imageUrls,
      isNewProduct: form.isNewProduct,
      isBestSellingInKorea: form.isBestSellingInKorea,
      msrpKrwToBdt,
      currentPriceBdt,
      discountRate,
      intlShippingFee,
      customsDuty,
      localDeliveryFee,
    };

    const result = editingId
      ? await updateProduct({ id: editingId, ...payload })
      : await createProduct(payload);

    setSubmitting(false);

    if (result.success) {
      setMessage(editingId ? "상품이 수정되었습니다." : "상품이 등록되었습니다.");
      resetForm();
      await load();
    } else {
      setError(result.error);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`「${name}」 상품을 삭제하시겠습니까?`)) return;
    setError("");
    setMessage("");
    const result = await deleteProduct(id);
    if (result.success) {
      setMessage("상품이 삭제되었습니다.");
      if (editingId === id) resetForm();
      await load();
    } else {
      setError(result.error);
    }
  }

  return (
    <section>
      <div style={{ marginBottom: "28px" }}>
        <h2
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "28px",
            fontWeight: 400,
          }}
        >
          Product Catalog Manager
        </h2>
        <p style={{ color: MUTED, fontSize: "14px", marginTop: "8px" }}>
          한국 원화(₩) + 방글라데시 타카(TK)만 사용합니다. USD는 표시하지 않습니다. (Supabase / Prisma)
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(300px, 1fr) minmax(320px, 1.1fr)",
          gap: "24px",
          alignItems: "start",
        }}
      >
        <div>
          <h3
            style={{
              fontSize: "11px",
              letterSpacing: "0.2em",
              color: GOLD,
              fontWeight: 700,
              marginBottom: "12px",
            }}
          >
            REGISTERED PRODUCTS ({products.length})
          </h3>
          {loading ? (
            <p style={{ color: MUTED }}>Loading...</p>
          ) : products.length === 0 ? (
            <div
              style={{
                padding: "24px",
                background: "#fff",
                border: "1px solid rgba(212,175,55,0.25)",
                textAlign: "center",
              }}
            >
              <p style={{ color: MUTED, fontSize: "13px" }}>등록된 상품이 없습니다.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {products.map((p) => (
                <div
                  key={p.id}
                  style={{
                    padding: "14px 16px",
                    background: editingId === p.id ? "#fffbf0" : "#fff",
                    border:
                      editingId === p.id
                        ? `2px solid ${GOLD}`
                        : "1px solid rgba(212,175,55,0.25)",
                  }}
                >
                  <p style={{ fontWeight: 600, fontSize: "14px" }}>
                    {p.productName}
                    {p.isNewProduct && (
                      <span
                        style={{
                          marginLeft: "8px",
                          fontSize: "9px",
                          letterSpacing: "0.12em",
                          color: GOLD,
                          fontWeight: 700,
                        }}
                      >
                        NEW
                      </span>
                    )}
                    {p.isBestSellingInKorea && (
                      <span
                        style={{
                          marginLeft: "8px",
                          fontSize: "9px",
                          letterSpacing: "0.12em",
                          color: "#1A1A1A",
                          fontWeight: 700,
                        }}
                      >
                        BEST
                      </span>
                    )}
                  </p>
                  <p style={{ fontSize: "11px", color: MUTED, marginTop: "4px" }}>
                    {p.brandName} · {p.categoryName} ·{" "}
                    {p.currentPriceBdt != null
                      ? `${formatTaka(p.currentPriceBdt)} TK`
                      : formatKrw(p.price)}{" "}
                    · {p.weightGrams != null ? `${p.weightGrams}g` : "—"} · 재고 {p.stock}
                  </p>
                  <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      style={{
                        padding: "6px 12px",
                        fontSize: "10px",
                        letterSpacing: "0.1em",
                        background: GOLD,
                        color: "#fff",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: 700,
                      }}
                    >
                      EDIT
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.productName)}
                      style={{
                        padding: "6px 12px",
                        fontSize: "10px",
                        letterSpacing: "0.1em",
                        background: "transparent",
                        color: "#a33",
                        border: "1px solid #a33",
                        cursor: "pointer",
                        fontWeight: 700,
                      }}
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            background: "#fff",
            border: "1px solid rgba(212,175,55,0.35)",
            padding: "24px",
          }}
        >
          <h3
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "18px",
              marginBottom: "16px",
            }}
          >
            {editingId ? "상품 수정" : "신규 상품 등록"}
          </h3>

          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>상품명 *</label>
            <input
              value={form.productName}
              onChange={(e) => setForm({ ...form, productName: e.target.value })}
              style={inputStyle}
              placeholder="e.g. Advanced Snail 96 Mucin Power Essence"
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
              marginBottom: "12px",
            }}
          >
            <div>
              <label style={labelStyle}>브랜드 *</label>
              <select
                value={form.brandId}
                onChange={(e) => setForm({ ...form, brandId: e.target.value })}
                style={inputStyle}
              >
                <option value="">선택</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>카테고리 *</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                style={inputStyle}
              >
                <option value="">선택</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
              marginBottom: "12px",
            }}
          >
            <div>
              <label style={labelStyle}>한국 소비자가 (₩) *</label>
              <input
                type="text"
                inputMode="decimal"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="28000"
                style={inputStyle}
              />
              <p style={{ fontSize: "10px", color: MUTED, marginTop: "4px" }}>
                상세에 한국 MSRP로 병행 표기
              </p>
            </div>
            <div>
              <label style={labelStyle}>재고</label>
              <input
                type="text"
                inputMode="numeric"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                style={inputStyle}
              />
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
              marginBottom: "12px",
            }}
          >
            <div>
              <label style={labelStyle}>Barcode (EAN)</label>
              <input
                value={form.barcode}
                onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>용량</label>
              <input
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                placeholder="100ml"
                style={inputStyle}
              />
            </div>
          </div>

          <div
            style={{
              marginBottom: "16px",
              padding: "16px",
              background: "rgba(212,175,55,0.06)",
              border: "1px solid rgba(212,175,55,0.25)",
            }}
          >
            <p
              style={{
                fontSize: "11px",
                letterSpacing: "0.14em",
                color: GOLD,
                fontWeight: 700,
                marginBottom: "12px",
              }}
            >
              BANGLADESH PRICING (TAKA / TK ONLY)
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
                marginBottom: "12px",
              }}
            >
              <div>
                <label style={labelStyle}>MSRP 병행 (৳ 타카) *</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.msrpKrwToBdt}
                  onChange={(e) =>
                    setForm({ ...form, msrpKrwToBdt: e.target.value })
                  }
                  placeholder="23000"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>물품가격 (৳) *</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.currentPriceBdt}
                  onChange={(e) =>
                    setForm({ ...form, currentPriceBdt: e.target.value })
                  }
                  placeholder="21850"
                  style={inputStyle}
                />
              </div>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: "12px",
                marginBottom: "12px",
              }}
            >
              <div>
                <label style={labelStyle}>할인율 (%)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.discountRate}
                  onChange={(e) =>
                    setForm({ ...form, discountRate: e.target.value })
                  }
                  placeholder="auto"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>국제 배송비 (৳)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.intlShippingFee}
                  onChange={(e) =>
                    setForm({ ...form, intlShippingFee: e.target.value })
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>통관·관세 (৳)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.customsDuty}
                  onChange={(e) =>
                    setForm({ ...form, customsDuty: e.target.value })
                  }
                  style={inputStyle}
                />
              </div>
            </div>
            <div style={{ marginBottom: "8px" }}>
              <label style={labelStyle}>방글라데시 현지 배송 (৳)</label>
              <input
                type="text"
                inputMode="decimal"
                value={form.localDeliveryFee}
                onChange={(e) =>
                  setForm({ ...form, localDeliveryFee: e.target.value })
                }
                style={inputStyle}
              />
            </div>
            {form.currentPriceBdt && !Number.isNaN(Number(form.currentPriceBdt)) ? (
              <p style={{ fontSize: "12px", color: MUTED, margin: 0 }}>
                최종 합계 (미리보기):{" "}
                <strong style={{ color: INK }}>
                  {formatTaka(
                    computeTotalLandedPrice({
                      currentPriceBdt: Number(form.currentPriceBdt) || 0,
                      intlShippingFee: Number(form.intlShippingFee) || 0,
                      customsDuty: Number(form.customsDuty) || 0,
                      localDeliveryFee: Number(form.localDeliveryFee) || 0,
                    })
                  )}
                </strong>
              </p>
            ) : null}
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>무게 (g) *</label>
            <input
              type="text"
              inputMode="numeric"
              value={form.weightGrams}
              onChange={(e) =>
                setForm({ ...form, weightGrams: e.target.value.replace(/[^\d]/g, "") })
              }
              placeholder="e.g. 350"
              style={inputStyle}
            />
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "16px",
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            <input
              type="checkbox"
              checked={form.isNewProduct}
              onChange={(e) => setForm({ ...form, isNewProduct: e.target.checked })}
              style={{ width: "16px", height: "16px", accentColor: GOLD }}
            />
            <span>
              <strong style={{ color: GOLD }}>NEW PRODUCTS</strong> 탭에 노출 (실제 저장
              카테고리는 위에서 선택한 항목)
            </span>
          </label>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "16px",
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            <input
              type="checkbox"
              checked={form.isBestSellingInKorea}
              onChange={(e) =>
                setForm({ ...form, isBestSellingInKorea: e.target.checked })
              }
              style={{ width: "16px", height: "16px", accentColor: GOLD }}
            />
            <span>
              <strong>BEST SELLING IN KOREA</strong> 탭에 노출 (정규 카테고리에도 표시)
            </span>
          </label>

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>상세 설명 (긴 페이지 · 줄바꿈)</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={12}
              placeholder={
                "한 줄 = 한 문단. 아래로 길게 작성하면 상세페이지에서 스크롤하며 표시됩니다.\n\n이미지 URL만 한 줄에 넣으면 상세 영역에 큰 이미지로 표시됩니다.\n예: https://example.com/detail-01.jpg"
              }
              style={{ ...inputStyle, resize: "vertical", minHeight: "200px" }}
            />
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>상세·갤러리 이미지 URL (한 줄에 하나)</label>
            <textarea
              value={form.imageUrls}
              onChange={(e) => setForm({ ...form, imageUrls: e.target.value })}
              rows={5}
              placeholder={
                "https://...\nhttps://...\n상단 갤러리 + 아래로 이어지는 긴 상세 이미지"
              }
              style={{ ...inputStyle, resize: "vertical", fontFamily: "monospace", fontSize: "12px" }}
            />
          </div>

          {error && (
            <p style={{ color: "#a33", fontSize: "13px", marginBottom: "10px" }}>{error}</p>
          )}
          {message && (
            <p
              style={{
                color: "#1A1A1A",
                fontSize: "13px",
                marginBottom: "10px",
                padding: "8px",
                background: "rgba(212,175,55,0.12)",
                borderLeft: `3px solid ${GOLD}`,
              }}
            >
              {message}
            </p>
          )}

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              style={{
                flex: 1,
                padding: "12px",
                background: submitting ? MUTED : GOLD,
                color: "#fff",
                border: "none",
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.15em",
                cursor: submitting ? "wait" : "pointer",
              }}
            >
              {submitting ? "SAVING..." : editingId ? "UPDATE PRODUCT" : "CREATE PRODUCT"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                style={{
                  padding: "12px 16px",
                  background: "transparent",
                  border: "1px solid rgba(212,175,55,0.5)",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  cursor: "pointer",
                }}
              >
                CANCEL
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
