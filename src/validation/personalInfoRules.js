import { DEMO_CITIES } from "../data/locations.js";

const ARABIC_NAME = /^[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF](?:[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\s]*[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF])?$/;
const ARABIC_NEIGHBORHOOD =
  /^[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF0-9](?:[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF0-9\s]*[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF0-9])?$/;
const NATIONAL_ID = /^\d{11}$/;
const MOBILE = /^09\d{8}$/;

const NAME_FIELDS = new Set(["firstName", "fatherName", "familyName"]);

function trimValue(value) {
  return String(value ?? "").trim();
}

function digitsOnly(value) {
  return String(value ?? "").replace(/\D/g, "");
}

export function normalizePersonalField(id, value) {
  if (id === "nationalId" || id === "mobile") {
    return digitsOnly(value).slice(0, id === "nationalId" ? 11 : 10);
  }
  if (NAME_FIELDS.has(id)) {
    return String(value ?? "").slice(0, 30);
  }
  if (id === "neighborhood") {
    return String(value ?? "").slice(0, 50);
  }
  return value;
}

export function getPersonalFieldError(id, value, form = {}) {
  const raw = String(value ?? "");
  const trimmed = trimValue(raw);

  if (NAME_FIELDS.has(id)) {
    const label =
      id === "firstName" ? "الاسم الأول" : id === "fatherName" ? "اسم الأب" : "الكنية";
    if (!trimmed) return `يرجى إدخال ${label}`;
    if (trimmed.length < 2) return `${label} يجب أن يكون حرفين على الأقل`;
    if (trimmed.length > 30) return `${label} طويل جدًا`;
    if (!ARABIC_NAME.test(trimmed)) {
      return `${label} يجب أن يكون بالعربية فقط وبدون أرقام أو رموز`;
    }
    return "";
  }

  if (id === "nationalId") {
    const digits = digitsOnly(raw);
    if (!digits) return "يرجى إدخال الرقم الوطني";
    if (!NATIONAL_ID.test(digits)) return "الرقم الوطني يجب أن يكون 11 رقمًا";
    return "";
  }

  if (id === "mobile") {
    const digits = digitsOnly(raw);
    if (!digits) return "يرجى إدخال رقم الموبايل";
    if (!MOBILE.test(digits)) {
      return "رقم الموبايل يجب أن يبدأ بـ 09 ويتكون من 10 أرقام";
    }
    return "";
  }

  if (id === "city") {
    if (!trimmed) return "يرجى اختيار المدينة";
    if (!DEMO_CITIES.some((city) => city.id === trimmed)) {
      return "يرجى اختيار مدينة من القائمة";
    }
    return "";
  }

  if (id === "neighborhood") {
    if (!trimmed) return "يرجى إدخال اسم الحي";
    if (trimmed.length < 2) return "اسم الحي يجب أن يكون حرفين على الأقل";
    if (trimmed.length > 50) return "اسم الحي طويل جدًا";
    if (!ARABIC_NEIGHBORHOOD.test(trimmed)) {
      return "اسم الحي يجب أن يكون بالعربية فقط وبدون رموز";
    }
    return "";
  }

  return "";
}

export function validatePersonalInfoForm(form) {
  const fields = [
    "firstName",
    "fatherName",
    "familyName",
    "nationalId",
    "mobile",
    "city",
    "neighborhood",
  ];

  const errors = {};
  for (const id of fields) {
    const message = getPersonalFieldError(id, form[id], form);
    if (message) errors[id] = message;
  }
  return errors;
}

export function applyFieldValidity(element, message) {
  if (!element) return;
  element.setCustomValidity(message || "");
}
