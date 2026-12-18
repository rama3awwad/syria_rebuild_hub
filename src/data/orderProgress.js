/**
 * Shared progress tasks: provider edits → beneficiary قيد الترميم UI.
 */

export const TASK_STATUS_OPTIONS = [
  { id: "done", label: "مكتمل" },
  { id: "active", label: "قيد التنفيذ" },
  { id: "todo", label: "مجدول" },
];

const STATUS_LABEL = {
  done: "مكتمل",
  active: "قيد التنفيذ",
  todo: "مجدول",
};

/**
 * Default stages seeded when a workshop accepts an order.
 * All start as مجدول — execution has not begun yet.
 */
export const DEFAULT_PROGRESS_TASKS = [
  { id: "water", name: "مياه", dueDate: "28-11-2026", status: "todo" },
  { id: "plumbing", name: "سباكة", dueDate: "28-11-2026", status: "todo" },
  {
    id: "tiling",
    name: "تلبيس وبلاط",
    dueDate: "02-12-2026",
    status: "todo",
  },
  { id: "paint", name: "دهان", dueDate: "13-12-2026", status: "todo" },
  {
    id: "insulation",
    name: "عزل وسقف",
    dueDate: "15-12-2026",
    status: "todo",
  },
];

export function normalizeTaskStatus(value) {
  if (value === "done" || value === "active" || value === "todo") return value;
  if (value === "مكتمل") return "done";
  if (value === "قيد التنفيذ") return "active";
  if (value === "مجدول" || value === "لم يبدأ") return "todo";
  return "todo";
}

export function normalizeProgressTasks(tasks) {
  if (!Array.isArray(tasks)) return [];
  return tasks
    .map((task, index) => {
      if (!task || typeof task !== "object") return null;
      const name = String(task.name ?? task.label ?? "").trim();
      const dueDate = String(task.dueDate ?? task.date ?? "").trim();
      if (!name && !dueDate) return null;
      return {
        id:
          typeof task.id === "string" && task.id
            ? task.id
            : `task-${index + 1}`,
        name: name || `مهمة ${index + 1}`,
        dueDate,
        status: normalizeTaskStatus(task.status ?? task.statusKind),
      };
    })
    .filter(Boolean);
}

export function createDefaultProgressTasks(selection) {
  if (selection?.type === "provider" && selection.services?.length) {
    return selection.services.map((service, index) => ({
      id: service.id || `svc-${index + 1}`,
      name: service.label || `خدمة ${index + 1}`,
      dueDate: "",
      status: "todo",
    }));
  }
  return DEFAULT_PROGRESS_TASKS.map((task) => ({ ...task }));
}

function toEasternDigits(value) {
  return String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

export function tasksToServiceRows(tasks) {
  return normalizeProgressTasks(tasks).map((task, index) => ({
    id: task.id,
    label: task.name,
    status: STATUS_LABEL[task.status] || STATUS_LABEL.todo,
    statusKind: task.status,
    date: task.dueDate || "لم يُحدّد بعد",
    stepNumber: String(index + 1),
  }));
}

/**
 * Build the dynamic copy/numbers for homeowner قيد الترميم from workshop tasks.
 */
export function summarizeProgressTasks(tasks, { workshopName, packageTitle } = {}) {
  const normalized = normalizeProgressTasks(tasks);
  const totalServices = normalized.length;
  const completedCount = normalized.filter((task) => task.status === "done").length;
  const active = normalized.find((task) => task.status === "active") || null;
  const next = normalized.find((task) => task.status === "todo") || null;
  const progressPercent =
    totalServices === 0
      ? 0
      : Math.round((completedCount / totalServices) * 100);

  const currentName = active?.name || next?.name || "—";
  const nextName = next?.name || (active ? "—" : null);

  let lastActionKicker = "آخر تحديث";
  let lastActionTitle = "تم تحديث مراحل العمل";
  let lastActionBody = `حدّثت ${workshopName || "الورشة"} خطة التنفيذ.`;
  let nextStepTitle = "التالي: متابعة التنفيذ";
  let nextStepHint = "حسب خطة الورشة";

  if (active) {
    lastActionKicker = "يجري الآن";
    lastActionTitle = `بدء أعمال ${active.name}`;
    lastActionBody = packageTitle
      ? `تنفيذ أعمال ${active.name} ضمن ${packageTitle}.`
      : `جاري تنفيذ أعمال ${active.name}.`;
    if (next) {
      nextStepTitle = `التالي: أعمال ${next.name}`;
      nextStepHint = `بعد الانتهاء من ${active.name}`;
    } else {
      nextStepTitle = "التالي: إنهاء المرحلة الحالية";
      nextStepHint = active.name;
    }
  } else if (completedCount === totalServices && totalServices > 0) {
    lastActionKicker = "آخر تحديث";
    lastActionTitle = "اكتملت مراحل التنفيذ الحالية";
    lastActionBody = "أنهت الورشة كل المهام المسجّلة في الخطة.";
    nextStepTitle = "بانتظار تأكيد الاكتمال";
    nextStepHint = "من جهة الورشة";
  } else if (next) {
    lastActionKicker = "مجدول";
    lastActionTitle = `التالي: ${next.name}`;
    lastActionBody = "لم تبدأ الورشة مرحلة نشطة بعد.";
    nextStepTitle = `التالي: أعمال ${next.name}`;
    nextStepHint = "بانتظار بدء التنفيذ";
  }

  return {
    serviceRows: tasksToServiceRows(normalized),
    completedCount,
    totalServices,
    progressPercent,
    progressPercentLabel: `${toEasternDigits(progressPercent)}٪`,
    completedLabel: `${toEasternDigits(completedCount)} من ${toEasternDigits(totalServices)} خدمات مكتملة`,
    stagesBadgeLabel: `${toEasternDigits(completedCount)} من ${toEasternDigits(totalServices)} مكتملة`,
    currentStageLabel: active
      ? `المرحلة الحالية: ${active.name}`
      : completedCount === totalServices && totalServices > 0
        ? "اكتملت المراحل المسجّلة"
        : next
          ? `المرحلة التالية: ${next.name}`
          : "بانتظار تحديث الورشة",
    nextServiceLabel: nextName && nextName !== "—"
      ? `الخدمة التالية: ${nextName}`
      : active
        ? "لا توجد خدمة تالية مسجّلة بعد."
        : "تظهر الخدمات بعد تحديث الورشة.",
    lastActionKicker,
    lastActionTitle,
    lastActionBody,
    nextStepTitle,
    nextStepHint,
    currentStageName: currentName,
  };
}
