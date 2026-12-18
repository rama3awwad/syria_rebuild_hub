import { useEffect, useId, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  IconBadgeCheck,
  tagIcon,
} from "../../assets/servicesIcons.jsx";
import {
  WORKSHOP_NOTE_MAX,
  formatServiceRequestPrompt,
} from "../../data/servicesSelection.js";
import "./WorkshopDetailsModal.css";

/**
 * Modal 7 — تفاصيل الورشة / طلب خدمة
 * Figma: 1280×864 · service toggles · contact · notes · confirm.
 */
export default function WorkshopDetailsModal({
  phase,
  provider,
  selectedServiceIds,
  onToggleService,
  note,
  onNoteChange,
  onConfirm,
  onCancel,
  onBackToServices,
  contactNotice,
  onContact,
  onDismissContact,
  confirmError,
}) {
  const navigate = useNavigate();
  const titleId = useId();
  const dialogRef = useRef(null);
  const confirmBtnRef = useRef(null);
  const successPrimaryRef = useRef(null);

  useEffect(() => {
    const focusTarget =
      phase === "success" ? successPrimaryRef.current : confirmBtnRef.current;
    focusTarget?.focus();
  }, [phase, provider?.id]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (contactNotice) {
        onDismissContact();
        return;
      }
      if (phase === "success") onBackToServices();
      else onCancel();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    phase,
    contactNotice,
    onCancel,
    onBackToServices,
    onDismissContact,
  ]);

  if (!provider) return null;

  return createPortal(
    <div
      className="workshop-modal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (phase === "success") onBackToServices();
        else onCancel();
      }}
    >
      <div
        className={`workshop-modal__dialog workshop-modal__dialog--${phase}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
        tabIndex={-1}
      >
        {phase === "details" ? (
          <DetailsView
            titleId={titleId}
            provider={provider}
            selectedServiceIds={selectedServiceIds}
            onToggleService={onToggleService}
            note={note}
            onNoteChange={onNoteChange}
            onConfirm={onConfirm}
            onCancel={onCancel}
            onContact={onContact}
            confirmBtnRef={confirmBtnRef}
            confirmError={confirmError}
          />
        ) : (
          <SuccessView
            titleId={titleId}
            provider={provider}
            selectedServiceIds={selectedServiceIds}
            onBackToServices={onBackToServices}
            onBackToDashboard={() => navigate("/beneficiary/home")}
            successPrimaryRef={successPrimaryRef}
          />
        )}

        {contactNotice ? (
          <div
            className="workshop-modal__toast"
            role="status"
            aria-live="polite"
          >
            <p>{contactNotice}</p>
            <button
              type="button"
              className="workshop-modal__toast-close"
              onClick={onDismissContact}
            >
              حسناً
            </button>
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

function DetailsView({
  titleId,
  provider,
  selectedServiceIds,
  onToggleService,
  note,
  onNoteChange,
  onConfirm,
  onCancel,
  onContact,
  confirmBtnRef,
  confirmError,
}) {
  const selectedServices = useMemo(() => {
    const selected = new Set(selectedServiceIds);
    return (provider.selectableServices ?? []).filter((service) =>
      selected.has(service.id),
    );
  }, [provider.selectableServices, selectedServiceIds]);

  const promptTitle = formatServiceRequestPrompt(selectedServices);
  const canConfirm = selectedServices.length > 0;
  const noteId = `${titleId}-note`;

  return (
    <>
      <header className="workshop-modal__header">
        <div className="workshop-modal__heading">
          <h2 id={titleId} className="workshop-modal__title">
            {provider.name}
          </h2>
          <p className="workshop-modal__subtitle">{provider.subtitle}</p>
        </div>
        {provider.verified ? (
          <span className="workshop-modal__verified">
            <span>موثق</span>
            <IconBadgeCheck className="workshop-modal__verified-icon" />
          </span>
        ) : null}
      </header>

      <div className="workshop-modal__divider" aria-hidden="true" />

      <div className="workshop-modal__body">
        <div className="workshop-modal__main">
          <section aria-labelledby={`${titleId}-about`}>
            <h3 id={`${titleId}-about`} className="workshop-modal__section-title">
              عن الورشة
            </h3>
            <p className="workshop-modal__about">
              {provider.about.split("\n").map((line, index, lines) => (
                <span key={line}>
                  {line}
                  {index < lines.length - 1 ? <br /> : null}
                </span>
              ))}
            </p>
          </section>

          <section aria-labelledby={`${titleId}-services`}>
            <h3
              id={`${titleId}-services`}
              className="workshop-modal__section-title"
            >
              اختر الخدمة المطلوبة
            </h3>
            <ul className="workshop-modal__services" role="list">
              {(provider.selectableServices ?? []).map((service) => {
                const selected = selectedServiceIds.includes(service.id);
                const Icon = selected ? IconCheck : tagIcon(service.id);
                return (
                  <li key={service.id}>
                    <button
                      type="button"
                      className={`workshop-modal__service${
                        selected ? " is-selected" : ""
                      }`}
                      aria-pressed={selected}
                      onClick={() => onToggleService(service.id)}
                    >
                      <span className="workshop-modal__service-label">
                        {service.label}
                      </span>
                      <Icon className="workshop-modal__service-icon" />
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="workshop-modal__hint">
              يمكنك اختيار خدمة واحدة أو أكثر حسب احتياج عقارك.
            </p>
          </section>

          <div className="workshop-modal__note-block">
            <div className="workshop-modal__note-label-row">
              <label className="workshop-modal__note-label" htmlFor={noteId}>
                وصف الأعمال المطلوبة
              </label>
              <span className="workshop-modal__optional">اختياري</span>
            </div>
            <textarea
              id={noteId}
              className="workshop-modal__note"
              rows={3}
              value={note}
              maxLength={WORKSHOP_NOTE_MAX}
              onChange={(event) => onNoteChange(event.target.value)}
              placeholder="مثال: دهان الجدران الداخلية، مع توضيح المساحة وحالة الجدران..."
            />
          </div>

          <p className="workshop-modal__property">
            العقار المرتبط بالطلب: {provider.linkedPropertyLabel}
          </p>
        </div>

        <aside className="workshop-modal__aside">
          <section
            className="workshop-modal__contact"
            aria-labelledby={`${titleId}-contact`}
          >
            <h3
              id={`${titleId}-contact`}
              className="workshop-modal__aside-title"
            >
              التواصل مع الورشة
            </h3>
            <p className="workshop-modal__aside-sub">
              نسّق تفاصيل الأعمال وموعد المعاينة.
            </p>
            <button
              type="button"
              className="workshop-modal__contact-btn"
              onClick={() => onContact("message")}
            >
              <span>مراسلة الورشة</span>
              <IconMessage className="workshop-modal__contact-icon" />
            </button>
            <button
              type="button"
              className="workshop-modal__contact-btn"
              onClick={() => onContact("call")}
            >
              <span>طلب اتصال</span>
              <IconPhone className="workshop-modal__contact-icon" />
            </button>
            <p className="workshop-modal__aside-foot">
              يمكنك التواصل مع الورشة قبل
              <br />
              تأكيد طلب الخدمة.
            </p>
          </section>

          <section
            className="workshop-modal__info"
            aria-labelledby={`${titleId}-info`}
          >
            <h3 id={`${titleId}-info`} className="workshop-modal__info-title">
              معلومات الورشة
            </h3>
            <dl className="workshop-modal__info-list">
              <div className="workshop-modal__info-row">
                <dt>نوع مقدم الخدمة</dt>
                <dd>{provider.providerTypeLabel}</dd>
              </div>
              <div className="workshop-modal__info-row">
                <dt>حجم الفريق</dt>
                <dd>{provider.teamSizeLabel}</dd>
              </div>
              <div className="workshop-modal__info-row">
                <dt>التخصصات</dt>
                <dd>{provider.specialtiesLabel}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>

      <div className="workshop-modal__divider" aria-hidden="true" />

      <footer className="workshop-modal__footer">
        <div className="workshop-modal__prompt">
          <p className="workshop-modal__prompt-title">{promptTitle}</p>
          <p className="workshop-modal__prompt-sub">
            سيُرسل طلبك إلى {provider.name} لمراجعة التفاصيل والتنسيق معك.
          </p>
          {confirmError ? (
            <p className="workshop-modal__error" role="alert">
              {confirmError}
            </p>
          ) : null}
        </div>
        <div className="workshop-modal__actions">
          <button
            type="button"
            className="workshop-modal__btn workshop-modal__btn--primary"
            ref={confirmBtnRef}
            onClick={onConfirm}
            disabled={!canConfirm}
          >
            تأكيد الطلب
          </button>
          <button
            type="button"
            className="workshop-modal__btn workshop-modal__btn--ghost"
            onClick={onCancel}
          >
            إلغاء
          </button>
        </div>
      </footer>
    </>
  );
}

function SuccessView({
  titleId,
  provider,
  selectedServiceIds,
  onBackToServices,
  onBackToDashboard,
  successPrimaryRef,
}) {
  const labels = (provider.selectableServices ?? [])
    .filter((service) => selectedServiceIds.includes(service.id))
    .map((service) => service.label)
    .join("، ");

  return (
    <div className="workshop-modal__success">
      <h2 id={titleId} className="workshop-modal__success-title">
        تم استلام طلبك
      </h2>
      <p className="workshop-modal__success-sub">
        سنراجع الطلب ونعود إليك قريبًا
      </p>

      <dl className="workshop-modal__success-summary">
        <div className="workshop-modal__success-row">
          <dt>الورشة</dt>
          <dd>{provider.name}</dd>
        </div>
        <div className="workshop-modal__success-row">
          <dt>الخدمات</dt>
          <dd>{labels || "—"}</dd>
        </div>
        <div className="workshop-modal__success-row">
          <dt>الحالة</dt>
          <dd>
            <span className="workshop-modal__status">طلب جديد</span>
          </dd>
        </div>
      </dl>

      <p className="workshop-modal__demo-hint">
        يمكنك متابعة الطلب من لوحة التحكم
      </p>

      <div className="workshop-modal__success-actions">
        <button
          type="button"
          className="workshop-modal__btn workshop-modal__btn--primary"
          ref={successPrimaryRef}
          onClick={onBackToDashboard}
        >
          العودة للوحة التحكم
        </button>
        <button
          type="button"
          className="workshop-modal__btn workshop-modal__btn--outline"
          onClick={onBackToServices}
        >
          العودة للخدمات
        </button>
      </div>
    </div>
  );
}

function IconCheck({ className }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M7.2 12.15 3.9 8.85l1.2-1.2 2.1 2.1 5.7-5.7 1.2 1.2-6.9 6.9Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconMessage({ className }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M19.5 4.5h-15A1.5 1.5 0 0 0 3 6v9a1.5 1.5 0 0 0 1.5 1.5H8.25L12 20.25 15.75 16.5H19.5A1.5 1.5 0 0 0 21 15V6a1.5 1.5 0 0 0-1.5-1.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M8 9.5h8M8 12.5h5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconPhone({ className }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M8.2 3.75h2.1l1.05 4.2-1.8 1.05a12.3 12.3 0 0 0 5.55 5.55l1.05-1.8 4.2 1.05v2.1c0 .83-.67 1.5-1.5 1.5C10.2 17.4 6.6 13.8 6.6 5.25c0-.83.67-1.5 1.6-1.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
