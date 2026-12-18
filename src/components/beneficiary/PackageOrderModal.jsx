import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  IconBadgeCheck,
  tagIcon,
} from "../../assets/servicesIcons.jsx";
import "./PackageOrderModal.css";

/**
 * Modal 6 — تأكيد طلب الباقة
 * Phase A/B: confirm details → success summary (Figma screenshots).
 */
export default function PackageOrderModal({
  phase,
  pkg,
  note,
  onNoteChange,
  onConfirm,
  onCancel,
  onBackToServices,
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
  }, [phase, pkg?.id]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (phase === "success") onBackToServices();
        else onCancel();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, onCancel, onBackToServices]);

  if (!pkg) return null;

  return createPortal(
    <div
      className="pkg-order-modal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          if (phase === "success") onBackToServices();
          else onCancel();
        }
      }}
    >
      <div
        className={`pkg-order-modal__dialog pkg-order-modal__dialog--${phase}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
        tabIndex={-1}
      >
        {phase === "confirm" ? (
          <ConfirmView
            titleId={titleId}
            pkg={pkg}
            note={note}
            onNoteChange={onNoteChange}
            onConfirm={onConfirm}
            onCancel={onCancel}
            confirmBtnRef={confirmBtnRef}
          />
        ) : (
          <SuccessView
            titleId={titleId}
            pkg={pkg}
            onBackToServices={onBackToServices}
            onBackToDashboard={() => navigate("/beneficiary/home")}
            successPrimaryRef={successPrimaryRef}
          />
        )}
      </div>
    </div>,
    document.body,
  );
}

function ConfirmView({
  titleId,
  pkg,
  note,
  onNoteChange,
  onConfirm,
  onCancel,
  confirmBtnRef,
}) {
  return (
    <>
      <header className="pkg-order-modal__header">
        <div className="pkg-order-modal__heading">
          <h2 id={titleId} className="pkg-order-modal__title">
            {pkg.title}
          </h2>
          <p className="pkg-order-modal__subtitle">
            {pkg.workshop} — {pkg.capacity}
          </p>
        </div>
        {pkg.verified ? (
          <span className="pkg-order-modal__verified">
            <span>موثق</span>
            <IconBadgeCheck className="pkg-order-modal__verified-icon" />
          </span>
        ) : null}
      </header>

      <div className="pkg-order-modal__body">
        <div className="pkg-order-modal__main">
          <section className="pkg-order-modal__section" aria-labelledby={`${titleId}-about`}>
            <h3 id={`${titleId}-about`} className="pkg-order-modal__section-title">
              عن الباقة
            </h3>
            <p className="pkg-order-modal__about">{pkg.about}</p>
          </section>

          <section
            className="pkg-order-modal__section"
            aria-labelledby={`${titleId}-services`}
          >
            <h3 id={`${titleId}-services`} className="pkg-order-modal__section-title">
              الخدمات المشمولة
            </h3>
            <ul className="pkg-order-modal__services">
              {pkg.includedServices.map((service) => {
                const Icon = tagIcon(service.id);
                return (
                  <li key={service.id} className="pkg-order-modal__service">
                    <div className="pkg-order-modal__service-copy">
                      <span className="pkg-order-modal__service-name">
                        {service.label}
                      </span>
                      <span className="pkg-order-modal__service-desc">
                        {service.description}
                      </span>
                    </div>
                    <Icon className="pkg-order-modal__service-icon" />
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="pkg-order-modal__note-block">
            <div className="pkg-order-modal__note-label-row">
              <label
                className="pkg-order-modal__section-title"
                htmlFor={`${titleId}-note`}
              >
                ملاحظة للورشة
              </label>
              <span className="pkg-order-modal__optional">اختياري</span>
            </div>
            <textarea
              id={`${titleId}-note`}
              className="pkg-order-modal__note"
              rows={3}
              value={note}
              onChange={(event) => onNoteChange(event.target.value)}
              placeholder="أضف أي تفاصيل تساعد الورشة على فهم احتياج عقارك..."
            />
          </div>
        </div>

        <aside className="pkg-order-modal__aside">
          <div className="pkg-order-modal__summary">
            <h3 className="pkg-order-modal__section-title">ملخص الطلب</h3>
            <div className="pkg-order-modal__summary-row">
              <span className="pkg-order-modal__summary-label">الكلفة</span>
              <span className="pkg-order-modal__summary-price">{pkg.priceLabel}</span>
            </div>
            <div className="pkg-order-modal__summary-row">
              <span className="pkg-order-modal__summary-label">مقدم الخدمة</span>
              <span className="pkg-order-modal__summary-value">{pkg.workshop}</span>
            </div>
            <div className="pkg-order-modal__summary-row">
              <span className="pkg-order-modal__summary-label">
                العقار المرتبط بالطلب
              </span>
              <span className="pkg-order-modal__summary-value">
                {pkg.linkedPropertyLabel}
              </span>
            </div>
          </div>
          <p className="pkg-order-modal__aside-hint">
            <strong>قبل بدء التنفيذ</strong>
            {" — "}
            راجع التفاصيل وموعد المعاينة مع الورشة قبل بدء التنفيذ.
          </p>
        </aside>
      </div>

      <footer className="pkg-order-modal__footer">
        <div className="pkg-order-modal__prompt">
          <p className="pkg-order-modal__prompt-title">
            هل تريد تأكيد طلب هذه الباقة؟
          </p>
          <p className="pkg-order-modal__prompt-sub">
            سيُرسل الطلب إلى الورشة للمراجعة والقبول.
          </p>
        </div>
        <div className="pkg-order-modal__actions">
          <button
            type="button"
            className="pkg-order-modal__btn pkg-order-modal__btn--primary"
            ref={confirmBtnRef}
            onClick={onConfirm}
          >
            تأكيد الطلب
          </button>
          <button
            type="button"
            className="pkg-order-modal__btn pkg-order-modal__btn--ghost"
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
  pkg,
  onBackToServices,
  onBackToDashboard,
  successPrimaryRef,
}) {
  return (
    <div className="pkg-order-modal__success">
      <h2 id={titleId} className="pkg-order-modal__success-title">
        تم استلام طلبك
      </h2>
      <p className="pkg-order-modal__success-sub">
        سنراجع الطلب ونعود إليك قريبًا
      </p>

      <dl className="pkg-order-modal__success-summary">
        <div className="pkg-order-modal__success-row">
          <dt>الباقة</dt>
          <dd>{pkg.title}</dd>
        </div>
        <div className="pkg-order-modal__success-row">
          <dt>التكلفة التقديرية</dt>
          <dd>{pkg.priceLabel}</dd>
        </div>
        <div className="pkg-order-modal__success-row">
          <dt>الحالة</dt>
          <dd>
            <span className="pkg-order-modal__status">طلب جديد</span>
          </dd>
        </div>
      </dl>

      <p className="pkg-order-modal__demo-hint">
        يمكنك متابعة الطلب من لوحة التحكم
      </p>

      <div className="pkg-order-modal__success-actions">
        <button
          type="button"
          className="pkg-order-modal__btn pkg-order-modal__btn--primary"
          ref={successPrimaryRef}
          onClick={onBackToDashboard}
        >
          العودة للوحة التحكم
        </button>
        <button
          type="button"
          className="pkg-order-modal__btn pkg-order-modal__btn--outline"
          onClick={onBackToServices}
        >
          العودة للخدمات
        </button>
      </div>
    </div>
  );
}
