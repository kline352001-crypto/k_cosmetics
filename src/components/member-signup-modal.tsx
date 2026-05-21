"use client";

import React, { useEffect, useMemo, useState } from "react";
import { registerRetailMember } from "@/app/actions";
import { MemberLegalAgreements } from "@/components/member-legal-agreements";
import { validateLegalConsents } from "@/lib/legal-consent";
import {
  BANGLADESH_CITIES,
  BANGLADESH_DIVISIONS,
  BD_COUNTRY,
  BD_PHONE_CODE,
  isBangladeshCountry,
  MEMBER_COUNTRIES_BD_FIRST,
  PHONE_CODES_BD_FIRST,
  sanitizeBdLocalPhone,
} from "@/lib/bangladesh-member-config";
import { CA_PROVINCES, US_STATES } from "@/lib/member-constants";
import type { MemberSignupType, RetailMemberSignupInput } from "@/lib/member-types";

const GOLD = "#D4AF37";
const ROSE = "#FDF2F2";
const INK = "#1A1A1A";
const MUTED = "#888";

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "10px",
  letterSpacing: "0.12em",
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
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "'DM Sans', sans-serif",
};

const emptyForm: RetailMemberSignupInput = {
  memberType: "RETAIL",
  companyName: "",
  businessRegistrationNumber: "",
  email: "",
  password: "",
  confirmPassword: "",
  loginId: "",
  name: "",
  englishName: "",
  phonetics: "",
  country: BD_COUNTRY,
  addressLine1: "",
  addressLine2: "",
  city: "Dhaka",
  stateProvince: "Dhaka",
  zipPostal: "",
  noZipPostal: false,
  telephoneCode: BD_PHONE_CODE,
  telephone: "",
  mobileCode: BD_PHONE_CODE,
  mobilePhone: "",
  whatsapp: "",
  whatsappCountryCode: BD_PHONE_CODE,
  whatsappNotify: true,
  nickname: "",
  gender: "MALE",
  birthYear: "",
  birthMonth: "",
  birthDay: "",
  birthCalendar: "GREGORIAN",
  anniversaryYear: "",
  anniversaryMonth: "",
  anniversaryDay: "",
  referrer: "",
  agreedMaster: false,
  agreedUserAgreement: false,
  agreedPrivacyPolicy: false,
  agreedThirdParty: false,
  agreedShoppingInfo: false,
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3
      style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: "18px",
        fontWeight: 400,
        margin: "24px 0 12px",
        paddingBottom: "8px",
        borderBottom: "1px solid rgba(212,175,55,0.3)",
        color: INK,
      }}
    >
      {children}
    </h3>
  );
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: "12px" }}>
      <label style={labelStyle}>
        {label}
        {required ? " *" : ""}
      </label>
      {hint ? (
        <p style={{ fontSize: "11px", color: MUTED, margin: "0 0 6px", lineHeight: 1.4 }}>
          {hint}
        </p>
      ) : null}
      {children}
    </div>
  );
}

export function MemberSignupModal({
  onClose,
  onSwitchToLogin,
}: {
  onClose: () => void;
  onSwitchToLogin: () => void;
}) {
  const [form, setForm] = useState(emptyForm);
  const [cityCustom, setCityCustom] = useState("");
  const [whatsappSameAsMobile, setWhatsappSameAsMobile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, submitting]);

  const isBd = isBangladeshCountry(form.country);
  const isBusiness = form.memberType === "BUSINESS";

  const stateOptions = useMemo(() => {
    if (isBd) return [...BANGLADESH_DIVISIONS];
    if (form.country === "U.S.A") return [...US_STATES];
    if (form.country === "CANADA") return [...CA_PROVINCES];
    return null;
  }, [form.country, isBd]);

  function set<K extends keyof RetailMemberSignupInput>(
    key: K,
    value: RetailMemberSignupInput[K]
  ) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "country" && isBangladeshCountry(String(value))) {
        next.telephoneCode = BD_PHONE_CODE;
        next.mobileCode = BD_PHONE_CODE;
        next.whatsappCountryCode = BD_PHONE_CODE;
        if (!BANGLADESH_DIVISIONS.some((d) => d === next.stateProvince)) {
          next.stateProvince = "Dhaka";
        }
        if (!next.city || next.city === "") next.city = "Dhaka";
      }
      if (key === "mobilePhone" && whatsappSameAsMobile) {
        next.whatsapp = String(value);
      }
      return next;
    });
  }

  function onMobileChange(raw: string) {
    const local = isBd ? sanitizeBdLocalPhone(raw) : raw;
    setForm((prev) => ({
      ...prev,
      mobilePhone: local,
      whatsapp: whatsappSameAsMobile ? local : prev.whatsapp,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const legalError = validateLegalConsents({
      agreedMaster: form.agreedMaster,
      agreedUserAgreement: form.agreedUserAgreement,
      agreedPrivacyPolicy: form.agreedPrivacyPolicy,
      agreedThirdParty: form.agreedThirdParty,
      agreedShoppingInfo: form.agreedShoppingInfo,
    });
    if (legalError) {
      setError(legalError);
      return;
    }

    setSubmitting(true);
    const payload = {
      ...form,
      city:
        form.city === "Other (type below)" ? cityCustom.trim() : form.city,
    };
    const result = await registerRetailMember(payload);
    setSubmitting(false);
    if (result.success) {
      setSuccess(true);
      setTimeout(onClose, 2200);
    } else {
      setError(result.error);
    }
  }

  return (
    <div
      role="presentation"
      onClick={() => !submitting && !success && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(26,26,26,0.5)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "24px 16px",
        overflowY: "auto",
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "760px",
          background: "#fff",
          border: "1px solid rgba(212,175,55,0.4)",
          boxShadow: "0 24px 60px rgba(26,26,26,0.2)",
          padding: "28px 24px 32px",
          margin: "auto",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "8px" }}>
          <p style={{ fontSize: "10px", letterSpacing: "0.25em", color: GOLD, fontWeight: 700 }}>
            CREATE AN ACCOUNT
          </p>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "28px",
              fontWeight: 400,
              margin: "8px 0 4px",
            }}
          >
            SIGN IN · Member Registration
          </h2>
          <p style={{ fontSize: "12px", color: MUTED, lineHeight: 1.5 }}>
            Wholesale buyer registration · Optimized for Bangladesh (বাংলাদেশ)
          </p>
        </div>

        {success ? (
          <div
            style={{
              textAlign: "center",
              padding: "48px 24px",
              background: "rgba(212,175,55,0.1)",
              border: `1px solid ${GOLD}`,
            }}
          >
            <p style={{ fontSize: "16px", fontWeight: 600 }}>Registration complete!</p>
            <p style={{ fontSize: "13px", color: MUTED, marginTop: "8px" }}>
              Shipping updates will be sent to your WhatsApp when connected.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <SectionTitle>Account Type · অ্যাকাউন্ট ধরন</SectionTitle>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "8px",
              }}
            >
              {(
                [
                  { id: "RETAIL" as MemberSignupType, label: "Individual · ব্যক্তি গ্রাহক" },
                  { id: "BUSINESS" as MemberSignupType, label: "Business · ব্যবসায়ী (কোম্পানি)" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => set("memberType", opt.id)}
                  style={{
                    flex: "1 1 200px",
                    padding: "14px 16px",
                    cursor: "pointer",
                    border:
                      form.memberType === opt.id
                        ? `2px solid ${GOLD}`
                        : "1px solid rgba(212,175,55,0.35)",
                    background: form.memberType === opt.id ? "#fffbf0" : "#fff",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    color: form.memberType === opt.id ? INK : MUTED,
                    textAlign: "left",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {isBusiness && (
              <p style={{ fontSize: "11px", color: MUTED, marginBottom: "8px", lineHeight: 1.5 }}>
                Business accounts require company name and registration number. B2B approval
                may apply after signup.
              </p>
            )}

            <SectionTitle>
              {isBusiness ? "Company Information · কোম্পানি" : "Personal Information · ব্যক্তিগত তথ্য"}
            </SectionTitle>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "0 16px",
              }}
            >
              <Field
                label="EMAIL"
                hint="e.g. yourname@gmail.com"
                required
              >
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  style={inputStyle}
                  placeholder="yourname@gmail.com"
                />
              </Field>
              <Field label="MEMBER ID" hint="Login username (English letters & numbers)" required>
                <input
                  value={form.loginId}
                  onChange={(e) => set("loginId", e.target.value)}
                  style={inputStyle}
                  placeholder="e.g. dhaka_shop01"
                />
              </Field>
              <Field label="PASSWORD" required>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  style={inputStyle}
                  placeholder="8–16 characters"
                />
              </Field>
              <Field label="CONFIRM PASSWORD" required>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => set("confirmPassword", e.target.value)}
                  style={inputStyle}
                />
              </Field>
              {isBusiness ? (
                <>
                  <Field
                    label="COMPANY NAME"
                    hint="কোম্পানির নাম — legal business name"
                    required
                  >
                    <input
                      value={form.companyName}
                      onChange={(e) => {
                        const v = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          companyName: v,
                          name: v,
                        }));
                      }}
                      style={inputStyle}
                      placeholder="e.g. Rahim Trading Ltd."
                    />
                  </Field>
                  <Field
                    label="BUSINESS REGISTRATION NO."
                    hint="BIN / Trade License / TIN number"
                    required
                  >
                    <input
                      value={form.businessRegistrationNumber}
                      onChange={(e) =>
                        set("businessRegistrationNumber", e.target.value)
                      }
                      style={inputStyle}
                      placeholder="e.g. 123456789-0123"
                    />
                  </Field>
                  <Field
                    label="COMPANY NAME (ENGLISH)"
                    hint="For invoice & shipping documents"
                    required
                  >
                    <input
                      value={form.englishName}
                      onChange={(e) => set("englishName", e.target.value)}
                      style={inputStyle}
                      placeholder="e.g. Rahim Trading Limited"
                    />
                  </Field>
                  <Field label="CONTACT PERSON" hint="Optional — manager / owner name">
                    <input
                      value={form.phonetics}
                      onChange={(e) => set("phonetics", e.target.value)}
                      style={inputStyle}
                      placeholder="e.g. Mohammad Rahim"
                    />
                  </Field>
                </>
              ) : (
                <>
                  <Field
                    label="FULL NAME (BANGLA)"
                    hint="নাম — as on your NID / passport"
                    required
                  >
                    <input
                      value={form.name}
                      onChange={(e) => set("name", e.target.value)}
                      style={inputStyle}
                      placeholder="e.g. মোহাম্মদ রহিম"
                    />
                  </Field>
                  <Field
                    label="NAME IN ENGLISH"
                    hint="For invoice & shipping documents"
                    required
                  >
                    <input
                      value={form.englishName}
                      onChange={(e) => set("englishName", e.target.value)}
                      style={inputStyle}
                      placeholder="e.g. Mohammad Rahim"
                    />
                  </Field>
                  <Field
                    label="NAME PRONUNCIATION"
                    hint="Optional — how to spell your name"
                  >
                    <input
                      value={form.phonetics}
                      onChange={(e) => set("phonetics", e.target.value)}
                      style={inputStyle}
                      placeholder="Optional"
                    />
                  </Field>
                </>
              )}
              <Field label="COUNTRY" required>
                <select
                  value={form.country}
                  onChange={(e) => set("country", e.target.value)}
                  style={inputStyle}
                >
                  {MEMBER_COUNTRIES_BD_FIRST.map((c) => (
                    <option key={c} value={c}>
                      {c === BD_COUNTRY ? "Bangladesh (বাংলাদেশ)" : c}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label={isBd ? "HOUSE / ROAD / HOLDING" : "ADDRESS LINE 1"}
                hint={isBd ? "বাড়ি নং, রোড, গ্রাম/মহল্লা" : undefined}
                required
              >
                <input
                  value={form.addressLine1}
                  onChange={(e) => set("addressLine1", e.target.value)}
                  style={inputStyle}
                  placeholder={isBd ? "House 12, Road 5, Block B" : "Street address"}
                />
              </Field>
              <Field
                label={isBd ? "AREA / THANA / UPAZILA" : "ADDRESS LINE 2"}
                hint={isBd ? "এলাকা, থানা — optional if already in line 1" : undefined}
              >
                <input
                  value={form.addressLine2}
                  onChange={(e) => set("addressLine2", e.target.value)}
                  style={inputStyle}
                  placeholder={isBd ? "e.g. Mirpur-10, Pallabi" : "Apt, suite, etc."}
                />
              </Field>
              {isBd ? (
                <>
                  <Field label="DIVISION (বিভাগ)" required>
                    <select
                      value={form.stateProvince}
                      onChange={(e) => set("stateProvince", e.target.value)}
                      style={inputStyle}
                    >
                      {BANGLADESH_DIVISIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="CITY / DISTRICT" required>
                    <select
                      value={form.city}
                      onChange={(e) => set("city", e.target.value)}
                      style={inputStyle}
                    >
                      {BANGLADESH_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    {form.city === "Other (type below)" && (
                      <input
                        value={cityCustom}
                        onChange={(e) => setCityCustom(e.target.value)}
                        style={{ ...inputStyle, marginTop: "8px" }}
                        placeholder="Type your city / district"
                      />
                    )}
                  </Field>
                </>
              ) : (
                <>
                  <Field label="CITY" required>
                    <input
                      value={form.city}
                      onChange={(e) => set("city", e.target.value)}
                      style={inputStyle}
                    />
                  </Field>
                  <Field label="STATE / PROVINCE" required={!!stateOptions}>
                    {stateOptions ? (
                      <select
                        value={form.stateProvince}
                        onChange={(e) => set("stateProvince", e.target.value)}
                        style={inputStyle}
                      >
                        <option value="">Select</option>
                        {stateOptions.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        value={form.stateProvince}
                        onChange={(e) => set("stateProvince", e.target.value)}
                        style={inputStyle}
                      />
                    )}
                  </Field>
                </>
              )}
              <Field
                label={isBd ? "POST CODE (4 digits)" : "ZIP / POSTAL CODE"}
                hint={isBd ? "e.g. 1207 (Dhaka) — optional in rural areas" : undefined}
                required={!form.noZipPostal && !isBd}
              >
                <input
                  value={form.zipPostal}
                  onChange={(e) =>
                    set(
                      "zipPostal",
                      isBd ? e.target.value.replace(/\D/g, "").slice(0, 4) : e.target.value
                    )
                  }
                  style={inputStyle}
                  disabled={form.noZipPostal}
                  placeholder={isBd ? "1207" : ""}
                  inputMode="numeric"
                />
                {isBd && (
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginTop: "8px",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={form.noZipPostal}
                      onChange={(e) => set("noZipPostal", e.target.checked)}
                    />
                    No post code / village address
                  </label>
                )}
                {!isBd && (
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginTop: "8px",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={form.noZipPostal}
                      onChange={(e) => set("noZipPostal", e.target.checked)}
                    />
                    No zip/postal code
                  </label>
                )}
              </Field>
              <Field
                label="TELEPHONE (LANDLINE)"
                hint="Optional — shop or home landline"
              >
                <div style={{ display: "flex", gap: "8px" }}>
                  <select
                    value={form.telephoneCode}
                    onChange={(e) => set("telephoneCode", e.target.value)}
                    style={{ ...inputStyle, width: "130px", flexShrink: 0 }}
                  >
                    {PHONE_CODES_BD_FIRST.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={form.telephone}
                    onChange={(e) =>
                      set(
                        "telephone",
                        isBd ? sanitizeBdLocalPhone(e.target.value) : e.target.value
                      )
                    }
                    style={inputStyle}
                    placeholder={isBd ? "02XXXXXXXX (optional)" : ""}
                    inputMode="tel"
                  />
                </div>
              </Field>
              <Field
                label="MOBILE (bKash / WhatsApp)"
                hint="01XXXXXXXXX — 11 digits, no +880"
                required
              >
                <div style={{ display: "flex", gap: "8px" }}>
                  <select
                    value={form.mobileCode}
                    onChange={(e) => set("mobileCode", e.target.value)}
                    style={{ ...inputStyle, width: "130px", flexShrink: 0 }}
                  >
                    {PHONE_CODES_BD_FIRST.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={form.mobilePhone}
                    onChange={(e) => onMobileChange(e.target.value)}
                    style={inputStyle}
                    placeholder="01712345678"
                    inputMode="tel"
                    maxLength={11}
                  />
                </div>
              </Field>
            </div>

            <SectionTitle>WhatsApp · Shipping Updates</SectionTitle>
            <div
              style={{
                padding: "16px",
                background: "rgba(212,175,55,0.08)",
                border: `1px solid rgba(212,175,55,0.35)`,
                marginBottom: "8px",
              }}
            >
              <p style={{ fontSize: "12px", color: MUTED, marginBottom: "12px", lineHeight: 1.5 }}>
                Order & delivery updates via WhatsApp (same number as bKash/mobile is
                common in Bangladesh).
              </p>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "12px",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={whatsappSameAsMobile}
                  onChange={(e) => {
                    setWhatsappSameAsMobile(e.target.checked);
                    if (e.target.checked) set("whatsapp", form.mobilePhone);
                  }}
                />
                Same as mobile number above
              </label>
              <Field
                label="WHATSAPP NUMBER"
                hint="01XXXXXXXXX — used for shipping confirmation"
                required
              >
                <div style={{ display: "flex", gap: "8px" }}>
                  <select
                    value={form.whatsappCountryCode}
                    onChange={(e) => set("whatsappCountryCode", e.target.value)}
                    style={{ ...inputStyle, width: "130px", flexShrink: 0 }}
                    disabled={whatsappSameAsMobile}
                  >
                    {PHONE_CODES_BD_FIRST.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={form.whatsapp}
                    onChange={(e) =>
                      set(
                        "whatsapp",
                        isBd ? sanitizeBdLocalPhone(e.target.value) : e.target.value
                      )
                    }
                    style={inputStyle}
                    placeholder="01712345678"
                    inputMode="tel"
                    maxLength={11}
                    disabled={whatsappSameAsMobile}
                  />
                </div>
              </Field>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={form.whatsappNotify}
                  onChange={(e) => set("whatsappNotify", e.target.checked)}
                />
                Receive order & shipping alerts on WhatsApp
              </label>
            </div>

            <SectionTitle>Agree Terms</SectionTitle>
            <MemberLegalAgreements
              consent={{
                agreedMaster: form.agreedMaster,
                agreedUserAgreement: form.agreedUserAgreement,
                agreedPrivacyPolicy: form.agreedPrivacyPolicy,
                agreedThirdParty: form.agreedThirdParty,
                agreedShoppingInfo: form.agreedShoppingInfo,
              }}
              onChange={(next) => setForm({ ...form, ...next })}
            />

            {error && (
              <p style={{ color: "#a33", fontSize: "13px", marginTop: "16px" }}>{error}</p>
            )}

            <div style={{ display: "flex", gap: "10px", marginTop: "24px" }}>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  flex: 1,
                  padding: "14px",
                  background: submitting ? MUTED : `linear-gradient(135deg, ${GOLD} 0%, #c9a227 100%)`,
                  color: "#fff",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.15em",
                  cursor: submitting ? "wait" : "pointer",
                }}
              >
                {submitting ? "SUBMITTING..." : "CREATE ACCOUNT"}
              </button>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: "14px 20px",
                  background: "transparent",
                  border: "1px solid rgba(212,175,55,0.35)",
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  cursor: "pointer",
                }}
              >
                CLOSE
              </button>
            </div>
          </form>
        )}

        {!success && (
          <p style={{ fontSize: "11px", color: MUTED, textAlign: "center", marginTop: "16px" }}>
            Already registered?{" "}
            <button
              type="button"
              onClick={onSwitchToLogin}
              style={{
                background: "none",
                border: "none",
                color: GOLD,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              LOG IN
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
