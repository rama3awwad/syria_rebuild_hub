import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import "./ProviderCustomerRatingModal.css";

function CelebrationHouse() {
  return (
    <svg
      className="pcr-modal__art"
      viewBox="0 0 474 254"
      width="474"
      height="254"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="237" cy="148" rx="114" ry="84" fill="#F0F6F1" />
      <line
        x1="120"
        y1="198"
        x2="354"
        y2="198"
        stroke="#CBD8CF"
        strokeWidth="1.3"
      />
      <path
        d="M168 118 L237 62 L306 118 Z"
        fill="#17665A"
        stroke="#347C6D"
        strokeWidth="1.1"
      />
      <rect
        x="178"
        y="118"
        width="118"
        height="80"
        rx="4"
        fill="#E3F0E8"
        stroke="#9AA59F"
        strokeWidth="1.1"
      />
      <rect x="178" y="118" width="118" height="10" fill="#D2E3D8" />
      <rect
        x="192"
        y="142"
        width="32"
        height="36"
        rx="2"
        fill="#FBF7ED"
        stroke="#9AA59F"
        strokeWidth="1.1"
      />
      <line x1="208" y1="142" x2="208" y2="178" stroke="#9AA59F" strokeWidth="1.1" />
      <line x1="192" y1="160" x2="224" y2="160" stroke="#9AA59F" strokeWidth="1.1" />
      <rect
        x="250"
        y="142"
        width="32"
        height="36"
        rx="2"
        fill="#FBF7ED"
        stroke="#9AA59F"
        strokeWidth="1.1"
      />
      <line x1="266" y1="142" x2="266" y2="178" stroke="#9AA59F" strokeWidth="1.1" />
      <line x1="250" y1="160" x2="282" y2="160" stroke="#9AA59F" strokeWidth="1.1" />
      <path
        d="M224 198 V148 H250 V198"
        fill="#FBF7ED"
        stroke="#9AA59F"
        strokeWidth="1.1"
      />
      <circle cx="244" cy="174" r="2.2" fill="#17665A" />
      <rect
        x="220"
        y="196"
        width="34"
        height="6"
        fill="#D4E1D7"
        stroke="#9AA59F"
        strokeWidth="1"
      />
      <circle
        cx="318"
        cy="188"
        r="22"
        fill="#17665A"
        stroke="#FFFFFF"
        strokeWidth="3.4"
      />
      <path
        d="M308 188.5 314.5 195 328 180"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StarIcon({ filled }) {
  return (
    <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true" focusable="false">
      <path
        d="M18 5.2 21.6 13.4 30.5 14.4 23.9 20.4 25.8 29.2 18 24.7 10.2 29.2 12.1 20.4 5.5 14.4 14.4 13.4Z"
        fill={filled ? "#EFBD77" : "none"}
        stroke="#EFBD77"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Provider view of customer rating after a completed order.
 * Matches the Figma celebration / feedback summary for workshops.
 */
export default function ProviderCustomerRatingModal({
  order,
  workshopName,
  onClose,
}) {
  const titleId = useId();
  const closeRef = useRef(null);
  const rating = Math.max(0, Math.min(5, Math.round(order?.rating ?? 0)));
  const comment = String(order?.ratingComment ?? "").trim();
  const serviceLabel = order?.packageTitle || order?.title || "خدمة الترميم";

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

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
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!order) return null;

  return createPortal(
    <div
      className="pcr-modal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="pcr-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <button
          type="button"
          className="pcr-modal__close"
          aria-label="إغلاق نافذة تقييم العميل"
          ref={closeRef}
          onClick={onClose}
        >
          <svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true">
            <path
              d="M6 6 16 16M16 6 6 16"
              fill="none"
              stroke="#627570"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <CelebrationHouse />

        <span className="pcr-modal__badge">اكتملت الخدمة</span>
        <h2 id={titleId} className="pcr-modal__title">
          بورك مجهودك، اكتمل إعمار العقار!
        </h2>
        <p className="pcr-modal__desc">
          {`أنهت ${workshopName} أعمال الترميم لـ${order.client}.`}
        </p>

        <div className="pcr-modal__summary">
          <div className="pcr-modal__summary-item">
            <span className="pcr-modal__summary-label">الخدمة المكتملة</span>
            <span className="pcr-modal__summary-value">{serviceLabel}</span>
          </div>
          <div className="pcr-modal__summary-item">
            <span className="pcr-modal__summary-label">مقدم الخدمة</span>
            <span className="pcr-modal__summary-value pcr-modal__summary-value--accent">
              {workshopName}
            </span>
          </div>
        </div>

        <p className="pcr-modal__prompt">ما تقييم العميل للخدمة؟</p>
        <div
          className="pcr-modal__stars"
          role="img"
          aria-label={`تقييم العميل ${rating} من 5`}
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <span
              key={value}
              className={`pcr-modal__star${rating >= value ? " is-active" : ""}`}
            >
              <StarIcon filled={rating >= value} />
            </span>
          ))}
        </div>

        <p className="pcr-modal__review-label">رأي العميل عنك</p>
        <div className="pcr-modal__review-box" role="note">
          {comment || "لم يترك العميل تعليقًا نصيًا."}
        </div>
      </div>
    </div>,
    document.body,
  );
}
