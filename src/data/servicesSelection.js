/**
 * Demo selection persistence for beneficiary services.
 */

import {
  RECONSTRUCTION_PACKAGES,
  SERVICE_PROVIDERS,
} from "./servicesCatalog.js";

export const SERVICES_STORAGE_KEY = "emaar_beneficiary_services";
export const WORKSHOP_NOTE_MAX = 500;

export function findPackageById(id) {
  return RECONSTRUCTION_PACKAGES.find((pkg) => pkg.id === id) ?? null;
}

export function findProviderById(id) {
  return SERVICE_PROVIDERS.find((provider) => provider.id === id) ?? null;
}

export function readServicesSelection() {
  try {
    const raw = localStorage.getItem(SERVICES_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (parsed.type !== "package" && parsed.type !== "provider") return null;
    if (typeof parsed.id !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeServicesSelection(payload) {
  localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(payload));
  return payload;
}

/** Clear persisted package/provider order so the next visitor starts empty. */
export function clearServicesSelection() {
  localStorage.removeItem(SERVICES_STORAGE_KEY);
}

/** Persist a package order request (illustrative demo). */
export function savePackageOrder(packageId, { note = "" } = {}) {
  const pkg = findPackageById(packageId);
  if (!pkg) {
    return { ok: false, error: "الباقة غير موجودة." };
  }

  const trimmedNote = typeof note === "string" ? note.trim() : "";

  const selection = writeServicesSelection({
    type: "package",
    id: pkg.id,
    title: pkg.title,
    workshop: pkg.workshop,
    priceLabel: pkg.priceLabel,
    note: trimmedNote || undefined,
    status: "new",
    statusLabel: "طلب جديد",
    savedAt: new Date().toISOString(),
  });

  return {
    ok: true,
    selection,
  };
}

/**
 * Persist a workshop service request from Modal 7 (illustrative demo).
 * Requires at least one selected service; note is optional.
 */
export function saveWorkshopServiceRequest(
  providerId,
  { serviceIds = [], note = "" } = {},
) {
  const provider = findProviderById(providerId);
  if (!provider) {
    return { ok: false, error: "مقدم الخدمة غير موجود." };
  }

  const allowed = new Set(
    (provider.selectableServices ?? []).map((service) => service.id),
  );
  const uniqueIds = [...new Set(serviceIds)].filter((id) => allowed.has(id));
  if (uniqueIds.length === 0) {
    return {
      ok: false,
      error: "اختر خدمة واحدة على الأقل قبل تأكيد الطلب.",
    };
  }

  const trimmedNote = typeof note === "string" ? note.trim() : "";
  if (trimmedNote.length > WORKSHOP_NOTE_MAX) {
    return {
      ok: false,
      error: `وصف الأعمال يجب ألا يتجاوز ${WORKSHOP_NOTE_MAX} حرفًا.`,
    };
  }

  const services = uniqueIds.map((id) => {
    const match = provider.selectableServices.find((service) => service.id === id);
    return { id, label: match?.label ?? id };
  });

  const selection = writeServicesSelection({
    type: "provider",
    id: provider.id,
    title: provider.name,
    capacity: provider.capacity,
    serviceIds: uniqueIds,
    services,
    note: trimmedNote || undefined,
    status: "new",
    statusLabel: "طلب جديد",
    savedAt: new Date().toISOString(),
  });

  return {
    ok: true,
    selection,
  };
}

/** @deprecated Prefer opening WorkshopDetailsModal; kept for compatibility. */
export function saveProviderDetailsIntent(providerId) {
  return saveWorkshopServiceRequest(providerId, {
    serviceIds: findProviderById(providerId)?.defaultSelectedServiceIds ?? [],
  });
}

export function formatServiceRequestPrompt(services) {
  if (!services?.length) {
    return "هل تريد تأكيد طلب الخدمة؟";
  }
  if (services.length === 1) {
    return `هل تريد تأكيد طلب خدمة ${services[0].label}؟`;
  }
  if (services.length === 2) {
    return `هل تريد تأكيد طلب خدمتي ${services[0].label} و${services[1].label}؟`;
  }
  const head = services
    .slice(0, -1)
    .map((service) => service.label)
    .join(" و");
  const last = services[services.length - 1].label;
  return `هل تريد تأكيد طلب خدمات ${head} و${last}؟`;
}

/**
 * Move an existing selection between lifecycle states.
 * @param {'pending' | 'in_progress' | 'completed'} mode
 */
export function setSelectionStatus(mode) {
  const current = readServicesSelection();
  if (!current) {
    return { ok: false, error: "لا يوجد طلب محفوظ للانتقال." };
  }

  if (mode === "completed") {
    return {
      ok: true,
      selection: writeServicesSelection({
        ...current,
        status: "completed",
        statusLabel: "مكتمل",
        advancedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      }),
    };
  }

  if (mode === "in_progress") {
    return {
      ok: true,
      selection: writeServicesSelection({
        ...current,
        status: "in_progress",
        statusLabel: "قيد الترميم",
        advancedAt: new Date().toISOString(),
        completedAt: undefined,
      }),
    };
  }

  return {
    ok: true,
    selection: writeServicesSelection({
      ...current,
      status: "new",
      statusLabel: "طلب جديد",
      advancedAt: undefined,
      completedAt: undefined,
    }),
  };
}

/** @deprecated Prefer setSelectionStatus; kept for existing demo callers. */
export function setSelectionDemoStatus(mode) {
  return setSelectionStatus(mode);
}

export const RATING_COMMENT_MAX = 500;

/**
 * Persist an illustrative service rating on the current selection.
 * @param {{ stars: number, comment?: string }} payload
 */
export function saveServiceRating({ stars, comment = "" } = {}) {
  const current = readServicesSelection();
  if (!current) {
    return { ok: false, error: "لا يوجد طلب محفوظ للتقييم." };
  }
  if (current.status !== "completed") {
    return { ok: false, error: "التقييم متاح بعد اكتمال الإعمار فقط." };
  }

  const starValue = Number(stars);
  if (!Number.isInteger(starValue) || starValue < 1 || starValue > 5) {
    return { ok: false, error: "اختر تقييماً من نجمة واحدة إلى خمس نجوم." };
  }

  const trimmed = typeof comment === "string" ? comment.trim() : "";
  if (trimmed.length > RATING_COMMENT_MAX) {
    return {
      ok: false,
      error: `الملاحظة يجب ألا تتجاوز ${RATING_COMMENT_MAX} حرفاً.`,
    };
  }

  return {
    ok: true,
    selection: writeServicesSelection({
      ...current,
      rating: {
        stars: starValue,
        comment: trimmed || undefined,
        submittedAt: new Date().toISOString(),
      },
      ratingDeferred: undefined,
    }),
  };
}

/** Mark rating modal as deferred (لاحقاً) without submitting stars. */
export function deferServiceRating() {
  const current = readServicesSelection();
  if (!current) {
    return { ok: false, error: "لا يوجد طلب محفوظ." };
  }

  return {
    ok: true,
    selection: writeServicesSelection({
      ...current,
      ratingDeferred: true,
    }),
  };
}
