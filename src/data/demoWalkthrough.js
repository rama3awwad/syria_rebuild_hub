/**
 * Guided presenter walkthrough across beneficiary + provider order flow.
 * Does not replace existing per-screen demo toggles.
 */

import {
  DEMO_BENEFICIARY_PERSONAL,
  DEMO_PROVIDER_PROFILE,
  createDemoPropertyForm,
} from "./demoSeed.js";
import {
  PERSONAL_STORAGE_KEY,
  PROPERTY_STORAGE_KEY,
} from "./beneficiaryProfile.js";
import {
  DEFAULT_PROGRESS_TASKS,
  normalizeProgressTasks,
} from "./orderProgress.js";
import { PROVIDER_PROFILE_KEY } from "./providerProfileStorage.js";
import {
  LINKED_ORDERS_KEY,
  ORDERS_SYNC_EVENT,
  acceptProviderOrder,
  clearLinkedOrders,
  createLinkedOrderFromSelection,
  saveProviderOrderTasks,
  syncLinkedOrderWithSelection,
} from "./providerOrderStorage.js";
import {
  SERVICES_STORAGE_KEY,
  clearServicesSelection,
  savePackageOrder,
  setSelectionStatus,
} from "./servicesSelection.js";

export const WALKTHROUGH_KEY = "emaar_demo_walkthrough";
export const WALKTHROUGH_UI_KEY = "emaar_demo_walkthrough_ui";
export const WALKTHROUGH_EVENT = "emaar-walkthrough-sync";

/** Mid-progress tasks shown after the workshop updates stages. */
export const WALKTHROUGH_UPDATED_TASKS = [
  { id: "water", name: "مياه", dueDate: "28-11-2026", status: "done" },
  { id: "plumbing", name: "سباكة", dueDate: "28-11-2026", status: "done" },
  {
    id: "tiling",
    name: "تلبيس وبلاط",
    dueDate: "02-12-2026",
    status: "active",
  },
  { id: "paint", name: "دهان", dueDate: "13-12-2026", status: "todo" },
  {
    id: "insulation",
    name: "عزل وسقف",
    dueDate: "15-12-2026",
    status: "todo",
  },
];

export const WALKTHROUGH_STEPS = [
  {
    id: "beneficiary_pending",
    title: "إرسال الطلب وبانتظار الموافقة",
    speaker:
      "المستفيد أرسل الطلب. الحالة بانتظار قبول الورشة، وواجهة التقدّم لم تظهر بعد.",
    path: "/beneficiary/home",
    role: "beneficiary",
    phase: "pending",
    ui: null,
  },
  {
    id: "provider_new",
    title: "طلب جديد عند الورشة",
    speaker: "نفس الطلب يظهر عند مقدم الخدمة. يمكن مراجعة التفاصيل ثم القبول.",
    path: "/provider/orders",
    role: "provider",
    phase: "pending",
    ui: { openOrderDetails: true },
  },
  {
    id: "beneficiary_progress",
    title: "بعد القبول — قيد الترميم",
    speaker:
      "بعد قبول الورشة يصبح الطلب قيد التنفيذ، وتظهر واجهة التقدّم عند مالك البيت.",
    path: "/beneficiary/home",
    role: "beneficiary",
    phase: "accepted",
    ui: null,
  },
  {
    id: "provider_tasks",
    title: "الورشة تحدّث المهام",
    speaker: "صاحب الورشة يحدّث المراحل والحالات من مودال المهام.",
    path: "/provider/orders",
    role: "provider",
    phase: "tasks_updated",
    ui: { openTasks: true },
  },
  {
    id: "beneficiary_updated",
    title: "المستفيد يرى التحديث",
    speaker:
      "نسبة الإنجاز والمراحل وبطاقة آخر تحديث تنعكس تلقائياً عند مالك البيت.",
    path: "/beneficiary/home",
    role: "beneficiary",
    phase: "tasks_updated",
    ui: null,
  },
  {
    id: "beneficiary_completed",
    title: "اكتمال الخدمة",
    speaker: "عرض حالة الاكتمال عند المستفيد بعد انتهاء الأعمال.",
    path: "/beneficiary/home",
    role: "beneficiary",
    phase: "completed",
    ui: null,
  },
];

function notifyWalkthrough() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(WALKTHROUGH_EVENT));
  window.dispatchEvent(new CustomEvent(ORDERS_SYNC_EVENT));
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function readWalkthroughState() {
  try {
    const raw = localStorage.getItem(WALKTHROUGH_KEY);
    if (!raw) return { active: false, stepIndex: 0 };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return { active: false, stepIndex: 0 };
    }
    return {
      active: Boolean(parsed.active),
      stepIndex: Number.isInteger(parsed.stepIndex) ? parsed.stepIndex : 0,
    };
  } catch {
    return { active: false, stepIndex: 0 };
  }
}

export function writeWalkthroughState(state, { silent = false } = {}) {
  writeJson(WALKTHROUGH_KEY, {
    active: Boolean(state.active),
    stepIndex: Math.max(0, Number(state.stepIndex) || 0),
  });
  if (!silent) notifyWalkthrough();
}

export function readWalkthroughUi() {
  try {
    const raw = sessionStorage.getItem(WALKTHROUGH_UI_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeWalkthroughUi(ui) {
  if (!ui) {
    sessionStorage.removeItem(WALKTHROUGH_UI_KEY);
    return;
  }
  sessionStorage.setItem(WALKTHROUGH_UI_KEY, JSON.stringify(ui));
}

export function clearWalkthroughUi() {
  sessionStorage.removeItem(WALKTHROUGH_UI_KEY);
}

function ensureDemoProfiles() {
  writeJson(PERSONAL_STORAGE_KEY, { ...DEMO_BENEFICIARY_PERSONAL });
  writeJson(PROPERTY_STORAGE_KEY, createDemoPropertyForm());
  writeJson(PROVIDER_PROFILE_KEY, { ...DEMO_PROVIDER_PROFILE });
}

function ensurePendingOrder() {
  const saved = savePackageOrder("partial", {
    note: "طلب ديمو لمسار العرض أمام الزائرين",
  });
  if (!saved.ok) return null;
  const linked = createLinkedOrderFromSelection(saved.selection);
  if (!linked.ok) return null;
  return linked;
}

function ensureAcceptedOrder() {
  const linked = ensurePendingOrder();
  if (!linked?.order?.id) return null;
  const accepted = acceptProviderOrder(linked.order.id);
  // Reset tasks to the fresh default (all scheduled) for a clear before/after.
  if (accepted.ok && accepted.order?.id) {
    saveProviderOrderTasks(
      accepted.order.id,
      DEFAULT_PROGRESS_TASKS.map((task) => ({ ...task })),
    );
  }
  return accepted;
}

function ensureUpdatedTasksOrder() {
  const accepted = ensureAcceptedOrder();
  const orderId = accepted?.order?.id;
  if (!orderId) return null;
  return saveProviderOrderTasks(
    orderId,
    normalizeProgressTasks(WALKTHROUGH_UPDATED_TASKS),
  );
}

function ensureCompletedOrder() {
  ensureUpdatedTasksOrder();
  const status = setSelectionStatus("completed");
  if (status.ok && status.selection) {
    syncLinkedOrderWithSelection(status.selection, "completed");
  }
  return status;
}

function applyPhase(phase) {
  ensureDemoProfiles();
  if (phase === "pending") return ensurePendingOrder();
  if (phase === "accepted") return ensureAcceptedOrder();
  if (phase === "tasks_updated") return ensureUpdatedTasksOrder();
  if (phase === "completed") return ensureCompletedOrder();
  return null;
}

function resolveUiPayload(step) {
  if (!step?.ui) return null;
  const selectionRaw = localStorage.getItem(SERVICES_STORAGE_KEY);
  let linkedOrderId = null;
  try {
    linkedOrderId = selectionRaw
      ? JSON.parse(selectionRaw)?.linkedOrderId
      : null;
  } catch {
    linkedOrderId = null;
  }
  if (!linkedOrderId) return null;
  return {
    orderId: linkedOrderId,
    openOrderDetails: Boolean(step.ui.openOrderDetails),
    openTasks: Boolean(step.ui.openTasks),
  };
}

/**
 * Apply a walkthrough step: data + optional UI cues + navigation target.
 * @returns {{ ok: boolean, path: string, step: object, stepIndex: number, total: number }}
 */
export function applyWalkthroughStep(stepIndex) {
  const total = WALKTHROUGH_STEPS.length;
  const safeIndex = Math.min(Math.max(stepIndex, 0), total - 1);
  const step = WALKTHROUGH_STEPS[safeIndex];

  applyPhase(step.phase);
  // Write UI cues before broadcasting, so the destination screen can read them.
  writeWalkthroughUi(resolveUiPayload(step));
  writeWalkthroughState({ active: true, stepIndex: safeIndex }, { silent: true });
  localStorage.setItem("emaar_role", step.role);
  notifyWalkthrough();

  return {
    ok: true,
    path: step.path,
    step,
    stepIndex: safeIndex,
    total,
  };
}

export function startWalkthrough() {
  return applyWalkthroughStep(0);
}

export function nextWalkthroughStep() {
  const { stepIndex } = readWalkthroughState();
  return applyWalkthroughStep(stepIndex + 1);
}

export function prevWalkthroughStep() {
  const { stepIndex } = readWalkthroughState();
  return applyWalkthroughStep(stepIndex - 1);
}

/**
 * Explicit “new visitor” reset: wipe interactive demo persistence
 * (orders, profiles, walkthrough) so the next guest starts empty.
 * Do not call this when merely switching beneficiary ↔ provider.
 */
export function resetVisitorDemoState() {
  clearServicesSelection();
  clearLinkedOrders();
  localStorage.removeItem(PERSONAL_STORAGE_KEY);
  localStorage.removeItem(PROPERTY_STORAGE_KEY);
  localStorage.removeItem(PROVIDER_PROFILE_KEY);
  writeWalkthroughState({ active: false, stepIndex: 0 }, { silent: true });
  clearWalkthroughUi();
  notifyWalkthrough();
}

export function stopWalkthrough() {
  writeWalkthroughState({ active: false, stepIndex: 0 });
  clearWalkthroughUi();
  notifyWalkthrough();
}

export function subscribeWalkthrough(onChange) {
  function handle() {
    onChange(readWalkthroughState());
  }
  function onStorage(event) {
    if (event.key === WALKTHROUGH_KEY || event.key === null) handle();
  }
  window.addEventListener(WALKTHROUGH_EVENT, handle);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(WALKTHROUGH_EVENT, handle);
    window.removeEventListener("storage", onStorage);
  };
}

/** Exported for tests / cleanup helpers. */
export function resetWalkthroughDataKeys() {
  return [
    WALKTHROUGH_KEY,
    WALKTHROUGH_UI_KEY,
    SERVICES_STORAGE_KEY,
    LINKED_ORDERS_KEY,
  ];
}
