import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import "./OrderDetailsModal.css";

/**
 * Provider order details — Figma Frame 15 / Group 23 (1195×578).
 */
export default function OrderDetailsModal({
  details,
  canAccept,
  acceptDisabled = false,
  acceptDisabledReason = "",
  onAccept,
  onCancel,
}) {
  const titleId = useId();
  const acceptRef = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    const target =
      canAccept && !acceptDisabled ? acceptRef.current : cancelRef.current;
    target?.focus();
  }, [canAccept, acceptDisabled, details?.orderId]);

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
      onCancel();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  if (!details) return null;

  const { property, servicesMain, servicesSide, totalCostLabel } = details;

  return createPortal(
    <div
      className="order-details-modal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        className="order-details-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <section className="odm__property" aria-labelledby={titleId}>
          <h2 id={titleId} className="odm__section-title">
            تفاصيل الطلب
          </h2>

          <dl className="odm__property-list">
            <div className="odm__field">
              <dt>عنوان العقار</dt>
              <dd>
                <span className="odm__value-box">{property.address}</span>
              </dd>
            </div>
            <div className="odm__field">
              <dt>مساحة العقار</dt>
              <dd>
                <span className="odm__value-box">{property.area}</span>
              </dd>
            </div>
            <div className="odm__field">
              <dt>عدد الطوابق</dt>
              <dd>
                <span className="odm__value-box odm__value-box--muted">
                  {property.floors}
                </span>
              </dd>
            </div>
            <div className="odm__field">
              <dt>نوع العقار</dt>
              <dd>
                <span className="odm__value-box">{property.type}</span>
              </dd>
            </div>
          </dl>
        </section>

        <section className="odm__services" aria-label="تفاصيل الخدمات">
          <h3 className="odm__section-title">تفاصيل الخدمات</h3>

          <div className="odm__service-columns">
            <ul className="odm__service-col odm__service-col--main">
              {servicesMain.map((item) => (
                <li key={item.id} className="odm__service-row">
                  <span className="odm__service-name">{item.name}</span>
                  <span
                    className={`odm__severity-box${
                      item.severityTone === "dark"
                        ? " odm__severity-box--dark"
                        : ""
                    }`}
                  >
                    {item.severity}
                  </span>
                </li>
              ))}
            </ul>

            <div className="odm__service-col odm__service-col--side">
              <ul className="odm__service-col-list">
                {servicesSide.map((item) => (
                  <li key={item.id} className="odm__service-row">
                    <span className="odm__service-name">{item.name}</span>
                    <span className="odm__severity-box">{item.severity}</span>
                  </li>
                ))}
              </ul>

              <div className="odm__cost" aria-label="الكلفة النهائية">
                <span className="odm__cost-label">الكلفة النهائية :</span>
                <span className="odm__cost-value">{totalCostLabel}</span>
              </div>
            </div>
          </div>
        </section>

        <div className="odm__actions">
          {canAccept ? (
            <button
              type="button"
              className="odm__btn odm__btn--accept"
              ref={acceptRef}
              onClick={onAccept}
              disabled={acceptDisabled}
              title={acceptDisabled ? acceptDisabledReason : undefined}
              aria-disabled={acceptDisabled}
            >
              قبول
            </button>
          ) : null}
          <button
            type="button"
            className={`odm__btn odm__btn--cancel${
              canAccept ? "" : " odm__btn--cancel-solo"
            }`}
            ref={cancelRef}
            onClick={onCancel}
          >
            الغاء
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
