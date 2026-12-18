import {
  DAMAGE_LEVEL_IDS,
  PROPERTY_SERVICES,
  PROPERTY_TYPE_IDS,
  SERVICE_IDS,
} from "../data/propertyAssessment.js";

export const ADDRESS_MIN = 8;
export const ADDRESS_MAX = 120;
export const AREA_MIN = 10;
export const AREA_MAX = 5000;
export const FLOORS_MIN = 1;
export const FLOORS_MAX = 50;
export const NOTES_MAX = 500;
export const MAP_ZOOM_MIN = 0;
export const MAP_ZOOM_MAX = 4;

const SERVICE_TITLE = Object.fromEntries(
  PROPERTY_SERVICES.map((service) => [service.id, service.title]),
);

function trimValue(value) {
  return String(value ?? "").trim();
}

function toWesternDigits(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776));
}

export function normalizePropertyField(id, value) {
  if (id === "address") {
    return String(value ?? "").slice(0, ADDRESS_MAX);
  }

  if (id === "area") {
    let next = toWesternDigits(value).replace(/[^\d.]/g, "");
    const firstDot = next.indexOf(".");
    if (firstDot !== -1) {
      next =
        next.slice(0, firstDot + 1) +
        next.slice(firstDot + 1).replace(/\./g, "");
    }
    const [whole = "", fraction = ""] = next.split(".");
    const cappedWhole = whole.slice(0, 5);
    if (next.includes(".")) {
      return `${cappedWhole}.${fraction.slice(0, 2)}`;
    }
    return cappedWhole;
  }

  if (id === "floors") {
    return toWesternDigits(value).replace(/\D/g, "").slice(0, 2);
  }

  if (id === "notes") {
    return String(value ?? "").slice(0, NOTES_MAX);
  }

  return value;
}

export function getPropertyFieldError(id, value, form = {}) {
  if (id === "location") {
    if (!form.locationSelected) {
      return "يرجى تحديد موقع العقار من الخريطة أولًا";
    }
    return "";
  }

  if (id === "address") {
    if (!form.locationSelected) {
      return "حدّد الموقع من الخريطة ليظهر العنوان";
    }
    const trimmed = trimValue(value);
    if (!trimmed) return "يرجى إدخال عنوان العقار أو اعتماده من الخريطة";
    if (trimmed.length < ADDRESS_MIN) {
      return `عنوان العقار يجب أن يكون ${ADDRESS_MIN} أحرف على الأقل`;
    }
    if (trimmed.length > ADDRESS_MAX) {
      return `عنوان العقار يجب ألا يتجاوز ${ADDRESS_MAX} حرفًا`;
    }
    return "";
  }

  if (id === "area") {
    const trimmed = trimValue(toWesternDigits(value));
    if (!trimmed) return "يرجى إدخال مساحة العقار";
    if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
      return "المساحة يجب أن تكون رقمًا صحيحًا أو عشريًا (منزلتان كحد أقصى)";
    }
    const amount = Number(trimmed);
    if (!Number.isFinite(amount) || amount < AREA_MIN || amount > AREA_MAX) {
      return `المساحة يجب أن تكون بين ${AREA_MIN} و ${AREA_MAX} م²`;
    }
    return "";
  }

  if (id === "floors") {
    const trimmed = trimValue(toWesternDigits(value));
    if (!trimmed) return "يرجى إدخال عدد الطوابق";
    if (!/^\d+$/.test(trimmed)) return "عدد الطوابق يجب أن يكون رقمًا صحيحًا";
    const count = Number(trimmed);
    if (count < FLOORS_MIN || count > FLOORS_MAX) {
      return `عدد الطوابق يجب أن يكون بين ${FLOORS_MIN} و ${FLOORS_MAX}`;
    }
    return "";
  }

  if (id === "propertyType") {
    const trimmed = trimValue(value);
    if (!trimmed) return "يرجى اختيار نوع العقار";
    if (!PROPERTY_TYPE_IDS.includes(trimmed)) {
      return "يرجى اختيار نوع عقار من الخيارات المتاحة";
    }
    return "";
  }

  if (id === "services") {
    const selected = SERVICE_IDS.filter(
      (serviceId) => form.services?.[serviceId]?.selected,
    );
    if (selected.length === 0) {
      return "يرجى اختيار خدمة متضررة واحدة على الأقل";
    }

    const missingSeverity = selected.find(
      (serviceId) =>
        !DAMAGE_LEVEL_IDS.includes(form.services?.[serviceId]?.severity || ""),
    );
    if (missingSeverity) {
      return `اختر درجة الضرر لخدمة «${SERVICE_TITLE[missingSeverity] || missingSeverity}»`;
    }
    return "";
  }

  if (id === "notes") {
    const raw = String(value ?? "");
    if (raw.length > NOTES_MAX) {
      return `التفاصيل الإضافية يجب ألا تتجاوز ${NOTES_MAX} حرفًا`;
    }
    return "";
  }

  return "";
}

export function getServiceCardError(serviceId, form = {}) {
  const entry = form.services?.[serviceId];
  if (!entry?.selected) return "";
  if (!DAMAGE_LEVEL_IDS.includes(entry.severity || "")) {
    return `اختر درجة الضرر لخدمة «${SERVICE_TITLE[serviceId] || serviceId}»`;
  }
  return "";
}

export function validatePropertyInfoForm(form) {
  const errors = {};
  const fields = [
    "location",
    "address",
    "area",
    "floors",
    "propertyType",
    "services",
    "notes",
  ];

  for (const id of fields) {
    const value =
      id === "location"
        ? form.locationSelected
        : id === "propertyType"
          ? form.propertyType
          : id === "services"
            ? form.services
            : form[id];
    const message = getPropertyFieldError(id, value, form);
    if (message) errors[id] = message;
  }

  for (const serviceId of SERVICE_IDS) {
    const message = getServiceCardError(serviceId, form);
    if (message) errors[`service:${serviceId}`] = message;
  }

  return errors;
}

export function applyFieldValidity(element, message) {
  if (!element) return;
  element.setCustomValidity(message || "");
}

export function clampMapZoom(value) {
  const next = Number(value);
  if (!Number.isFinite(next)) return 2;
  return Math.min(MAP_ZOOM_MAX, Math.max(MAP_ZOOM_MIN, Math.round(next)));
}
