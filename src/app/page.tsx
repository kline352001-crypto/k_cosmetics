"use client";

import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { getAllProducts, getCategories } from "./actions";
import { AdminHub } from "@/components/admin-hub";
import { HeroShowcaseTrio } from "@/components/hero-showcase-trio";
import { PurchasingGuidelinesSection } from "@/components/purchasing-guidelines-section";
import { MemberLoginModal } from "@/components/member-login-modal";
import { MemberSignupModal } from "@/components/member-signup-modal";
import { SovereignPanel } from "@/components/sovereign-panel";
import { PortalCatalogBanner } from "@/components/portal-catalog-banner";
import { PortalStickyActionRail } from "@/components/portal-sticky-action-rail";
import { useRouter } from "next/navigation";
import { B2BQuoteModal } from "@/components/b2b-quote-modal";
import { CatalogCategorySections } from "@/components/catalog-category-sections";

interface CatalogProduct {
  id: string;
  productName: string;
  price: number | string;
  isNewProduct?: boolean;
  isBestSellingInKorea?: boolean;
  Brand?: { name: string };
  Category?: { name: string };
}

interface B2BModalProduct {
  id: string;
  productName: string;
  brandName?: string;
}

type ActiveSection = "catalog" | "verify" | "sovereign" | "admin";
type VerifyStatus = "idle" | "scanning" | "verified" | "invalid";

const GOLD = "#D4AF37";
const ROSE = "#FDF2F2";
const ROSE_DARK = "#F5E6E6";
const INK = "#1A1A1A";
const MUTED = "#888";

import {
  BEST_SELLING_NAV_KEY,
  NEW_PRODUCTS_LABEL,
  NEW_PRODUCTS_NAV_KEY,
} from "@/lib/catalog-constants";
import { productMatchesCategory } from "@/lib/category-canonical";

function B2BInquiryIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M16 16v-2a4 4 0 0 0-8 0v2" />
      <rect x="3" y="8" width="18" height="12" rx="1" />
      <path d="M8 8V6a4 4 0 0 1 8 0v2" />
    </svg>
  );
}

type AuthModalKind = "signin" | "login";

const HERO_STORY =
  "We select high-quality Korean cosmetics and supply only genuine products at honest prices.";

function HeroWelcomeBanner() {
  return (
    <>
      <section className="hero-minimal" aria-label="Global partnership welcome">
        <div className="hero-minimal__inner">
          <h1 className="hero-minimal__title">
            Honest distribution and genuine product supply wholesalers
          </h1>
          <p className="hero-minimal__story">{HERO_STORY}</p>
        </div>
      </section>
      <PurchasingGuidelinesSection />
      <HeroShowcaseTrio />
    </>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div style={{ marginBottom: "40px" }}>
      <p
        style={{
          fontSize: "11px",
          letterSpacing: "0.3em",
          color: GOLD,
          fontWeight: 700,
          marginBottom: "12px",
        }}
      >
        {eyebrow}
      </p>
      <h2
        style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "42px",
          fontWeight: 400,
        }}
      >
        {title}
      </h2>
      <p style={{ color: MUTED, fontSize: "14px", marginTop: "10px" }}>
        {subtitle}
      </p>
    </div>
  );
}

function VerifyHubPanel({
  sealCode,
  setSealCode,
  verifyStatus,
  verifyMessage,
  onVerify,
}: {
  sealCode: string;
  setSealCode: (v: string) => void;
  verifyStatus: VerifyStatus;
  verifyMessage: string;
  onVerify: (e: React.FormEvent) => void;
}) {
  const scanning = verifyStatus === "scanning";
  const verified = verifyStatus === "verified";
  const invalid = verifyStatus === "invalid";

  return (
    <section>
      <div style={{ marginBottom: "48px", textAlign: "center" }}>
        <p
          style={{
            fontSize: "10px",
            letterSpacing: "0.4em",
            color: GOLD,
            fontWeight: 700,
            marginBottom: "16px",
          }}
        >
          SWISS-GRADE AUTHENTICATION · OFFICIAL CERTIFICATE GATEWAY
        </p>
        <h2
          style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: "clamp(22px, 3.5vw, 32px)",
            fontWeight: 700,
            letterSpacing: "0.06em",
            lineHeight: 1.35,
            color: INK,
            maxWidth: "880px",
            margin: "0 auto 16px",
          }}
        >
          K-BEAUTY PREMIUM OFFICIAL
          <br />
          <span style={{ color: GOLD }}>ANTI-COUNTERFEIT SECURITY HUB</span>
        </h2>
        <p
          style={{
            color: MUTED,
            fontSize: "14px",
            lineHeight: 1.75,
            maxWidth: "560px",
            margin: "0 auto",
            fontFamily: "Georgia, 'Times New Roman', serif",
          }}
        >
          A solemn verification chamber for weary buyers — authenticate every seal
          with the certainty of a Swiss luxury warranty certificate.
        </p>
      </div>

      <div
        style={{
          maxWidth: "620px",
          margin: "0 auto",
          background: "linear-gradient(180deg, #fff 0%, #faf8f5 100%)",
          border: "1px solid rgba(212,175,55,0.35)",
          outline: "1px solid rgba(212,175,55,0.12)",
          outlineOffset: "6px",
          padding: "52px 44px",
          boxShadow:
            "0 32px 80px rgba(26,26,26,0.09), 0 12px 40px rgba(212,175,55,0.08)",
          position: "relative",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: "16px",
            border: "1px solid rgba(212,175,55,0.15)",
            pointerEvents: "none",
          }}
        />
        <p
          style={{
            textAlign: "center",
            fontSize: "9px",
            letterSpacing: "0.35em",
            color: MUTED,
            marginBottom: "28px",
            fontWeight: 700,
          }}
        >
          VERIFY HUB · DIGITAL SEAL AUTHENTICATION
        </p>
        <div
          style={{
            width: "128px",
            height: "128px",
            margin: "0 auto 36px",
            borderRadius: "50%",
            border: `2px solid ${verified ? GOLD : invalid ? "#c44" : "rgba(212,175,55,0.45)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            background: ROSE,
            boxShadow: verified
              ? "0 0 0 8px rgba(212,175,55,0.08), 0 16px 40px rgba(212,175,55,0.2)"
              : "0 12px 32px rgba(26,26,26,0.06)",
            animation: scanning ? "sealPulse 1.4s ease-in-out infinite" : "none",
          }}
        >
          <span
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "28px",
              color: GOLD,
              letterSpacing: "0.15em",
            }}
          >
            KC
          </span>
          {scanning && (
            <span
              style={{
                position: "absolute",
                left: "10%",
                right: "10%",
                height: "2px",
                background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`,
                animation: "scanLine 1.2s ease-in-out infinite",
              }}
            />
          )}
        </div>
        <form onSubmit={onVerify}>
          <label
            style={{
              display: "block",
              fontSize: "11px",
              letterSpacing: "0.2em",
              color: MUTED,
              marginBottom: "10px",
            }}
          >
            DIGITAL SEAL CODE
          </label>
          <input
            type="text"
            value={sealCode}
            onChange={(e) => setSealCode(e.target.value)}
            placeholder="KCOS-XXXXXXXXXXXX"
            style={{
              width: "100%",
              padding: "14px 16px",
              border: `1px solid rgba(212,175,55,0.4)`,
              background: ROSE,
              fontSize: "14px",
              letterSpacing: "0.08em",
              outline: "none",
              marginBottom: "20px",
              boxSizing: "border-box",
            }}
          />
          <button
            type="submit"
            disabled={scanning}
            style={{
              width: "100%",
              padding: "15px",
              background: scanning
                ? MUTED
                : "linear-gradient(135deg, #D4AF37 0%, #c9a227 100%)",
              color: "#fff",
              border: "none",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.22em",
              cursor: scanning ? "wait" : "pointer",
              boxShadow: scanning ? "none" : "0 8px 24px rgba(212,175,55,0.28)",
            }}
          >
            {scanning ? "SCANNING SEAL..." : "VERIFY AUTHENTICITY"}
          </button>
        </form>
        {verifyMessage && (
          <p
            style={{
              marginTop: "24px",
              padding: "14px",
              fontSize: "13px",
              textAlign: "center",
              background: verified
                ? "rgba(212,175,55,0.12)"
                : "rgba(200,68,68,0.08)",
              border: `1px solid ${verified ? GOLD : "#c44"}`,
              color: verified ? INK : "#a33",
            }}
          >
            {verifyMessage}
          </p>
        )}
        <p
          style={{
            marginTop: "24px",
            fontSize: "11px",
            color: MUTED,
            textAlign: "center",
            letterSpacing: "0.06em",
            lineHeight: 1.6,
            fontFamily: "Georgia, 'Times New Roman', serif",
          }}
        >
          100% peace of mind for buyers exhausted by counterfeit markets.
          <br />
          Demo: codes starting with KCOS- (12+ chars) authenticate successfully.
        </p>
      </div>
    </section>
  );
}

export default function CatalogPortal() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(NEW_PRODUCTS_NAV_KEY);
  const [activeSection, setActiveSection] = useState<ActiveSection>("catalog");
  const [sealCode, setSealCode] = useState("");
  const [verifyStatus, setVerifyStatus] = useState<VerifyStatus>("idle");
  const [verifyMessage, setVerifyMessage] = useState("");
  const [b2bModalProduct, setB2bModalProduct] =
    useState<B2BModalProduct | null>(null);
  const [authModal, setAuthModal] = useState<AuthModalKind | null>(null);
  const router = useRouter();
  const prevSectionRef = useRef<ActiveSection>("catalog");

  const loadCatalogData = useCallback(async () => {
    const [allProducts, allCats] = await Promise.all([
      getAllProducts(),
      getCategories(),
    ]);
    setProducts(Array.isArray(allProducts) ? allProducts : []);
    setCategories(Array.isArray(allCats) ? allCats : []);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        if (cancelled) return;
        await loadCatalogData();
      } catch (error) {
        console.error("Failed to load catalog data:", error);
        if (!cancelled) {
          setProducts([]);
          setCategories([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    const timer = window.setTimeout(() => {
      if (!cancelled) {
        console.warn("Catalog load timed out — check dev server port and DB pool.");
        setLoading(false);
      }
    }, 25000);

    loadData().finally(() => window.clearTimeout(timer));

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [loadCatalogData]);

  useEffect(() => {
    const prev = prevSectionRef.current;
    prevSectionRef.current = activeSection;
    if (prev === "admin" && activeSection === "catalog" && !loading) {
      loadCatalogData().catch((err) =>
        console.error("Failed to refresh catalog after admin:", err)
      );
    }
  }, [activeSection, loading, loadCatalogData]);

  const safeCategories = Array.isArray(categories) ? categories : [];
  const safeProducts = Array.isArray(products) ? products : [];

  const catalogNavCategories = safeCategories;

  const newProducts = useMemo(
    () => safeProducts.filter((p) => Boolean(p.isNewProduct)),
    [safeProducts]
  );

  const bestSellingProducts = useMemo(
    () => safeProducts.filter((p) => Boolean(p.isBestSellingInKorea)),
    [safeProducts]
  );

  const productsByCategory = useMemo(() => {
    const map: Record<string, CatalogProduct[]> = {};
    for (const cat of catalogNavCategories) {
      map[cat.name] = safeProducts.filter((p) =>
        productMatchesCategory(p.Category?.name, cat.name)
      );
    }
    return map;
  }, [safeProducts, catalogNavCategories]);

  const productCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const [name, list] of Object.entries(productsByCategory)) {
      counts[name] = list.length;
    }
    return counts;
  }, [productsByCategory]);

  function scrollToCatalogSection(category: string) {
    const sectionId =
      category === NEW_PRODUCTS_NAV_KEY
        ? "catalog-section-new"
        : category === BEST_SELLING_NAV_KEY
          ? "catalog-section-best"
          : (() => {
              const cat = catalogNavCategories.find((c) => c.name === category);
              return cat ? `catalog-section-${cat.id}` : null;
            })();
    if (!sectionId) return;
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
  }

  function goToCatalog(category: string) {
    setActiveSection("catalog");
    setSelectedCategory(category);
    scrollToCatalogSection(category);
  }

  function goHome() {
    setActiveSection("catalog");
    setSelectedCategory(NEW_PRODUCTS_NAV_KEY);
    setB2bModalProduct(null);
    setAuthModal(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openProductDetail(productId: string) {
    router.push(`/product/${productId}`);
  }

  function openB2bInquiry(product: B2BModalProduct) {
    setB2bModalProduct(product);
  }

  function openAuth(kind: AuthModalKind) {
    setAuthModal(kind);
    setB2bModalProduct(null);
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    const code = sealCode.trim().toUpperCase();
    if (!code) return;
    setVerifyStatus("scanning");
    setVerifyMessage("");
    await new Promise((r) => setTimeout(r, 1400));
    const isValid =
      code.startsWith("KCOS-") && code.length >= 12 && /^[A-Z0-9-]+$/.test(code);
    if (isValid) {
      setVerifyStatus("verified");
      setVerifyMessage(
        `Digital seal authenticated · Batch ${code.slice(-6)} · Origin: Seoul HQ`
      );
    } else {
      setVerifyStatus("invalid");
      setVerifyMessage(
        "Seal signature mismatch. Contact VERIFY HUB support with your invoice."
      );
    }
  }

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          backgroundColor: ROSE,
          color: GOLD,
          fontFamily: "serif",
          fontSize: "20px",
        }}
      >
        <p>AUTHENTICATING PREMIUM PORTAL...</p>
      </div>
    );
  }

  return (
    <div
      className="portal-root"
      style={{
        backgroundColor: ROSE,
        minHeight: "100vh",
        color: INK,
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <header className="portal-header">
        <div className="portal-header__logo-wrap">
          <button
            type="button"
            className="portal-header__logo-btn"
            onClick={goHome}
            aria-label="Home"
          >
            K-BD-NEXUS <span className="portal-header__logo-accent">COSMETICS</span>
          </button>
        </div>
        <PortalCatalogBanner
          categories={catalogNavCategories}
          activeSection={activeSection}
          selectedCategory={selectedCategory}
          authModal={authModal}
          onHome={goHome}
          onSelectCategory={goToCatalog}
          onOpenAuth={openAuth}
        />
      </header>

      <PortalStickyActionRail
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />

      {activeSection === "catalog" && <HeroWelcomeBanner />}

      <main
        className="portal-main--with-rail"
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding:
            activeSection === "catalog"
              ? "0 clamp(24px, 4vw, 40px) 60px"
              : "60px 40px",
        }}
      >
        {activeSection === "catalog" && (
          <>
            <CatalogCategorySections
              categories={catalogNavCategories}
              newProducts={newProducts}
              bestSellingProducts={bestSellingProducts}
              productsByCategory={productsByCategory}
              productCountByCategory={productCountByCategory}
              onViewDetail={openProductDetail}
              onB2bInquiry={openB2bInquiry}
            />
          </>
        )}
        {activeSection === "verify" && (
          <VerifyHubPanel
            sealCode={sealCode}
            setSealCode={setSealCode}
            verifyStatus={verifyStatus}
            verifyMessage={verifyMessage}
            onVerify={handleVerify}
          />
        )}
        {activeSection === "sovereign" && <SovereignPanel />}
        {activeSection === "admin" && <AdminHub />}
      </main>

      {b2bModalProduct && (
        <B2BQuoteModal
          product={b2bModalProduct}
          onClose={() => setB2bModalProduct(null)}
        />
      )}

      {authModal === "signin" && (
        <MemberSignupModal
          onClose={() => setAuthModal(null)}
          onSwitchToLogin={() => setAuthModal("login")}
        />
      )}
      {authModal === "login" && (
        <MemberLoginModal
          onClose={() => setAuthModal(null)}
          onSwitchToSignup={() => setAuthModal("signin")}
        />
      )}

      <footer
        style={{
          padding: "80px 40px",
          textAlign: "center",
          borderTop: "1px solid rgba(212,175,55,0.1)",
          color: MUTED,
          fontSize: "12px",
          letterSpacing: "0.1em",
        }}
      >
        © 2026 K-BD-NEXUS COSMETICS. ALL RIGHTS RESERVED.
      </footer>
    </div>
  );
}

