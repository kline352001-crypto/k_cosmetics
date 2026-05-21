export type MemberSignupType = "RETAIL" | "BUSINESS";

export type MemberGenderValue = "MALE" | "FEMALE";
export type BirthCalendarValue = "GREGORIAN" | "LUNAR";

export interface RetailMemberSignupInput {
  memberType: MemberSignupType;
  companyName: string;
  businessRegistrationNumber: string;
  email: string;
  password: string;
  confirmPassword: string;
  loginId: string;
  name: string;
  englishName: string;
  phonetics: string;
  country: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  stateProvince: string;
  zipPostal: string;
  noZipPostal: boolean;
  telephoneCode: string;
  telephone: string;
  mobileCode: string;
  mobilePhone: string;
  whatsapp: string;
  whatsappCountryCode: string;
  whatsappNotify: boolean;
  nickname: string;
  gender: MemberGenderValue;
  birthYear: string;
  birthMonth: string;
  birthDay: string;
  birthCalendar: BirthCalendarValue;
  anniversaryYear: string;
  anniversaryMonth: string;
  anniversaryDay: string;
  referrer: string;
  agreedMaster: boolean;
  agreedUserAgreement: boolean;
  agreedPrivacyPolicy: boolean;
  agreedThirdParty: boolean;
  agreedShoppingInfo: boolean;
}

export type MemberLegalConsent = Pick<
  RetailMemberSignupInput,
  | "agreedMaster"
  | "agreedUserAgreement"
  | "agreedPrivacyPolicy"
  | "agreedThirdParty"
  | "agreedShoppingInfo"
>;

export interface AdminMemberRecord {
  id: string;
  email: string;
  loginId: string | null;
  role: string;
  name: string;
  companyName: string | null;
  businessRegistrationNumber: string | null;
  businessStatus: string | null;
  businessStatus: string | null;
  englishName: string | null;
  country: string | null;
  city: string | null;
  whatsapp: string | null;
  whatsappNotify: boolean;
  mobilePhone: string | null;
  telephone: string | null;
  nickname: string | null;
  gender: string | null;
  referrer: string | null;
  createdAt: string;
}

export interface AdminMemberDetail extends AdminMemberRecord {
  phonetics: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  stateProvince: string | null;
  zipPostal: string | null;
  noZipPostal: boolean;
  telephoneCode: string | null;
  mobileCode: string | null;
  dateOfBirth: string | null;
  birthCalendar: string | null;
  anniversary: string | null;
  agreedToTerms: boolean;
  agreedToTermsAt: string | null;
  agreedToPrivacyPolicy: boolean;
  agreedToThirdParty: boolean;
  agreedToShoppingInfo: boolean;
}
