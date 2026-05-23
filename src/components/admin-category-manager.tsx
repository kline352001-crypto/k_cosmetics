"use client";

import React, { useEffect, useState } from "react";
import {
  createBrand,
  createCategory,
  deleteCategory,
  getBrands,
  getCategories,
  updateCategory,
} from "@/app/actions";
import { NEW_PRODUCTS_LABEL } from "@/lib/catalog-constants";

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

type CategoryRow = { id: string; name: string };

export function AdminCategoryManager() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);
  const [categoryInput, setCategoryInput] = useState("");
  const [brandInput, setBrandInput] = useState("");
  const [editNames, setEditNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [cats, brs] = await Promise.all([getCategories(), getBrands()]);
      setCategories(cats);
      setEditNames(Object.fromEntries(cats.map((c) => [c.id, c.name])));
      setBrands(brs);
    } catch {
      setError("카테고리·브랜드를 불러오지 못했습니다. 새로고침해 주세요.");
      setCategories([]);
      setEditNames({});
      setBrands([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    const result = await createCategory({ name: categoryInput });
    setSubmitting(false);
    if (result.success) {
      setMessage(`카테고리 「${result.name}」 등록 완료`);
      setCategoryInput("");
      await load();
    } else {
      setError(result.error);
    }
  }

  async function handleSaveCategory(id: string) {
    setError("");
    setMessage("");
    setSubmitting(true);
    const result = await updateCategory({ id, name: editNames[id] ?? "" });
    setSubmitting(false);
    if (result.success) {
      setMessage(`카테고리 「${result.name}」 수정 완료`);
      await load();
    } else {
      setError(result.error);
    }
  }

  async function handleDeleteCategory(id: string, name: string) {
    if (!window.confirm(`「${name}」 카테고리를 삭제하시겠습니까?`)) return;
    setError("");
    setMessage("");
    setSubmitting(true);
    const result = await deleteCategory(id);
    setSubmitting(false);
    if (result.success) {
      setMessage(`카테고리 「${name}」 삭제 완료`);
      await load();
    } else {
      setError(result.error);
    }
  }

  async function handleCreateBrand(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    const result = await createBrand({ name: brandInput });
    setSubmitting(false);
    if (result.success) {
      setMessage(`브랜드 「${result.name}」 등록 완료`);
      setBrandInput("");
      await load();
    } else {
      setError(result.error);
    }
  }

  return (
    <section
      style={{
        marginBottom: "32px",
        padding: "24px",
        background: "#fff",
        border: "1px solid rgba(212,175,55,0.35)",
      }}
    >
      <h3
        style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "20px",
          marginBottom: "8px",
        }}
      >
        카테고리 · 브랜드 등록
      </h3>
      <p style={{ fontSize: "12px", color: MUTED, marginBottom: "12px", lineHeight: 1.6 }}>
        정규 카테고리: <strong>BASIC</strong>, <strong>SUNCARE</strong>, <strong>MASK</strong>,{" "}
        <strong>CLEANSER</strong> 등.{" "}
        <strong style={{ color: GOLD }}>{NEW_PRODUCTS_LABEL}</strong>·BEST SELLING은 상품 등록
        폼 체크박스로만 노출합니다.
      </p>
      <p
        style={{
          fontSize: "11px",
          color: "#8a6d1d",
          marginBottom: "20px",
          padding: "10px 12px",
          background: "rgba(212,175,55,0.1)",
          borderLeft: `3px solid ${GOLD}`,
          lineHeight: 1.55,
        }}
      >
        Prisma Studio(5555): <strong>sort_order</strong> 숫자가 작을수록 포털(3000) 네비에서
        앞에 표시됩니다. 이름이 비어 있는 행이 있으면 저장이 실패합니다.
      </p>

      {loading ? (
        <p style={{ color: MUTED }}>Loading...</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "24px",
          }}
        >
          <div>
            <form onSubmit={handleCreateCategory}>
              <label style={labelStyle}>새 카테고리명</label>
              <input
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                placeholder="e.g. CLEANSER 세정, SUNCARE 선케어"
                style={{ ...inputStyle, marginBottom: "10px" }}
                disabled={submitting}
              />
              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: "10px",
                  background: submitting ? MUTED : GOLD,
                  color: "#fff",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  cursor: submitting ? "wait" : "pointer",
                }}
              >
                카테고리 등록
              </button>
            </form>

            <div style={{ marginTop: "20px" }}>
              <label style={labelStyle}>등록된 카테고리 수정 · 삭제</label>
              {categories.length === 0 ? (
                <p style={{ fontSize: "12px", color: MUTED }}>등록된 카테고리가 없습니다.</p>
              ) : (
                <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
                  {categories.map((c) => (
                    <li
                      key={c.id}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr auto auto",
                        gap: "8px",
                        alignItems: "center",
                      }}
                    >
                      <input
                        value={editNames[c.id] ?? ""}
                        onChange={(e) =>
                          setEditNames((prev) => ({ ...prev, [c.id]: e.target.value }))
                        }
                        style={inputStyle}
                        disabled={submitting}
                        aria-label={`Edit ${c.name}`}
                      />
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleSaveCategory(c.id)}
                        style={{
                          padding: "8px 12px",
                          fontSize: "10px",
                          fontWeight: 700,
                          letterSpacing: "0.08em",
                          background: GOLD,
                          color: "#fff",
                          border: "none",
                          cursor: submitting ? "wait" : "pointer",
                        }}
                      >
                        SAVE
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleDeleteCategory(c.id, c.name)}
                        style={{
                          padding: "8px 12px",
                          fontSize: "10px",
                          fontWeight: 700,
                          letterSpacing: "0.08em",
                          background: "transparent",
                          color: "#a33",
                          border: "1px solid #a33",
                          cursor: submitting ? "wait" : "pointer",
                        }}
                      >
                        DEL
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <form onSubmit={handleCreateBrand}>
            <label style={labelStyle}>브랜드명</label>
            <input
              value={brandInput}
              onChange={(e) => setBrandInput(e.target.value)}
              placeholder="e.g. COSRX"
              style={{ ...inputStyle, marginBottom: "10px" }}
              disabled={submitting}
            />
            <button
              type="submit"
              disabled={submitting}
              style={{
                width: "100%",
                padding: "10px",
                background: submitting ? MUTED : GOLD,
                color: "#fff",
                border: "none",
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.12em",
                cursor: submitting ? "wait" : "pointer",
              }}
            >
              브랜드 등록
            </button>
            <p style={{ fontSize: "11px", color: MUTED, marginTop: "12px" }}>
              등록됨: {brands.map((b) => b.name).join(" · ") || "—"}
            </p>
          </form>
        </div>
      )}

      {error && (
        <p style={{ color: "#a33", fontSize: "13px", marginTop: "16px" }}>{error}</p>
      )}
      {message && (
        <p
          style={{
            color: "#1a1a1a",
            fontSize: "13px",
            marginTop: "16px",
            padding: "8px",
            background: "rgba(212,175,55,0.12)",
            borderLeft: `3px solid ${GOLD}`,
          }}
        >
          {message}
        </p>
      )}
    </section>
  );
}
