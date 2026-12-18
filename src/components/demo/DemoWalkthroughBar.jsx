import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  WALKTHROUGH_STEPS,
  nextWalkthroughStep,
  prevWalkthroughStep,
  readWalkthroughState,
  stopWalkthrough,
  subscribeWalkthrough,
} from "../../data/demoWalkthrough.js";
import "./DemoWalkthroughBar.css";

function toArabicDigits(value) {
  return String(value).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
}

/**
 * Presenter-only control bar for the guided order-flow walkthrough.
 * Mounted globally; hidden unless walkthrough is active.
 */
export default function DemoWalkthroughBar() {
  const navigate = useNavigate();
  const [state, setState] = useState(readWalkthroughState);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => subscribeWalkthrough(setState), []);

  useEffect(() => {
    const active = Boolean(state.active);
    document.body.classList.toggle("emaar-walkthrough-active", active);
    document.body.classList.toggle(
      "is-walkthrough-collapsed",
      active && collapsed,
    );
    return () => {
      document.body.classList.remove("emaar-walkthrough-active");
      document.body.classList.remove("is-walkthrough-collapsed");
    };
  }, [state.active, collapsed]);

  if (!state.active) return null;

  const total = WALKTHROUGH_STEPS.length;
  const stepIndex = Math.min(Math.max(state.stepIndex, 0), total - 1);
  const step = WALKTHROUGH_STEPS[stepIndex];
  const isFirst = stepIndex <= 0;
  const isLast = stepIndex >= total - 1;

  const go = (result) => {
    if (!result?.ok) return;
    navigate(result.path);
  };

  return (
    <div
      className={`demo-walkthrough${collapsed ? " is-collapsed" : ""}`}
      role="region"
      aria-label="مسار عرض الطلب"
    >
      <div className="demo-walkthrough__inner">
        <div className="demo-walkthrough__meta">
          <p className="demo-walkthrough__eyebrow">عرض مسار الطلب · ديمو</p>
          <p className="demo-walkthrough__title">{step.title}</p>
          <p className="demo-walkthrough__speaker">{step.speaker}</p>
        </div>

        <div className="demo-walkthrough__controls">
          <p className="demo-walkthrough__count" aria-live="polite">
            {toArabicDigits(stepIndex + 1)} / {toArabicDigits(total)}
          </p>
          <button
            type="button"
            className="demo-walkthrough__btn"
            disabled={isFirst}
            onClick={() => go(prevWalkthroughStep())}
          >
            السابق
          </button>
          <button
            type="button"
            className="demo-walkthrough__btn demo-walkthrough__btn--primary"
            disabled={isLast}
            onClick={() => go(nextWalkthroughStep())}
          >
            التالي
          </button>
          <button
            type="button"
            className="demo-walkthrough__btn demo-walkthrough__btn--ghost"
            onClick={() => setCollapsed((value) => !value)}
            aria-pressed={collapsed}
          >
            {collapsed ? "توسيع" : "تصغير"}
          </button>
          <button
            type="button"
            className="demo-walkthrough__btn demo-walkthrough__btn--ghost"
            onClick={() => {
              stopWalkthrough();
              navigate("/");
            }}
          >
            إنهاء
          </button>
        </div>
      </div>
    </div>
  );
}
