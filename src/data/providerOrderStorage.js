/**
 * Shared demo order list for provider screens + link to beneficiary selection.
 * Homeowner create → provider "new"; provider accept → beneficiary "in_progress".
 */

import {
  formatDisplayName,
  readPersonalInfo,
  readPropertyInfo,
} from "./beneficiaryProfile.js";
import {
  DEMO_ORDERS,
  STATUS_META,
  getOrderDetails as getDemoOrderDetails,
} from "./providerOrders.js";
import {
  createDefaultProgressTasks,
  normalizeProgressTasks,
  summarizeProgressTasks,
} from "./orderProgress.js";
import {
  SERVICES_STORAGE_KEY,
  readServicesSelection,
  writeServicesSelection,
} from "./servicesSelection.js";

export const LINKED_ORDERS_KEY = "emaar_linked_orders";
export const ORDERS_SYNC_EVENT = "emaar-orders-sync";

function notifyOrdersSync() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ORDERS_SYNC_EVENT));
}

function readLinkedOrders() {
  try {
    const raw = localStorage.getItem(LINKED_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item.id === "string");
  } catch {
    return [];
  }
}

function writeLinkedOrders(orders) {
  localStorage.setItem(LINKED_ORDERS_KEY, JSON.stringify(orders));
  notifyOrdersSync();
  return orders;
}

/** Drop live demo orders so a new visitor does not inherit prior requests. */
export function clearLinkedOrders() {
  localStorage.removeItem(LINKED_ORDERS_KEY);
  notifyOrdersSync();
}

function propertyTypeLabel(property) {
  const type = property?.propertyType;
  if (type === "apartment") return "شقة";
  if (type === "commercial" || type === "shop") return "عقار تجاري";
  if (type === "villa") return "فيلا";
  if (type === "building") return "مبنى";
  return "منزل";
}

function buildClientName(personal) {
  const first = String(personal?.firstName ?? "").trim();
  const father = String(personal?.fatherName ?? "").trim();
  const family = String(personal?.familyName ?? "").trim();
  const full = [first, father, family].filter(Boolean).join(" ");
  if (full) return full;
  const short = formatDisplayName(personal);
  return short || "عميل إعمار";
}

function buildLocation(property) {
  const label = String(property?.location?.label ?? "").trim();
  if (label) return label;
  const joined = [property?.neighborhood, property?.city]
    .map((part) => String(part ?? "").trim())
    .filter(Boolean)
    .join("، ");
  return joined || "دمشق";
}

function buildPropertyBlock(property) {
  const address =
    String(property?.address ?? "").trim() ||
    String(property?.location?.address ?? "").trim() ||
    "دمشق — المزة، شارع الجلاء، بناء 18";
  const areaRaw = String(property?.area ?? "").trim();
  const floorsRaw = String(property?.floors ?? "").trim();

  return {
    address,
    area: areaRaw ? `${areaRaw} متر مربع` : "145 متر مربع",
    floors: floorsRaw || "2",
    type: propertyTypeLabel(property),
  };
}

function resolveServiceKey(selection) {
  if (selection?.type === "provider" && selection.serviceIds?.[0]) {
    return selection.serviceIds[0];
  }
  if (selection?.services?.[0]?.id) {
    return selection.services[0].id;
  }
  return "paint";
}

function resolveOrderTitle(selection) {
  if (selection?.type === "package") {
    return selection.title || "باقة ترميم";
  }
  const labels = (selection?.services ?? []).map((s) => s.label).filter(Boolean);
  if (labels.length === 1) return `طلب خدمة ${labels[0]}`;
  if (labels.length > 1) return `طلب خدمات (${labels.slice(0, 2).join(" و")})`;
  return selection?.title || "طلب خدمات ترميم";
}

function formatRelativeStamp(iso) {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) {
    return { primary: "اليوم", secondary: "الآن", sortDate: new Date().toISOString() };
  }
  const primary = date.toLocaleString("ar-SY", {
    hour: "numeric",
    minute: "2-digit",
  });
  return {
    primary: `اليوم، ${primary}`,
    secondary: "الآن",
    sortDate: date.toISOString(),
  };
}

function nextLinkedOrderId(existing) {
  const stamp = Date.now().toString().slice(-6);
  let candidate = `REQ-L${stamp}`;
  const ids = new Set(existing.map((o) => o.id));
  let n = 0;
  while (ids.has(candidate)) {
    n += 1;
    candidate = `REQ-L${stamp}-${n}`;
  }
  return candidate;
}

function isWalkthroughActive() {
  try {
    const raw = localStorage.getItem("emaar_demo_walkthrough");
    if (!raw) return false;
    return Boolean(JSON.parse(raw)?.active);
  } catch {
    return false;
  }
}

/**
 * Merge static demo rows with persisted linked/live orders.
 * Linked rows win on id collision and appear first.
 * During the guided walkthrough, only the live beneficiary order is shown.
 */
export function listProviderOrders() {
  const linked = readLinkedOrders();

  if (isWalkthroughActive()) {
    const live = linked.filter(
      (order) => order.source === "beneficiary" || order.linkedSelection,
    );
    return (live.length > 0 ? live : linked).map((order) => ({ ...order }));
  }

  const linkedIds = new Set(linked.map((o) => o.id));
  const demo = DEMO_ORDERS.filter((o) => !linkedIds.has(o.id)).map((o) => ({
    ...o,
  }));
  return [...linked.map((o) => ({ ...o })), ...demo];
}

export function findProviderOrder(orderId) {
  return listProviderOrders().find((o) => o.id === orderId) ?? null;
}

export function getLinkedOrderDetails(orderId) {
  const order = findProviderOrder(orderId);
  if (!order) {
    return getDemoOrderDetails(orderId);
  }

  const demoDetails = getDemoOrderDetails(orderId);
  return {
    orderId,
    property: order.property ?? demoDetails.property,
    servicesMain: order.servicesMain ?? demoDetails.servicesMain,
    servicesSide: order.servicesSide ?? demoDetails.servicesSide,
    totalCostLabel: order.totalCostLabel ?? demoDetails.totalCostLabel,
  };
}

/**
 * Create / replace the live beneficiary→provider order after homeowner confirms.
 * @returns {{ ok: true, order: object, selection: object } | { ok: false, error: string }}
 */
export function createLinkedOrderFromSelection(selection) {
  if (!selection || typeof selection !== "object") {
    return { ok: false, error: "لا يوجد طلب لحفظه عند مقدم الخدمة." };
  }

  const personal = readPersonalInfo();
  const property = readPropertyInfo();
  const stamp = formatRelativeStamp(selection.savedAt);
  const existing = readLinkedOrders().filter(
    (order) => !(order.source === "beneficiary" && order.linkedSelection),
  );

  const orderId =
    typeof selection.linkedOrderId === "string" && selection.linkedOrderId
      ? selection.linkedOrderId
      : nextLinkedOrderId([...existing, ...DEMO_ORDERS]);

  const withoutSameId = existing.filter((order) => order.id !== orderId);
  const service = resolveServiceKey(selection);
  const title = resolveOrderTitle(selection);
  const priceLabel =
    selection.type === "package" ? selection.priceLabel || "—" : "—";

  const selectionStatus =
    selection.status === "in_progress"
      ? "in_progress"
      : selection.status === "completed"
        ? "completed"
        : "pending";
  const providerMeta =
    selectionStatus === "in_progress"
      ? STATUS_META.in_progress
      : selectionStatus === "completed"
        ? STATUS_META.done
        : STATUS_META.new;
  const currentStage =
    selectionStatus === "in_progress"
      ? "بدء أعمال الترميم"
      : selectionStatus === "completed"
        ? "تم التسليم"
        : "بانتظار قبول الطلب";

  const order = {
    id: orderId,
    title,
    service,
    client: buildClientName(personal),
    location: buildLocation(property),
    property: buildPropertyBlock(property),
    totalCostLabel: priceLabel === "—" ? "قيد التسعير" : priceLabel,
    currentStage,
    etaPrimary: stamp.primary,
    etaSecondary: stamp.secondary,
    ...providerMeta,
    datePrimary: stamp.primary,
    dateSecondary: stamp.secondary,
    sortDate: stamp.sortDate,
    source: "beneficiary",
    linkedSelection: true,
    packageTitle: selection.type === "package" ? selection.title : undefined,
    note: selection.note,
  };

  writeLinkedOrders([order, ...withoutSameId]);

  const nextSelection = writeServicesSelection({
    ...selection,
    linkedOrderId: orderId,
    status:
      selectionStatus === "in_progress"
        ? "in_progress"
        : selectionStatus === "completed"
          ? "completed"
          : "new",
    statusLabel:
      selectionStatus === "in_progress"
        ? "قيد الترميم"
        : selectionStatus === "completed"
          ? "مكتمل"
          : "طلب جديد",
  });

  return { ok: true, order, selection: nextSelection };
}

function mapModeToProviderStatus(mode) {
  if (mode === "in_progress") return STATUS_META.in_progress;
  if (mode === "completed") return STATUS_META.done;
  return STATUS_META.new;
}

/** Keep linked provider row aligned when beneficiary demo status changes. */
export function syncLinkedOrderWithSelection(selection, mode) {
  if (!selection?.linkedOrderId) return null;
  const orders = readLinkedOrders();
  const index = orders.findIndex((o) => o.id === selection.linkedOrderId);
  if (index < 0) return null;

  const meta = mapModeToProviderStatus(mode);
  const next = [...orders];
  next[index] = {
    ...next[index],
    ...meta,
    currentStage:
      mode === "in_progress"
        ? "بدء أعمال الترميم"
        : mode === "completed"
          ? "تم التسليم"
          : "بانتظار قبول الطلب",
  };
  writeLinkedOrders(next);
  return next[index];
}

/**
 * Provider accept: move order to in_progress; if linked, unlock homeowner progress UI.
 * @returns {{ ok: boolean, orders: object[], linked: boolean, order: object | null }}
 */
export function acceptProviderOrder(orderId) {
  if (!orderId) {
    return { ok: false, orders: listProviderOrders(), linked: false, order: null };
  }

  let linked = readLinkedOrders();
  let target = linked.find((o) => o.id === orderId);

  if (!target) {
    const demo = DEMO_ORDERS.find((o) => o.id === orderId);
    if (!demo) {
      return { ok: false, orders: listProviderOrders(), linked: false, order: null };
    }
    // Persist override so accept survives refresh for demo rows too.
    target = { ...demo };
    linked = [target, ...linked.filter((o) => o.id !== orderId)];
  }

  const selection = readServicesSelection();
  const shouldLinkBeneficiary =
    target.source === "beneficiary" || selection?.linkedOrderId === orderId;

  // Fresh accept: always start from مجدول plan — never keep mid-progress demo statuses.
  const isFreshAccept =
    target.status === "new" ||
    target.status === "pending" ||
    !target.status;

  const seededTasks = isFreshAccept
    ? shouldLinkBeneficiary
      ? createDefaultProgressTasks(selection)
      : []
    : Array.isArray(target.tasks) && target.tasks.length > 0
      ? normalizeProgressTasks(target.tasks)
      : shouldLinkBeneficiary
        ? createDefaultProgressTasks(selection)
        : [];

  const progressSummary = summarizeProgressTasks(seededTasks, {
    workshopName: selection?.title || selection?.workshop,
    packageTitle: selection?.title,
  });

  const accepted = {
    ...target,
    ...STATUS_META.in_progress,
    tasks: seededTasks,
    currentStage:
      progressSummary.currentStageName && progressSummary.currentStageName !== "—"
        ? progressSummary.currentStageName
        : target.source === "beneficiary"
          ? "بدء أعمال الترميم"
          : target.currentStage || "قيد التنفيذ",
    tasksUpdatedAt: new Date().toISOString(),
  };

  linked = linked.map((o) => (o.id === orderId ? accepted : o));
  writeLinkedOrders(linked);

  if (shouldLinkBeneficiary && selection) {
    writeServicesSelection({
      ...selection,
      linkedOrderId: selection.linkedOrderId || orderId,
      status: "in_progress",
      statusLabel: "قيد الترميم",
      advancedAt: new Date().toISOString(),
      completedAt: undefined,
    });
    notifyOrdersSync();
  }

  return {
    ok: true,
    orders: listProviderOrders(),
    linked: Boolean(accepted.source === "beneficiary"),
    order: accepted,
  };
}

/**
 * Persist workshop task/stage edits and refresh provider row + homeowner progress.
 */
export function saveProviderOrderTasks(orderId, tasks) {
  if (!orderId) {
    return { ok: false, orders: listProviderOrders(), order: null };
  }

  const normalized = normalizeProgressTasks(tasks);
  let linked = readLinkedOrders();
  let target = linked.find((o) => o.id === orderId);

  if (!target) {
    const demo = DEMO_ORDERS.find((o) => o.id === orderId);
    if (!demo) {
      return { ok: false, orders: listProviderOrders(), order: null };
    }
    target = { ...demo };
    linked = [target, ...linked.filter((o) => o.id !== orderId)];
  }

  const selection = readServicesSelection();
  const summary = summarizeProgressTasks(normalized, {
    workshopName: selection?.title || selection?.workshop || target.client,
    packageTitle: selection?.title || target.packageTitle || target.title,
  });

  const updated = {
    ...target,
    tasks: normalized,
    tasksUpdatedAt: new Date().toISOString(),
    currentStage:
      summary.currentStageName && summary.currentStageName !== "—"
        ? summary.currentStageName
        : target.currentStage || "قيد التنفيذ",
  };

  // If every task is done on a linked homeowner job, keep in_progress until explicit complete.
  if (target.status === "new" || target.status === "pending") {
    Object.assign(updated, STATUS_META.in_progress);
  }

  linked = linked.map((o) => (o.id === orderId ? updated : o));
  writeLinkedOrders(linked);

  return {
    ok: true,
    orders: listProviderOrders(),
    order: updated,
  };
}

export function getOrderTasks(orderId) {
  const order = findProviderOrder(orderId);
  if (!order) return [];
  if (Array.isArray(order.tasks) && order.tasks.length > 0) {
    return normalizeProgressTasks(order.tasks);
  }
  const selection = readServicesSelection();
  if (order.source === "beneficiary" || selection?.linkedOrderId === orderId) {
    return createDefaultProgressTasks(selection);
  }
  return [];
}

/** Subscribe helper for provider/beneficiary UIs. */
export function subscribeOrdersSync(onChange) {
  function handleStorage(event) {
    if (
      event.key === LINKED_ORDERS_KEY ||
      event.key === SERVICES_STORAGE_KEY ||
      event.key === null
    ) {
      onChange();
    }
  }
  function handleCustom() {
    onChange();
  }
  window.addEventListener("storage", handleStorage);
  window.addEventListener(ORDERS_SYNC_EVENT, handleCustom);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(ORDERS_SYNC_EVENT, handleCustom);
  };
}
