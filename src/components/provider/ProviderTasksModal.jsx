import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  DEFAULT_PROGRESS_TASKS,
  TASK_STATUS_OPTIONS,
  normalizeProgressTasks,
} from "../../data/orderProgress.js";
import "./ProviderTasksModal.css";

function createEmptyTask() {
  return {
    id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: "",
    dueDate: "",
    status: "todo",
  };
}

/**
 * Provider stage/tasks modal — Figma Frame 16 (+ status for homeowner sync).
 */
export default function ProviderTasksModal({
  orderId,
  initialTasks,
  onClose,
  onSave,
}) {
  const titleId = useId();
  const addRef = useRef(null);
  const [tasks, setTasks] = useState(() => {
    const normalized = normalizeProgressTasks(initialTasks);
    if (normalized.length > 0) return normalized;
    return DEFAULT_PROGRESS_TASKS.map((task) => ({ ...task }));
  });

  useEffect(() => {
    addRef.current?.focus();
  }, [orderId]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const persistAndClose = () => {
    onSave?.(
      normalizeProgressTasks(
        tasks.filter((task) => task.name.trim() || task.dueDate.trim()),
      ),
    );
    onClose();
  };

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onSave?.(
        normalizeProgressTasks(
          tasks.filter((task) => task.name.trim() || task.dueDate.trim()),
        ),
      );
      onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tasks, onSave, onClose]);

  const updateTask = (taskId, field, value) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, [field]: value } : task,
      ),
    );
  };

  const handleAdd = () => {
    setTasks((prev) => [...prev, createEmptyTask()]);
  };

  return createPortal(
    <div
      className="provider-tasks-modal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) persistAndClose();
      }}
    >
      <div
        className="provider-tasks-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="ptm__header">
          <h2 id={titleId} className="ptm__title">
            تحديد المهام المطلوبة مع المدة المتوقعة للانهاء
          </h2>
          <button
            type="button"
            className="ptm__add"
            ref={addRef}
            aria-label="إضافة مهمة"
            onClick={handleAdd}
          >
            <svg
              className="ptm__add-icon"
              viewBox="0 0 18 15"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M16.875 6.562H10.125V0.938C10.125 0.42 9.621 0 9 0C8.379 0 7.875 0.42 7.875 0.938V6.562H1.125C0.504 6.562 0 6.982 0 7.5C0 8.018 0.504 8.438 1.125 8.438H7.875V14.062C7.875 14.58 8.379 15 9 15C9.621 15 10.125 14.58 10.125 14.062V8.438H16.875C17.496 8.438 18 8.018 18 7.5C18 6.982 17.496 6.562 16.875 6.562Z"
                fill="#17665A"
              />
            </svg>
          </button>
        </div>

        <ul className="ptm__list" aria-label="المهام المطلوبة">
          {tasks.map((task, index) => (
            <li key={task.id} className="ptm__row">
              <label className="visually-hidden" htmlFor={`${titleId}-name-${index}`}>
                اسم المهمة {index + 1}
              </label>
              <input
                id={`${titleId}-name-${index}`}
                className="ptm__input ptm__input--task"
                type="text"
                value={task.name}
                placeholder="اسم المهمة"
                onChange={(event) =>
                  updateTask(task.id, "name", event.target.value)
                }
              />
              <label className="visually-hidden" htmlFor={`${titleId}-date-${index}`}>
                تاريخ الانتهاء المتوقع {index + 1}
              </label>
              <input
                id={`${titleId}-date-${index}`}
                className="ptm__input ptm__input--date"
                type="text"
                inputMode="numeric"
                value={task.dueDate}
                placeholder="يوم-شهر-سنة"
                onChange={(event) =>
                  updateTask(task.id, "dueDate", event.target.value)
                }
              />
              <label className="visually-hidden" htmlFor={`${titleId}-status-${index}`}>
                حالة المهمة {index + 1}
              </label>
              <select
                id={`${titleId}-status-${index}`}
                className="ptm__input ptm__input--status"
                value={task.status}
                onChange={(event) =>
                  updateTask(task.id, "status", event.target.value)
                }
              >
                {TASK_STATUS_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>

        <div className="ptm__actions">
          <button
            type="button"
            className="ptm__btn ptm__btn--done"
            onClick={persistAndClose}
          >
            تم
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
