import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import {
  IconBadgeCheck,
  IconPeople,
  tagIcon,
} from "../../assets/servicesIcons.jsx";
import { buildDashboardState } from "../../data/dashboardState.js";
import {
  resolveProviderContactName,
  resolveProviderContactPhone,
} from "../../data/providerProfileStorage.js";
import {
  readWalkthroughState,
  subscribeWalkthrough,
} from "../../data/demoWalkthrough.js";
import {
  ORDERS_SYNC_EVENT,
  createLinkedOrderFromSelection,
  syncLinkedOrderWithSelection,
} from "../../data/providerOrderStorage.js";
import {
  RATING_COMMENT_MAX,
  deferServiceRating,
  readServicesSelection,
  saveServiceRating,
  setSelectionDemoStatus,
} from "../../data/servicesSelection.js";
import "./Home.css";

function readDashboard() {
  return buildDashboardState();
}

function StageMarker({ row }) {
  if (row.statusKind === "done") {
    return (
      <span className="home-page__table-index home-page__table-index--done" aria-hidden="true">
        <svg viewBox="0 0 14 14" width="14" height="14" focusable="false">
          <path
            d="M2.5 7.2 5.6 10.2 11.5 3.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }

  return (
    <span
      className={`home-page__table-index home-page__table-index--${row.statusKind}`}
      aria-hidden="true"
    >
      {row.stepNumber}
    </span>
  );
}

function CelebrationHouse() {
  return (
    <svg
      className="home-page__rating-art"
      viewBox="0 0 474 254"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="237" cy="148" rx="114" ry="84" fill="#F0F6F1" />
      <line x1="120" y1="198" x2="354" y2="198" stroke="#CBD8CF" strokeWidth="1.3" />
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
      <g fill="none" strokeWidth="2.1" strokeLinecap="round">
        <path d="M112 92 L128 108" stroke="#17665A" />
        <path d="M154 50 L162 64" stroke="#9DBBA6" />
        <path d="M278 42 L286 56" stroke="#9DBBA6" />
        <path d="M346 88 L360 102" stroke="#17665A" />
        <path d="M358 156 L370 164" stroke="#C4A365" />
        <path d="M110 174 L124 182" stroke="#9DBBA6" />
      </g>
      <circle cx="118" cy="128" r="3.5" fill="#17665A" />
      <circle cx="322" cy="68" r="3.5" fill="#9DBBA6" />
      <circle cx="182" cy="42" r="3.5" fill="#C4A365" />
      <circle cx="352" cy="120" r="3.5" fill="#9DBBA6" />
    </svg>
  );
}

function StarIcon({ filled }) {
  return (
    <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true" focusable="false">
      <path
        d="M18 5.2 21.6 13.4 30.5 14.4 23.9 20.4 25.8 29.2 18 24.7 10.2 29.2 12.1 20.4 5.5 14.4 14.4 13.4Z"
        fill={filled ? "#17665A" : "none"}
        stroke={filled ? "#17665A" : "#789288"}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function BeneficiaryHome() {
  const navigate = useNavigate();
  const [dash, setDash] = useState(readDashboard);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);
  const [ratingStars, setRatingStars] = useState(0);
  const [ratingComment, setRatingComment] = useState("");
  const [ratingError, setRatingError] = useState(null);
  const [ratingSubmittedNotice, setRatingSubmittedNotice] = useState(false);
  const [contactNotice, setContactNotice] = useState(null);
  const [walkthroughActive, setWalkthroughActive] = useState(
    () => readWalkthroughState().active,
  );
  const detailsTitleId = useId();
  const ratingTitleId = useId();
  const packageSectionRef = useRef(null);
  const boardRef = useRef(null);
  const detailsCloseRef = useRef(null);
  const ratingCloseRef = useRef(null);
  const noticeRef = useRef(null);
  const autoOpenedRatingRef = useRef(false);

  useEffect(() => {
    function refresh() {
      setDash(readDashboard());
    }
    function onStorage(event) {
      if (
        event.key === "emaar_beneficiary_services" ||
        event.key === "emaar_beneficiary_personal" ||
        event.key === "emaar_beneficiary_property" ||
        event.key === "emaar_linked_orders" ||
        event.key === null
      ) {
        refresh();
      }
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener(ORDERS_SYNC_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(ORDERS_SYNC_EVENT, refresh);
    };
  }, []);

  useEffect(
    () =>
      subscribeWalkthrough((state) => {
        setWalkthroughActive(Boolean(state.active));
        setDash(readDashboard());
      }),
    [],
  );

  // Older demo selections may lack linkedOrderId — publish them once to the provider list.
  useEffect(() => {
    const selection = readServicesSelection();
    if (!selection || selection.linkedOrderId) return;
    if (selection.status === "completed") return;
    const linked = createLinkedOrderFromSelection(selection);
    if (linked.ok) {
      setDash(readDashboard());
    }
  }, []);

  useEffect(() => {
    if (dash.mode !== "completed") {
      autoOpenedRatingRef.current = false;
      setRatingOpen(false);
      return;
    }
    if (
      !autoOpenedRatingRef.current &&
      !dash.hasSubmittedRating &&
      !dash.ratingDeferred
    ) {
      autoOpenedRatingRef.current = true;
      setRatingStars(0);
      setRatingComment("");
      setRatingError(null);
      setRatingOpen(true);
    }
  }, [dash.mode, dash.hasSubmittedRating, dash.ratingDeferred]);

  useEffect(() => {
    if (!detailsOpen) return undefined;
    detailsCloseRef.current?.focus();
    function onKeyDown(event) {
      if (event.key === "Escape") setDetailsOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailsOpen]);

  useEffect(() => {
    if (!ratingOpen) return undefined;
    ratingCloseRef.current?.focus();
    function onKeyDown(event) {
      if (event.key === "Escape") handleDeferRating();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [ratingOpen]);

  useEffect(() => {
    if (!contactNotice || !noticeRef.current) return;
    noticeRef.current.focus();
  }, [contactNotice]);

  function refreshDashboard() {
    setDash(readDashboard());
  }

  function openOrderDetails() {
    setDetailsOpen(true);
    packageSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }

  function openRatingModal() {
    setRatingStars(dash.rating?.stars ?? 0);
    setRatingComment(dash.rating?.comment ?? "");
    setRatingError(null);
    setRatingSubmittedNotice(false);
    setRatingOpen(true);
  }

  function closeRatingModal() {
    setRatingOpen(false);
    setRatingError(null);
  }

  function handleDeferRating() {
    if (!dash.hasSubmittedRating) {
      deferServiceRating();
      refreshDashboard();
    }
    closeRatingModal();
  }

  function handleSubmitRating() {
    if (ratingStars < 1) {
      setRatingError("اختر عدد النجوم أولاً لتتمكن من إرسال تقييمك.");
      return;
    }
    const result = saveServiceRating({
      stars: ratingStars,
      comment: ratingComment,
    });
    if (!result.ok) {
      setRatingError(result.error);
      return;
    }
    refreshDashboard();
    setRatingSubmittedNotice(true);
    closeRatingModal();
  }

  function handleHeroCta() {
    if (dash.mode === "pending" || dash.mode === "completed") {
      openOrderDetails();
      return;
    }
    boardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleContactWorkshop() {
    if (dash.mode === "completed") {
      openRatingModal();
      return;
    }
    const phone = resolveProviderContactPhone();
    const profileName = resolveProviderContactName();
    setContactNotice({
      kind: "contact",
      workshopName: profileName || dash.workshopName,
      phoneDisplay: phone.display,
      phoneTel: phone.tel,
      isDemoFallback: phone.source === "demo",
    });
  }

  function handleDemoMode(mode) {
    if (mode === "empty") {
      navigate("/beneficiary/services");
      return;
    }
    const result = setSelectionDemoStatus(mode);
    if (!result.ok) {
      setContactNotice({ kind: "error", message: result.error });
      return;
    }
    if (result.selection) {
      syncLinkedOrderWithSelection(result.selection, mode);
    }
    if (mode === "completed") {
      autoOpenedRatingRef.current = false;
    }
    refreshDashboard();
  }

  if (dash.mode === "empty") {
    return (
      <main className="home-page">
        <div className="home-page__scaler home-page__scaler--empty">
          <div className="home-page__frame home-page__frame--empty">
            <Navbar activeKey="home" />
            <EmptyHome dash={dash} onNavigate={navigate} />
          </div>
        </div>
      </main>
    );
  }

  const isProgress = dash.mode === "in_progress";
  const isCompleted = dash.mode === "completed";
  const showTimeline = !isProgress;
  const useStageMarkers = isProgress || isCompleted;
  const metaLine = `${dash.propertyMeta.area}    /    ${dash.propertyMeta.floors}    /    ${dash.packageTitle}`;
  const statusLabel = isCompleted
    ? "مكتمل"
    : isProgress
      ? "قيد الترميم"
      : "بانتظار القبول";
  const canSubmitRating = ratingStars >= 1;

  return (
    <main
      className={`home-page${isProgress ? " home-page--progress" : ""}${
        isCompleted ? " home-page--completed" : ""
      }`}
    >
      <div className="home-page__scaler">
        <div className="home-page__frame">
          <Navbar activeKey="home" />

          <section
            className="home-page__hero"
            aria-labelledby="home-hero-title"
          >
            <p className="home-page__brand-line">
              إعمار &nbsp;/&nbsp; للمستفيد من الخدمة
            </p>
            <h1 id="home-hero-title" className="home-page__hero-title">
              {dash.heroTitle}
            </h1>
            <p className="home-page__hero-desc">{dash.heroDescription}</p>

            <button
              type="button"
              className="home-page__hero-cta"
              onClick={handleHeroCta}
            >
              {dash.heroCtaLabel}
            </button>

            {showTimeline ? (
              <article
                className="home-page__timeline"
                aria-label={dash.timelineTitle}
              >
                <h2 className="home-page__timeline-title">{dash.timelineTitle}</h2>
                <div className="home-page__timeline-track" aria-hidden="true" />
                <ol className="home-page__timeline-steps">
                  {dash.timeline.map((step) => (
                    <li
                      key={step.id}
                      className={`home-page__timeline-step home-page__timeline-step--${step.state}`}
                    >
                      <span
                        className="home-page__timeline-dot"
                        aria-hidden="true"
                      >
                        {step.number}
                      </span>
                      <span className="home-page__timeline-label">
                        {step.label}
                      </span>
                    </li>
                  ))}
                </ol>
              </article>
            ) : null}
          </section>

          <section
            className="home-page__board"
            aria-labelledby="home-board-title"
            ref={boardRef}
          >
            <h2 id="home-board-title" className="home-page__section-title">
              عقاري وباقاتي
            </h2>

            <article
              className="home-page__card home-page__card--property"
              aria-labelledby="home-property-title"
            >
              <h3 id="home-property-title" className="home-page__card-title">
                {dash.propertyCardTitle}
              </h3>
              <span
                className={`home-page__badge ${
                  isCompleted || isProgress
                    ? "home-page__badge--active"
                    : "home-page__badge--pending"
                }`}
              >
                {dash.propertyBadge}
              </span>
              <p className="home-page__property-name">{dash.propertyHeadline}</p>
              <p className="home-page__property-meta">{metaLine}</p>
              <div className="home-page__card-rule" aria-hidden="true" />

              <p className="home-page__progress-label">{dash.progressLabel}</p>
              <p className="home-page__progress-value">
                {dash.progressPercentLabel}
              </p>
              <p className="home-page__progress-count">{dash.completedLabel}</p>
              <div
                className="home-page__progress-bar"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={dash.progressPercent}
                aria-label={dash.progressLabel}
              >
                <span
                  className="home-page__progress-fill"
                  style={{ width: `${dash.progressPercent}%` }}
                />
              </div>

              <p className="home-page__property-awaiting">
                {dash.currentStageLabel}
              </p>
              <p className="home-page__property-party">{dash.executorLabel}</p>
              <p className="home-page__property-hint">{dash.nextServiceLabel}</p>
            </article>

            <article
              className="home-page__card home-page__card--request"
              aria-labelledby="home-request-title"
            >
              <h3 id="home-request-title" className="home-page__card-title">
                {dash.updateCardTitle}
              </h3>
              <span
                className={`home-page__badge ${
                  isCompleted || isProgress
                    ? "home-page__badge--update"
                    : "home-page__badge--pending"
                }`}
              >
                {dash.updateBadge}
              </span>
              <p className="home-page__request-sent">{dash.updateWorkshopLine}</p>
              <div className="home-page__card-rule home-page__card-rule--request" />

              <div className="home-page__activity">
                <span className="home-page__activity-dot" aria-hidden="true" />
                <span className="home-page__activity-line" aria-hidden="true" />
                <p className="home-page__activity-kicker">
                  {dash.lastActionKicker}
                </p>
                <p className="home-page__activity-title">{dash.lastActionTitle}</p>
                <p className="home-page__activity-body">{dash.lastActionBody}</p>
              </div>

              <div className="home-page__next-box">
                <p className="home-page__next-title">{dash.nextStepTitle}</p>
                <p className="home-page__next-hint">{dash.nextStepHint}</p>
              </div>

              <div className="home-page__card-rule home-page__card-rule--contact" />
              <p className="home-page__contact-hint">{dash.contactHint}</p>
              <button
                type="button"
                className="home-page__contact-btn"
                onClick={handleContactWorkshop}
                aria-label={
                  isCompleted
                    ? `تقييم الخدمة لدى ${dash.workshopName}`
                    : `التواصل مع ${dash.workshopName}`
                }
              >
                {dash.contactCtaLabel}
              </button>
            </article>

            <h2
              id="home-package-heading"
              className="home-page__section-title home-page__section-title--package"
              ref={packageSectionRef}
            >
              {dash.packageSectionTitle}
            </h2>

            {isCompleted ? (
              <span className="home-page__package-status-badge">مكتملة</span>
            ) : null}

            <article
              className="home-page__card home-page__card--package"
              aria-labelledby="home-ordered-package-title"
            >
              <div className="home-page__pkg-head">
                <h3
                  id="home-ordered-package-title"
                  className="home-page__pkg-name"
                >
                  {dash.packageTitle}
                </h3>
                <p className="home-page__pkg-workshop">{dash.workshopName}</p>
              </div>

              {dash.verified ? (
                <span className="home-page__pkg-verified">
                  <span>موثق</span>
                  <IconBadgeCheck className="home-page__pkg-verified-icon" />
                </span>
              ) : null}

              <span className="home-page__pkg-capacity">
                <span>{dash.capacity}</span>
                <IconPeople className="home-page__pkg-capacity-icon" />
              </span>

              <ul className="home-page__pkg-tags">
                {dash.tags.map((tag) => {
                  const Icon = tagIcon(tag.id);
                  return (
                    <li key={tag.id} className="home-page__pkg-tag">
                      <span>{tag.label}</span>
                      <Icon className="home-page__pkg-tag-icon" />
                    </li>
                  );
                })}
              </ul>

              <div className="home-page__pkg-divider" aria-hidden="true" />

              <div className="home-page__pkg-price">
                <span className="home-page__pkg-cost-label">الكلفة</span>
                <span className="home-page__pkg-cost-value">
                  {dash.priceLabel}
                </span>
              </div>

              <button
                type="button"
                className="home-page__pkg-details"
                onClick={openOrderDetails}
              >
                {dash.packageCtaLabel}
              </button>
            </article>

            <article
              className="home-page__card home-page__card--services"
              aria-labelledby="home-services-table-title"
            >
              <h3
                id="home-services-table-title"
                className="home-page__services-title"
              >
                {dash.stagesTitle}
              </h3>
              <span
                className={`home-page__badge ${
                  isProgress || isCompleted
                    ? "home-page__badge--stages"
                    : "home-page__badge--idle"
                }`}
              >
                {dash.stagesBadgeLabel}
              </span>

              <div
                className="home-page__table"
                role="table"
                aria-label={dash.stagesTitle}
              >
                <div className="home-page__table-head" role="row">
                  <span role="columnheader">الخدمة</span>
                  <span role="columnheader">الحالة</span>
                  <span role="columnheader">{dash.stagesDateHeader}</span>
                </div>
                <ul className="home-page__table-body">
                  {dash.serviceRows.map((row, index) => (
                    <li
                      key={row.id}
                      className={`home-page__table-row${
                        row.statusKind === "active"
                          ? " home-page__table-row--active"
                          : ""
                      }`}
                      role="row"
                    >
                      {useStageMarkers ? (
                        <StageMarker row={row} />
                      ) : (
                        <span
                          className="home-page__table-index"
                          aria-hidden="true"
                        >
                          {index + 1}
                        </span>
                      )}
                      <span className="home-page__table-service" role="cell">
                        {row.label}
                      </span>
                      <span
                        className={`home-page__table-status home-page__table-status--${row.statusKind || "idle"}`}
                        role="cell"
                      >
                        {row.status}
                      </span>
                      <span className="home-page__table-start" role="cell">
                        {row.date ?? row.start}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </section>

          {!walkthroughActive ? (
            <div className="home-page__demo" role="group" aria-label="حالة الطلب">
              <span className="home-page__demo-label">حالة الطلب</span>
              <button
                type="button"
                className={
                  dash.mode === "pending"
                    ? "home-page__demo-btn is-active"
                    : "home-page__demo-btn"
                }
                onClick={() => handleDemoMode("pending")}
              >
                بانتظار الموافقة
              </button>
              <button
                type="button"
                className={
                  dash.mode === "in_progress"
                    ? "home-page__demo-btn is-active"
                    : "home-page__demo-btn"
                }
                onClick={() => handleDemoMode("in_progress")}
              >
                قيد الترميم
              </button>
              <button
                type="button"
                className={
                  dash.mode === "completed"
                    ? "home-page__demo-btn is-active"
                    : "home-page__demo-btn"
                }
                onClick={() => handleDemoMode("completed")}
              >
                مكتمل
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {detailsOpen ? (
        <div
          className="home-page__modal"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDetailsOpen(false);
          }}
        >
          <div
            className="home-page__modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={detailsTitleId}
          >
            <h2 id={detailsTitleId} className="home-page__modal-title">
              تفاصيل الطلب
            </h2>
            <dl className="home-page__modal-list">
              <div>
                <dt>الطلب</dt>
                <dd>{dash.packageTitle}</dd>
              </div>
              <div>
                <dt>الورشة</dt>
                <dd>{dash.workshopName}</dd>
              </div>
              <div>
                <dt>الحالة</dt>
                <dd>{statusLabel}</dd>
              </div>
              {dash.priceLabel !== "—" ? (
                <div>
                  <dt>الكلفة التقديرية</dt>
                  <dd>{dash.priceLabel}</dd>
                </div>
              ) : null}
              {dash.selection?.note ? (
                <div>
                  <dt>ملاحظات</dt>
                  <dd>{dash.selection.note}</dd>
                </div>
              ) : null}
              {dash.hasSubmittedRating ? (
                <div>
                  <dt>التقييم</dt>
                  <dd>{`${dash.rating.stars} / 5`}</dd>
                </div>
              ) : null}
            </dl>
            <p className="home-page__modal-hint">
              يمكنك متابعة تفاصيل طلبك من هنا
            </p>
            <div className="home-page__modal-actions">
              <button
                type="button"
                className="home-page__modal-primary"
                ref={detailsCloseRef}
                onClick={() => setDetailsOpen(false)}
              >
                إغلاق
              </button>
              <Link
                to="/beneficiary/services"
                className="home-page__modal-secondary"
              >
                العودة للخدمات
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {ratingOpen ? (
        <div
          className="home-page__rating-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleDeferRating();
          }}
        >
          <div
            className="home-page__rating-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={ratingTitleId}
          >
            <button
              type="button"
              className="home-page__rating-close"
              aria-label="إغلاق نافذة التقييم"
              ref={ratingCloseRef}
              onClick={handleDeferRating}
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

            <span className="home-page__rating-badge">اكتملت الخدمة</span>
            <h2 id={ratingTitleId} className="home-page__rating-title">
              مبارك، اكتمل إعمار عقارك!
            </h2>
            <p className="home-page__rating-desc">
              {`أنهت ${dash.workshopName} أعمال الترميم، وأصبحت رحلتك مكتملة.\nكيف كانت تجربتك مع الخدمة؟`}
            </p>

            <div className="home-page__rating-summary">
              <div className="home-page__rating-summary-item home-page__rating-summary-item--service">
                <span className="home-page__rating-summary-label">
                  الخدمة المكتملة
                </span>
                <span className="home-page__rating-summary-value">
                  {dash.packageTitle}
                </span>
              </div>
              <div className="home-page__rating-summary-item home-page__rating-summary-item--provider">
                <span className="home-page__rating-summary-label">
                  مقدم الخدمة
                </span>
                <span className="home-page__rating-summary-value home-page__rating-summary-value--accent">
                  {dash.workshopName}
                </span>
              </div>
            </div>

            <p className="home-page__rating-prompt">ما تقييمك للخدمة؟</p>
            <div
              className="home-page__rating-stars"
              role="radiogroup"
              aria-label="تقييم من نجمة واحدة إلى خمس نجوم"
            >
              {[5, 4, 3, 2, 1].map((value) => {
                const selected = ratingStars === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={`${value} من 5`}
                    className={`home-page__rating-star${
                      ratingStars >= value ? " is-active" : ""
                    }`}
                    onClick={() => {
                      setRatingStars(value);
                      setRatingError(null);
                    }}
                  >
                    <StarIcon filled={ratingStars >= value} />
                  </button>
                );
              })}
            </div>
            <p className="home-page__rating-stars-hint">
              اختر من نجمة واحدة إلى خمس نجوم
            </p>

            <div className="home-page__rating-review-head">
              <label
                className="home-page__rating-review-label"
                htmlFor="home-rating-comment"
              >
                أخبرنا عن تجربتك
              </label>
              <span className="home-page__rating-optional">(اختياري)</span>
            </div>
            <textarea
              id="home-rating-comment"
              className="home-page__rating-textarea"
              rows={3}
              maxLength={RATING_COMMENT_MAX}
              placeholder="ما الذي أعجبك؟ وما الذي يمكن تحسينه؟"
              value={ratingComment}
              onChange={(event) => setRatingComment(event.target.value)}
            />

            <div className="home-page__rating-rule" aria-hidden="true" />

            <div className="home-page__rating-actions">
              <button
                type="button"
                className={`home-page__rating-submit${
                  canSubmitRating ? " is-enabled" : ""
                }`}
                disabled={!canSubmitRating}
                onClick={handleSubmitRating}
                aria-label="إرسال التقييم"
              >
                التالي
              </button>
              <button
                type="button"
                className="home-page__rating-later"
                onClick={handleDeferRating}
              >
                لاحقاً
              </button>
            </div>

            <p
              className={`home-page__rating-footer${
                ratingError ? " is-error" : ""
              }`}
              role={ratingError ? "alert" : undefined}
            >
              {ratingError ||
                "اختر عدد النجوم أولاً لتتمكن من إرسال تقييمك."}
            </p>
          </div>
        </div>
      ) : null}

      {ratingSubmittedNotice ? (
        <div
          className="home-page__notice"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="home-rating-thanks-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setRatingSubmittedNotice(false);
            }
          }}
        >
          <div className="home-page__notice-card" ref={noticeRef} tabIndex={-1}>
            <h2 id="home-rating-thanks-title">شكراً لتقييمك</h2>
            <p>تم حفظ تقييمك بنجاح. شكرًا لمشاركتك رأيك.</p>
            <button type="button" onClick={() => setRatingSubmittedNotice(false)}>
              حسناً
            </button>
          </div>
        </div>
      ) : null}

      {contactNotice ? (
        <div
          className="home-page__notice"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="home-contact-notice-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setContactNotice(null);
          }}
        >
          <div className="home-page__notice-card" ref={noticeRef} tabIndex={-1}>
            <h2 id="home-contact-notice-title">
              {contactNotice.kind === "error" ? "تنبيه" : "تواصل مع الورشة"}
            </h2>
            {contactNotice.kind === "error" ? (
              <p>{contactNotice.message}</p>
            ) : (
              <>
                <p>
                  {`للتواصل مع «${contactNotice.workshopName}»:`}
                </p>
                <a
                  className="home-page__notice-phone"
                  href={`tel:${contactNotice.phoneTel}`}
                >
                  {contactNotice.phoneDisplay}
                </a>
                <p className="home-page__notice-hint">
                  {contactNotice.isDemoFallback
                    ? "لم يُحفظ رقم في ملف مقدّم الخدمة بعد. أكمل بيانات الورشة لعرض رقم التواصل."
                    : "الرقم من ملف مقدّم الخدمة."}
                </p>
              </>
            )}
            <button type="button" onClick={() => setContactNotice(null)}>
              حسناً
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function EmptyHome({ dash, onNavigate }) {
  const copy = {
    personal: {
      title: "أكمل ملفك الشخصي",
      body: "ابدأ بتسجيل بياناتك الشخصية للمتابعة في مسار المستفيد.",
      cta: "الملف الشخصي",
      to: "/beneficiary/personal-info",
    },
    property: {
      title: "أضف معلومات العقار",
      body: "بعد الملف الشخصي، سجّل عقارك لمتابعة التقييم والباقات.",
      cta: "معلومات العقار",
      to: "/beneficiary/property-info",
    },
    services: {
      title: "اختر باقة أو ورشة",
      body: "لم يُرسل أي طلب بعد. انتقل إلى الخدمات لاختيار باقة أو مقدم خدمة.",
      cta: "الخدمات",
      to: "/beneficiary/services",
    },
  }[dash.emptyReason];

  return (
    <section className="home-page__empty" aria-labelledby="home-empty-title">
      <p className="home-page__empty-brand">
        إعمار &nbsp;/&nbsp; للمستفيد من الخدمة
      </p>
      <h1 id="home-empty-title" className="home-page__empty-title">
        {dash.displayName
          ? `أهلاً بك ${dash.displayName}`
          : "لوحة المستفيد"}
      </h1>
      <h2 className="home-page__empty-heading">{copy.title}</h2>
      <p className="home-page__empty-body">{copy.body}</p>
      <button
        type="button"
        className="home-page__empty-cta"
        onClick={() => onNavigate(copy.to)}
      >
        {copy.cta}
      </button>
    </section>
  );
}
