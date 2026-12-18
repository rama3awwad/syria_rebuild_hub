/** Client mock persistence for provider profile (demo only). */

import { DEMO_WORKSHOP_PHONE } from "./servicesCatalog.js";

export const PROVIDER_PROFILE_KEY = "emaar_provider_profile";

export const ACCOUNT_TYPES = [
  { id: "individual", label: "عامل مفرد" },
  { id: "workshop", label: "صاحب ورشة" },
];

export const SPECIALTIES = [
  { id: "paint", label: "دهان" },
  { id: "plumbing", label: "سباكة" },
  { id: "tiling", label: "بلاط" },
  { id: "electric", label: "كهرباء" },
  { id: "carpentry", label: "نجارة" },
  { id: "other", label: "أخرى" },
];

export const MAX_MEMBERS = 8;

export function createEmptyMember() {
  return {
    name: "",
    phone: "",
    specialties: [],
    customSpecialty: "",
  };
}

export const EMPTY_PROVIDER_PROFILE = {
  accountType: "individual",
  fullName: "",
  phone: "",
  city: "",
  area: "",
  profession: "",
  address: "",
  workshopName: "",
  specialties: [],
  customSpecialty: "",
  members: [createEmptyMember()],
};

const LEGACY_DEMO_WORKSHOP_NAMES = new Set([
  "",
  "ورشة المعلم",
  "ورشة الخير",
  "ورشة السلام",
  "ورشة السيد",
  "ورشة جمال",
]);

function isLegacyDemoProfile(parsed) {
  const workshop = String(parsed?.workshopName ?? "").trim();
  const city = String(parsed?.city ?? "").trim();
  return LEGACY_DEMO_WORKSHOP_NAMES.has(workshop) && !city;
}

function normalizeAccountType(value) {
  if (value === "workshop" || value === "individual") return value;
  /* Legacy label from an earlier demo toggle. */
  if (value === "user") return "individual";
  return "individual";
}

function normalizeMembers(rawMembers, fallback) {
  if (!Array.isArray(rawMembers) || rawMembers.length === 0) {
    return fallback.map((m) => ({ ...m }));
  }
  return rawMembers.map((member) => ({
    ...createEmptyMember(),
    ...member,
    specialties: Array.isArray(member?.specialties) ? member.specialties : [],
  }));
}

export function readProviderProfile() {
  try {
    const raw = localStorage.getItem(PROVIDER_PROFILE_KEY);
    if (!raw) return structuredClone(EMPTY_PROVIDER_PROFILE);

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || isLegacyDemoProfile(parsed)) {
      return structuredClone(EMPTY_PROVIDER_PROFILE);
    }

    const accountType = normalizeAccountType(parsed.accountType);
    const members = normalizeMembers(parsed.members, [
      createEmptyMember(),
    ]);

    return {
      ...EMPTY_PROVIDER_PROFILE,
      ...parsed,
      accountType,
      specialties: Array.isArray(parsed.specialties) ? parsed.specialties : [],
      customSpecialty: String(parsed.customSpecialty ?? ""),
      members: members.length ? members : [createEmptyMember()],
    };
  } catch {
    return structuredClone(EMPTY_PROVIDER_PROFILE);
  }
}

export function saveProviderProfile(profile) {
  localStorage.setItem(PROVIDER_PROFILE_KEY, JSON.stringify(profile));
}

/**
 * Sidebar / modal label: workshop brand when present, else personal name.
 */
export function resolveProviderDisplayName(
  profile = readProviderProfile(),
  fallback = "مقدم خدمة",
) {
  if (profile?.accountType === "workshop") {
    const workshop = String(profile?.workshopName ?? "").trim();
    if (workshop) return workshop;
  }
  const fullName = String(profile?.fullName ?? "").trim();
  if (fullName) return fullName;
  return fallback;
}

function toTelHref(raw) {
  const trimmed = String(raw ?? "").trim();
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return DEMO_WORKSHOP_PHONE.tel;

  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("963")) return `+${digits}`;
  if (digits.startsWith("0")) return `+963${digits.slice(1)}`;
  if (trimmed.startsWith("+")) return `+${digits}`;
  return `+${digits}`;
}

/**
 * Contact number for beneficiary «تواصل الآن».
 * Prefers the saved provider-owner phone, then first team member phone,
 * then the illustrative demo fallback.
 */
export function resolveProviderContactPhone(profile = readProviderProfile()) {
  const ownerPhone = String(profile?.phone ?? "").trim();
  if (ownerPhone) {
    return {
      display: ownerPhone,
      tel: toTelHref(ownerPhone),
      source: "owner",
    };
  }

  for (const member of profile?.members ?? []) {
    const memberPhone = String(member?.phone ?? "").trim();
    if (memberPhone) {
      return {
        display: memberPhone,
        tel: toTelHref(memberPhone),
        source: "member",
      };
    }
  }

  return {
    display: DEMO_WORKSHOP_PHONE.display,
    tel: DEMO_WORKSHOP_PHONE.tel,
    source: "demo",
  };
}

/** Display name for contact dialog: workshop name, else full name. */
export function resolveProviderContactName(profile = readProviderProfile()) {
  return resolveProviderDisplayName(profile, null);
}
