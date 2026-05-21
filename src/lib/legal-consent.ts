import { LEGAL_AGREEMENT_ERRORS } from "@/lib/legal-content";
import type { MemberLegalConsent } from "@/lib/member-types";

export function validateLegalConsents(consent: MemberLegalConsent): string | null {
  if (!consent.agreedMaster) return LEGAL_AGREEMENT_ERRORS.master;
  if (!consent.agreedUserAgreement) return LEGAL_AGREEMENT_ERRORS.userAgreement;
  if (!consent.agreedPrivacyPolicy) return LEGAL_AGREEMENT_ERRORS.privacyPolicy;
  if (!consent.agreedThirdParty) return LEGAL_AGREEMENT_ERRORS.thirdParty;
  if (!consent.agreedShoppingInfo) return LEGAL_AGREEMENT_ERRORS.shoppingInfo;
  return null;
}
