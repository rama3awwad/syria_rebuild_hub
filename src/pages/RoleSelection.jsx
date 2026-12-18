import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  resetVisitorDemoState,
  startWalkthrough,
} from "../data/demoWalkthrough.js";
import "./RoleSelection.css";

export default function RoleSelection() {
  const navigate = useNavigate();
  const [resetFlash, setResetFlash] = useState(false);

  const chooseRole = (role) => {
    // Keep current visitor data so beneficiary orders stay visible to the provider.
    localStorage.setItem("emaar_role", role);
    if (role === "beneficiary") {
      navigate("/beneficiary/personal-info");
      return;
    }
    navigate("/provider/profile");
  };

  const startFreshVisitor = () => {
    resetVisitorDemoState();
    setResetFlash(true);
    window.setTimeout(() => setResetFlash(false), 2200);
  };

  const startOrderFlowDemo = () => {
    // Guided presenter path: clear then seed a coherent demo order.
    resetVisitorDemoState();
    const result = startWalkthrough();
    if (result.ok) {
      navigate(result.path);
    }
  };

  return (
    <main className="role-selection">
      <div className="role-selection__scaler">
        <div className="role-selection__frame" role="presentation">
          <img
            className="role-selection__art"
            src="/illustrations/role-selection-art.svg"
            alt=""
            aria-hidden="true"
            decoding="async"
          />

          <h1 className="role-selection__title">حدد مسارك لتستفيد من المنصة</h1>

          <div className="role-selection__actions" role="group" aria-label="اختيار نوع الحساب">
            <button
              type="button"
              className="role-selection__btn role-selection__btn--primary-path"
              onClick={() => chooseRole("beneficiary")}
            >
              مستفيد من خدمات الإعمار
            </button>

            <button
              type="button"
              className="role-selection__btn role-selection__btn--provider-path"
              onClick={() => chooseRole("provider")}
            >
              مقدم خدمة / عامل أو صاحب ورشة
            </button>
          </div>

          <div className="role-selection__ground" aria-hidden="true" />
        </div>
      </div>

      <div className="role-selection__demo-entry">
        <button
          type="button"
          className="role-selection__demo-btn role-selection__demo-btn--reset"
          onClick={startFreshVisitor}
        >
          زائر جديد — ابدأ من الصفر
        </button>
        <button
          type="button"
          className="role-selection__demo-btn"
          onClick={startOrderFlowDemo}
        >
          عرض مسار الطلب (ديمو للمستفيد + الورشة)
        </button>
      </div>

      {resetFlash ? (
        <p className="role-selection__reset-flash" role="status" aria-live="polite">
          تم مسح بيانات الزائر السابق. يمكن للزائر الجديد البدء الآن.
        </p>
      ) : null}
    </main>
  );
}
