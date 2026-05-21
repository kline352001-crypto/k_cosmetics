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

const GOLD = "#D4AF37";
const ROSE = "#FDF2F2";
const MUTED = "#888";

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
  isNewProduct: false,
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
      isNewProduct: Boolean(p.isNewProduct),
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
      isNewProduct: form.isNewProduct,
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
          소비자 가격(price) 기준으로 상품을 등록·수정·삭제합니다.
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
                  </p>
                  <p style={{ fontSize: "11px", color: MUTED, marginTop: "4px" }}>
                    {p.brandName} · {p.categoryName} · ₩{p.price.toLocaleString()} ·{" "}
                    {p.weightGrams != null ? `${p.weightGrams}g` : "—"} · 재고 {p.stock}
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
              <label style={labelStyle}>소비자 가격 (₩) *</label>
              <input
                type="text"
                inputMode="decimal"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="28000"
                style={inputStyle}
              />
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

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>설명</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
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
