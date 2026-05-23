"use client";

import {
  BEST_SELLING_NAV_KEY,
  NEW_PRODUCTS_NAV_KEY,
} from "@/lib/catalog-constants";

function HomeNavIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 10.5 12 4l8 6.5" />
      <path d="M6 10v9.5h12V10" />
      <path d="M10 19.5V14h4v5.5" />
    </svg>
  );
}

type CatalogCategory = { id: string; name: string };

function SignInNavIcon({ size = 15 }: { size?: number }) {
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
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 19v-1a5 5 0 0 1 10 0v1" />
      <path d="M19 8v6" />
      <path d="M16 11h6" />
    </svg>
  );
}

function LogInNavIcon({ size = 15 }: { size?: number }) {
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
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="M10 12H3" />
      <path d="m7 9-4 3 4 3" />
    </svg>
  );
}

type AuthModalKind = "signin" | "login" | null;

type PortalCatalogBannerProps = {
  categories: CatalogCategory[];
  activeSection: string;
  selectedCategory: string;
  authModal: AuthModalKind;
  onHome: () => void;
  onSelectCategory: (category: string) => void;
  onOpenAuth: (kind: "signin" | "login") => void;
};

export function PortalCatalogBanner({
  categories,
  activeSection,
  selectedCategory,
  authModal,
  onHome,
  onSelectCategory,
  onOpenAuth,
}: PortalCatalogBannerProps) {
  const onCatalog = activeSection === "catalog";
  const homeActive = onCatalog && selectedCategory === NEW_PRODUCTS_NAV_KEY;

  return (
    <nav className="portal-catalog-banner" aria-label="Product categories">
      <div className="portal-catalog-banner__inner">
        <div className="portal-catalog-banner__nav">
        <button
          type="button"
          className={`portal-catalog-banner__item portal-catalog-banner__item--icon${
            homeActive ? " portal-catalog-banner__item--active" : ""
          }`}
          onClick={onHome}
          aria-label="Home"
          title="HOME"
        >
          <HomeNavIcon size={20} />
        </button>
        <button
          type="button"
          className={`portal-catalog-banner__item${
            onCatalog && selectedCategory === NEW_PRODUCTS_NAV_KEY
              ? " portal-catalog-banner__item--active"
              : ""
          }`}
          onClick={() => onSelectCategory(NEW_PRODUCTS_NAV_KEY)}
        >
          NEW
        </button>
        <button
          type="button"
          className={`portal-catalog-banner__item${
            onCatalog && selectedCategory === BEST_SELLING_NAV_KEY
              ? " portal-catalog-banner__item--active"
              : ""
          }`}
          onClick={() => onSelectCategory(BEST_SELLING_NAV_KEY)}
        >
          BEST
        </button>
        {categories.map((cat) => {
          const active = onCatalog && selectedCategory === cat.name;
          const label = cat.name.replace(/_/g, " ");
          return (
            <button
              key={cat.id}
              type="button"
              className={`portal-catalog-banner__item${
                active ? " portal-catalog-banner__item--active" : ""
              }`}
              onClick={() => onSelectCategory(cat.name)}
            >
              {label}
            </button>
          );
        })}
        </div>
        <div className="portal-catalog-banner__auth" aria-label="Account">
          <button
            type="button"
            className={`portal-catalog-banner__auth-btn portal-catalog-banner__auth-btn--outline${
              authModal === "signin" ? " portal-catalog-banner__auth-btn--active" : ""
            }`}
            onClick={() => onOpenAuth("signin")}
          >
            <SignInNavIcon />
            SIGN IN
          </button>
          <button
            type="button"
            className={`portal-catalog-banner__auth-btn portal-catalog-banner__auth-btn--primary${
              authModal === "login" ? " portal-catalog-banner__auth-btn--active" : ""
            }`}
            onClick={() => onOpenAuth("login")}
          >
            <LogInNavIcon />
            LOG IN
          </button>
        </div>
      </div>
    </nav>
  );
}
