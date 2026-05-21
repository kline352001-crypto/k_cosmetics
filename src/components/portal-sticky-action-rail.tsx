"use client";

type ActiveSection = "catalog" | "verify" | "sovereign" | "admin";

type PortalStickyActionRailProps = {
  activeSection: ActiveSection;
  onSectionChange: (section: ActiveSection) => void;
};

export function PortalStickyActionRail({
  activeSection,
  onSectionChange,
}: PortalStickyActionRailProps) {
  return (
    <aside className="portal-action-rail" aria-label="Account and tools">
      <div className="portal-action-rail__stack">
        <button
          type="button"
          className={`portal-action-rail__btn${
            activeSection === "verify" ? " portal-action-rail__btn--active" : ""
          }`}
          onClick={() => onSectionChange("verify")}
        >
          VERIFY HUB
        </button>
        <button
          type="button"
          className={`portal-action-rail__btn${
            activeSection === "sovereign" ? " portal-action-rail__btn--active" : ""
          }`}
          onClick={() => onSectionChange("sovereign")}
        >
          MY SOVEREIGN
        </button>
        <button
          type="button"
          className={`portal-action-rail__btn${
            activeSection === "admin" ? " portal-action-rail__btn--active" : ""
          }`}
          onClick={() => onSectionChange("admin")}
        >
          INVOICE COCKPIT
        </button>
      </div>
    </aside>
  );
}
