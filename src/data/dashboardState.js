/**
 * Derive beneficiary home dashboard view from demo storage.
 * Modes: empty (8) → pending (9) → in_progress (10) → completed (11).
 */

import {
  formatDisplayName,
  formatPropertyHeadline,
  formatPropertyMeta,
  readPersonalInfo,
  readPropertyInfo,
} from "./beneficiaryProfile.js";
import { summarizeProgressTasks } from "./orderProgress.js";
import { findProviderOrder } from "./providerOrderStorage.js";
import {
  findPackageById,
  findProviderById,
  readServicesSelection,
} from "./servicesSelection.js";
import { PACKAGE_SERVICE_TAGS } from "./servicesCatalog.js";

/** Figma service table rows for a pending package order. */
export const PACKAGE_PENDING_SERVICES = [
  { id: "water", label: "مياه" },
  { id: "plumbing", label: "سباكة" },
  { id: "electricity", label: "كهرباء" },
  { id: "tiling", label: "تلبيس وبلاط" },
  { id: "paint", label: "دهان" },
  { id: "insulation", label: "عزل وسقف" },
];

/** Step 10 stages table (5 visible rows; badge still shows 3/6). */
export const RESTORATION_STAGE_ROWS = [
  {
    id: "water",
    label: "مياه",
    status: "مكتمل",
    statusKind: "done",
    date: "٢٨ نوفمبر",
    stepNumber: "1",
  },
  {
    id: "plumbing",
    label: "سباكة",
    status: "مكتمل",
    statusKind: "done",
    date: "٢٨ نوفمبر",
    stepNumber: "2",
  },
  {
    id: "tiling",
    label: "تلبيس وبلاط",
    status: "قيد التنفيذ",
    statusKind: "active",
    date: "٢–١٠ ديسمبر",
    stepNumber: "4",
  },
  {
    id: "paint",
    label: "دهان",
    status: "مجدول",
    statusKind: "todo",
    date: "١١–١٣ ديسمبر",
    stepNumber: "5",
  },
  {
    id: "insulation",
    label: "عزل وسقف",
    status: "مجدول",
    statusKind: "todo",
    date: "١٤–١٥ ديسمبر",
    stepNumber: "6",
  },
];

/** Step 11 completed services table (6/6). */
export const COMPLETED_SERVICE_ROWS = [
  {
    id: "water",
    label: "مياه",
    status: "مكتمل",
    statusKind: "done",
    date: "٢٨ نوفمبر",
    stepNumber: "1",
  },
  {
    id: "plumbing",
    label: "سباكة",
    status: "مكتمل",
    statusKind: "done",
    date: "٢٨ نوفمبر",
    stepNumber: "2",
  },
  {
    id: "electricity",
    label: "كهرباء",
    status: "مكتمل",
    statusKind: "done",
    date: "٣٠ نوفمبر",
    stepNumber: "3",
  },
  {
    id: "tiling",
    label: "تلبيس وبلاط",
    status: "مكتمل",
    statusKind: "done",
    date: "١٠ ديسمبر",
    stepNumber: "4",
  },
  {
    id: "paint",
    label: "دهان",
    status: "مكتمل",
    statusKind: "done",
    date: "١٣ ديسمبر",
    stepNumber: "5",
  },
  {
    id: "insulation",
    label: "عزل وسقف",
    status: "مكتمل",
    statusKind: "done",
    date: "١٥ ديسمبر",
    stepNumber: "6",
  },
];

const TIMELINE_STEPS = [
  { id: "sent", label: "تم الإرسال", number: "١" },
  { id: "awaiting", label: "بانتظار القبول", number: "٢" },
  { id: "execution", label: "بدء التنفيذ", number: "٣" },
];

const TIMELINE_COMPLETED = [
  { id: "sent", label: "تم الإرسال", number: "١" },
  { id: "accepted", label: "تم القبول", number: "٢" },
  { id: "delivered", label: "تم التسليم", number: "٣" },
];

function toEasternDigits(value) {
  return String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

function resolveSelectionMeta(selection) {
  const isPackage = selection.type === "package";
  const pkg = isPackage ? findPackageById(selection.id) : null;
  const provider = !isPackage ? findProviderById(selection.id) : null;

  const packageTitle = isPackage
    ? (pkg?.title ?? selection.title ?? "باقة الترميم")
    : "طلب خدمات مخصص";
  const workshopName = isPackage
    ? (pkg?.workshop ?? selection.workshop ?? "ورشة الشام للترميم")
    : (provider?.name ?? selection.title ?? "ورشة الشام للترميم");
  const priceLabel = isPackage
    ? (pkg?.priceLabel ?? selection.priceLabel ?? "7000$")
    : "—";
  const capacity = isPackage
    ? (pkg?.capacity ?? "30 فرد")
    : (provider?.capacity ?? selection.capacity ?? "10 أفراد");
  const verified = isPackage
    ? Boolean(pkg?.verified ?? true)
    : Boolean(provider?.verified ?? true);
  const tags = isPackage
    ? (pkg?.tags ?? PACKAGE_SERVICE_TAGS)
    : (provider?.tags ??
      selection.services?.map((s) => ({ id: s.id, label: s.label })) ??
      []);

  return {
    isPackage,
    packageTitle,
    workshopName,
    priceLabel,
    capacity,
    verified,
    tags,
  };
}

function emptyState(personal, property, displayName, propertyHeadline, propertyMeta, emptyReason) {
  return {
    mode: "empty",
    emptyReason,
    personal,
    property,
    selection: null,
    displayName,
    propertyHeadline,
    propertyMeta,
    packageTitle: "",
    workshopName: "",
    priceLabel: "",
    capacity: "",
    verified: false,
    tags: [],
    serviceRows: [],
    completedCount: 0,
    totalServices: 0,
    progressPercent: 0,
    progressPercentLabel: "٠٪",
    completedLabel: "٠ من ٠ خدمات مكتملة",
    stagesBadgeLabel: "",
    heroTitle: "",
    heroDescription: "",
    heroCtaLabel: "",
    propertyCardTitle: "حالة العقار",
    propertyBadge: "",
    progressLabel: "نسبة إنجاز الأعمال",
    currentStageLabel: "",
    executorLabel: "",
    nextServiceLabel: "",
    updateCardTitle: "",
    updateBadge: "",
    updateWorkshopLine: "",
    lastActionKicker: "",
    lastActionTitle: "",
    lastActionBody: "",
    nextStepTitle: "",
    nextStepHint: "",
    contactHint: "",
    contactCtaLabel: "",
    packageSectionTitle: "",
    packageCtaLabel: "",
    stagesTitle: "",
    stagesDateHeader: "بدء التنفيذ",
    timelineTitle: "طلبك الآن",
    timeline: TIMELINE_STEPS.map((step) => ({ ...step, state: "todo" })),
    rating: null,
    ratingDeferred: false,
    hasSubmittedRating: false,
  };
}

/**
 * @returns {object}
 */
export function buildDashboardState() {
  const personal = readPersonalInfo();
  const property = readPropertyInfo();
  const selection = readServicesSelection();
  const displayName = formatDisplayName(personal);
  const propertyHeadline = formatPropertyHeadline(property);
  const propertyMeta = formatPropertyMeta(property);

  const hasPersonal = Boolean(String(personal.firstName ?? "").trim());
  const hasProperty = Boolean(property);
  const hasSelection = Boolean(selection);

  if (!hasSelection) {
    let emptyReason = "services";
    if (!hasPersonal) emptyReason = "personal";
    else if (!hasProperty) emptyReason = "property";

    return emptyState(
      personal,
      property,
      displayName,
      propertyHeadline,
      propertyMeta,
      emptyReason,
    );
  }

  const meta = resolveSelectionMeta(selection);
  const status =
    selection.status === "completed"
      ? "completed"
      : selection.status === "in_progress"
        ? "in_progress"
        : "pending";

  if (status === "completed") {
    const completedCount = 6;
    const totalServices = 6;
    const progressPercent = 100;
    const rating =
      selection.rating &&
      Number.isInteger(selection.rating.stars) &&
      selection.rating.stars >= 1 &&
      selection.rating.stars <= 5
        ? selection.rating
        : null;

    return {
      mode: "completed",
      emptyReason: null,
      personal,
      property,
      selection,
      displayName,
      propertyHeadline,
      propertyMeta,
      packageTitle: meta.packageTitle,
      workshopName: meta.workshopName,
      priceLabel: meta.priceLabel,
      capacity: meta.capacity,
      verified: meta.verified,
      tags: meta.tags,
      serviceRows: COMPLETED_SERVICE_ROWS,
      completedCount,
      totalServices,
      progressPercent,
      progressPercentLabel: `${toEasternDigits(progressPercent)}٪`,
      completedLabel: `${toEasternDigits(completedCount)} من ${toEasternDigits(totalServices)} خدمات مكتملة`,
      stagesBadgeLabel: `${toEasternDigits(completedCount)} من ${toEasternDigits(totalServices)} مكتملة`,
      heroTitle: "اكتمل إعمار عقارك",
      heroDescription: `اكتملت أعمال ${meta.packageTitle} لدى ${meta.workshopName}.\nشكراً لثقتك، يسعدنا أن تشاركنا تقييم تجربتك.`,
      heroCtaLabel: "تفاصيل الطلب",
      propertyCardTitle: "حالة العقار",
      propertyBadge: "مكتمل",
      progressLabel: "نسبة إنجاز الأعمال",
      currentStageLabel: "اكتملت جميع أعمال الترميم",
      executorLabel: `الجهة المنفذة: ${meta.workshopName}`,
      nextServiceLabel: "تم إنهاء الخدمات الست وتسليم الأعمال.",
      updateCardTitle: "اكتملت خدمتك",
      updateBadge: "تم التسليم",
      updateWorkshopLine: `${meta.workshopName} · الجهة المنفذة`,
      lastActionKicker: "آخر تحديث",
      lastActionTitle: "تم إنجاز أعمال العقار",
      lastActionBody: `اكتملت جميع خدمات ${meta.packageTitle}.`,
      nextStepTitle: "خطوتك التالية: تقييم الخدمة",
      nextStepHint: "رأيك يهمّنا",
      contactHint: `شاركنا تجربتك مع ${meta.workshopName}`,
      contactCtaLabel: "تقييم الخدمة",
      packageSectionTitle: "الباقة المكتملة",
      packageCtaLabel: "تفاصيل الخدمة",
      stagesTitle: "الخدمات المكتملة",
      stagesDateHeader: "التسليم",
      timelineTitle: "رحلتك اكتملت",
      timeline: TIMELINE_COMPLETED.map((step) => ({ ...step, state: "done" })),
      rating,
      ratingDeferred: Boolean(selection.ratingDeferred),
      hasSubmittedRating: Boolean(rating),
    };
  }

  if (status === "in_progress") {
    const linkedOrder = selection.linkedOrderId
      ? findProviderOrder(selection.linkedOrderId)
      : null;
    const workshopTasks =
      Array.isArray(linkedOrder?.tasks) && linkedOrder.tasks.length > 0
        ? linkedOrder.tasks
        : null;
    const progress = workshopTasks
      ? summarizeProgressTasks(workshopTasks, {
          workshopName: meta.workshopName,
          packageTitle: meta.packageTitle,
        })
      : null;

    const completedCount = progress?.completedCount ?? 3;
    const totalServices = progress?.totalServices ?? 6;
    const progressPercent = progress?.progressPercent ?? 50;

    return {
      mode: "in_progress",
      emptyReason: null,
      personal,
      property,
      selection,
      displayName,
      propertyHeadline,
      propertyMeta,
      packageTitle: meta.packageTitle,
      workshopName: meta.workshopName,
      priceLabel: meta.priceLabel,
      capacity: meta.capacity,
      verified: meta.verified,
      tags: meta.tags,
      serviceRows: progress?.serviceRows ?? RESTORATION_STAGE_ROWS,
      completedCount,
      totalServices,
      progressPercent,
      progressPercentLabel:
        progress?.progressPercentLabel ??
        `${toEasternDigits(progressPercent)}٪`,
      completedLabel:
        progress?.completedLabel ??
        `${toEasternDigits(completedCount)} من ${toEasternDigits(totalServices)} خدمات مكتملة`,
      stagesBadgeLabel:
        progress?.stagesBadgeLabel ??
        `${toEasternDigits(completedCount)} من ${toEasternDigits(totalServices)} مكتملة`,
      heroTitle: "عقارك قيد الترميم",
      heroDescription:
        "تابع نسبة الإنجاز وآخر تحديثات الورشة من مكان واحد،\nمع تفاصيل المرحلة الحالية والخطوة التالية.",
      heroCtaLabel: "متابعة الحالة",
      propertyCardTitle: "حالة العقار",
      propertyBadge: "قيد الترميم",
      progressLabel: "الخدمات المنجزة",
      currentStageLabel:
        progress?.currentStageLabel ?? "المرحلة الحالية: تلبيس وبلاط",
      executorLabel: `الجهة المنفذة: ${meta.workshopName}`,
      nextServiceLabel: progress?.nextServiceLabel ?? "الخدمة التالية: الدهان",
      updateCardTitle: "آخر تحديث من الورشة",
      updateBadge: "مستجدات العمل",
      updateWorkshopLine: `${meta.workshopName} · الجهة المنفذة`,
      lastActionKicker: progress?.lastActionKicker ?? "يجري الآن",
      lastActionTitle: progress?.lastActionTitle ?? "بدء أعمال تركيب البلاط",
      lastActionBody:
        progress?.lastActionBody ??
        "تنفيذ أعمال البلاط ضمن باقة الترميم الجزئي.",
      nextStepTitle: progress?.nextStepTitle ?? "التالي: أعمال الدهان",
      nextStepHint: progress?.nextStepHint ?? "بعد الانتهاء من البلاط",
      contactHint: "للاستفسار أو تنسيق الزيارة",
      contactCtaLabel: "تواصل الآن",
      packageSectionTitle: "عقاري وباقاتي",
      packageCtaLabel: "اطلب",
      stagesTitle: "مراحل التنفيذ",
      stagesDateHeader: "التاريخ",
      timelineTitle: "طلبك الآن",
      timeline: TIMELINE_STEPS.map((step) => ({
        ...step,
        state: "done",
      })),
      rating: null,
      ratingDeferred: false,
      hasSubmittedRating: false,
    };
  }

  const serviceSource = meta.isPackage
    ? PACKAGE_PENDING_SERVICES
    : selection.services?.length
      ? selection.services
      : PACKAGE_PENDING_SERVICES;

  const serviceRows = serviceSource.map((service) => ({
    id: service.id,
    label: service.label,
    status: "لم يبدأ",
    statusKind: "idle",
    date: "لم يُحدّد بعد",
    start: "لم يُحدّد بعد",
    stepNumber: "",
  }));

  const totalServices = serviceRows.length;
  const completedCount = 0;
  const progressPercent = 0;

  const heroDescription = meta.isPackage
    ? `أُرسل طلب ${meta.packageTitle} إلى ${meta.workshopName}.\nبانتظار موافقة الورشة؛ لم يبدأ التنفيذ بعد.`
    : `أُرسل طلب خدمات إلى ${meta.workshopName}.\nبانتظار موافقة الورشة؛ لم يبدأ التنفيذ بعد.`;

  const lastActionTitle = meta.isPackage
    ? "تم إرسال طلب الباقة"
    : "تم إرسال طلب الخدمات";

  return {
    mode: "pending",
    emptyReason: null,
    personal,
    property,
    selection,
    displayName,
    propertyHeadline,
    propertyMeta,
    packageTitle: meta.packageTitle,
    workshopName: meta.workshopName,
    priceLabel: meta.priceLabel,
    capacity: meta.capacity,
    verified: meta.verified,
    tags: meta.tags,
    serviceRows,
    completedCount,
    totalServices,
    progressPercent,
    progressPercentLabel: `${toEasternDigits(progressPercent)}٪`,
    completedLabel: `${toEasternDigits(completedCount)} من ${toEasternDigits(totalServices)} خدمات مكتملة`,
    stagesBadgeLabel: "لم يبدأ التنفيذ",
    heroTitle: "تم إرسال طلبك بنجاح",
    heroDescription,
    heroCtaLabel: "تفاصيل الطلب",
    propertyCardTitle: "حالة العقار",
    propertyBadge: "بانتظار القبول",
    progressLabel: "نسبة إنجاز الأعمال",
    currentStageLabel: "الطلب بانتظار قبول الورشة",
    executorLabel: `الجهة المطلوبة: ${meta.workshopName}`,
    nextServiceLabel: "تظهر مراحل الأعمال بعد قبول الطلب.",
    updateCardTitle: "حالة طلبك",
    updateBadge: "بانتظار الرد",
    updateWorkshopLine: `الطلب مُرسل إلى ${meta.workshopName}`,
    lastActionKicker: "آخر إجراء",
    lastActionTitle,
    lastActionBody: "لم تقبل الورشة الطلب بعد، ولم تبدأ أي أعمال على العقار.",
    nextStepTitle: "التالي: قبول الورشة للطلب",
    nextStepHint: "ثم تنسيق المعاينة",
    contactHint: "يمكنك التواصل للاستفسار عن طلبك",
    contactCtaLabel: "تواصل الآن",
    packageSectionTitle: "الباقة المطلوبة",
    packageCtaLabel: "تفاصيل الطلب",
    stagesTitle: "الخدمات المطلوبة",
    stagesDateHeader: "بدء التنفيذ",
    timelineTitle: "طلبك الآن",
    timeline: TIMELINE_STEPS.map((step) => {
      if (step.id === "sent") return { ...step, state: "done" };
      if (step.id === "awaiting") return { ...step, state: "current" };
      return { ...step, state: "todo" };
    }),
    rating: null,
    ratingDeferred: false,
    hasSubmittedRating: false,
  };
}
