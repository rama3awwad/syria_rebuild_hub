import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import { DEMO_CITIES } from "../../data/locations.js";
import {
  applyFieldValidity,
  getPersonalFieldError,
  normalizePersonalField,
  validatePersonalInfoForm,
} from "../../validation/personalInfoRules.js";
import "./PersonalInfo.css";

const STORAGE_KEY = "emaar_beneficiary_personal";

const TEXT_FIELDS = [
  {
    id: "firstName",
    label: "الاسم الأول",
    placeholder: "أدخل الاسم الأول",
    col: "right",
    row: 1,
    autoComplete: "given-name",
  },
  {
    id: "fatherName",
    label: "اسم الأب",
    placeholder: "أدخل اسم الأب",
    col: "middle",
    row: 1,
    autoComplete: "additional-name",
  },
  {
    id: "familyName",
    label: "الكنية",
    placeholder: "أدخل الكنية",
    col: "left",
    row: 1,
    autoComplete: "family-name",
  },
  {
    id: "nationalId",
    label: "الرقم الوطني",
    placeholder: "أدخل الرقم الوطني",
    col: "right",
    row: 2,
    inputMode: "numeric",
    maxLength: 11,
  },
  {
    id: "mobile",
    label: "رقم الموبايل",
    placeholder: "09XXXXXXXX",
    col: "middle",
    row: 2,
    inputMode: "tel",
    maxLength: 10,
    autoComplete: "tel",
  },
];

const EMPTY_FORM = {
  firstName: "",
  fatherName: "",
  familyName: "",
  nationalId: "",
  mobile: "",
  city: "",
  neighborhood: "",
};

function readSavedForm() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_FORM };
    return { ...EMPTY_FORM, ...JSON.parse(raw) };
  } catch {
    return { ...EMPTY_FORM };
  }
}

export default function BeneficiaryPersonalInfo() {
  const navigate = useNavigate();
  const [form, setForm] = useState(readSavedForm);

  const syncValidity = (id, value, nextForm) => {
    const el = document.getElementById(id);
    applyFieldValidity(el, getPersonalFieldError(id, value, nextForm));
  };

  const updateField = (id, rawValue) => {
    const value = normalizePersonalField(id, rawValue);
    setForm((prev) => {
      const next = { ...prev, [id]: value };
      queueMicrotask(() => syncValidity(id, value, next));
      return next;
    });
  };

  const handleBlur = (id) => {
    syncValidity(id, form[id], form);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const formEl = event.currentTarget;
    const errors = validatePersonalInfoForm(form);

    for (const id of Object.keys(EMPTY_FORM)) {
      applyFieldValidity(document.getElementById(id), errors[id] || "");
    }

    if (!formEl.reportValidity()) return;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    navigate("/beneficiary/property-info");
  };

  return (
    <main className="personal-info">
      <div className="personal-info__scaler">
        <div className="personal-info__frame">
          <Navbar activeKey="personal" />

          <img
            className="personal-info__art"
            src="/illustrations/beneficiary-personal-art.svg"
            alt=""
            aria-hidden="true"
            decoding="async"
          />

          <h1 className="personal-info__title">المعلومات الشخصية</h1>
          <p className="personal-info__subtitle">
            أدخل معلوماتك لنستطيع التواصل معك بوضوح
          </p>

          <form className="personal-info__form" onSubmit={handleSubmit} noValidate>
            {TEXT_FIELDS.map((field) => (
              <div
                key={field.id}
                className={`personal-info__field personal-info__field--${field.col} personal-info__field--row-${field.row}`}
              >
                <label className="personal-info__label" htmlFor={field.id}>
                  {field.label}
                </label>
                <input
                  id={field.id}
                  name={field.id}
                  className="personal-info__control"
                  type="text"
                  placeholder={field.placeholder}
                  inputMode={field.inputMode}
                  autoComplete={field.autoComplete || "off"}
                  maxLength={field.maxLength}
                  required
                  value={form[field.id]}
                  onChange={(e) => updateField(field.id, e.target.value)}
                  onBlur={() => handleBlur(field.id)}
                />
              </div>
            ))}

            <div className="personal-info__field personal-info__field--left personal-info__field--row-2">
              <label className="personal-info__label" htmlFor="city">
                المدينة
              </label>
              <div className="personal-info__select-wrap">
                <select
                  id="city"
                  name="city"
                  className={`personal-info__control personal-info__control--select${
                    form.city ? " has-value" : ""
                  }`}
                  required
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  onBlur={() => handleBlur("city")}
                >
                  <option value="" disabled>
                    اختر المدينة
                  </option>
                  {DEMO_CITIES.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.label}
                    </option>
                  ))}
                </select>
                <span className="personal-info__chevron" aria-hidden="true">
                  <svg width="14" height="8" viewBox="0 0 14 8" fill="none">
                    <path
                      d="M1 1.5L7 6.5L13 1.5"
                      stroke="#627570"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
            </div>

            <div className="personal-info__field personal-info__field--right personal-info__field--row-3">
              <label className="personal-info__label" htmlFor="neighborhood">
                الحي
              </label>
              <input
                id="neighborhood"
                name="neighborhood"
                className="personal-info__control"
                type="text"
                placeholder="أدخل اسم الحي"
                autoComplete="address-level3"
                maxLength={50}
                required
                value={form.neighborhood}
                onChange={(e) => updateField("neighborhood", e.target.value)}
                onBlur={() => handleBlur("neighborhood")}
              />
            </div>

            <button type="submit" className="personal-info__next">
              التالي
            </button>
          </form>

          <p className="personal-info__help">
            يرجى إدخال الأسماء والرقم الوطني كما وردت في الهوية الشخصية.
          </p>
          <p className="personal-info__hint">
            أكمل بياناتك للمتابعة إلى معلومات العقار
          </p>
        </div>
      </div>
    </main>
  );
}
