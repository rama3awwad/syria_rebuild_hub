import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import PackageOrderModal from "../../components/beneficiary/PackageOrderModal.jsx";
import WorkshopDetailsModal from "../../components/beneficiary/WorkshopDetailsModal.jsx";
import {
  IconBack,
  IconBadgeCheck,
  IconPeople,
  tagIcon,
} from "../../assets/servicesIcons.jsx";
import {
  RECONSTRUCTION_PACKAGES,
  SERVICE_PROVIDERS,
} from "../../data/servicesCatalog.js";
import { createLinkedOrderFromSelection } from "../../data/providerOrderStorage.js";
import {
  findPackageById,
  findProviderById,
  readServicesSelection,
  savePackageOrder,
  saveWorkshopServiceRequest,
} from "../../data/servicesSelection.js";
import "./Services.css";

function persistOrderForProvider(selection) {
  const linked = createLinkedOrderFromSelection(selection);
  if (!linked.ok) {
    return { ok: false, selection, error: linked.error };
  }
  return { ok: true, selection: linked.selection };
}

function readInitialSelection() {
  return readServicesSelection();
}

export default function BeneficiaryServices() {
  const noticeTitleId = useId();
  const noticeRef = useRef(null);
  const [selection, setSelection] = useState(readInitialSelection);
  const [notice, setNotice] = useState(null);

  const [confirmPackageId, setConfirmPackageId] = useState(null);
  const [orderNote, setOrderNote] = useState("");
  const [packageModalPhase, setPackageModalPhase] = useState("confirm");

  const [workshopProviderId, setWorkshopProviderId] = useState(null);
  const [workshopServiceIds, setWorkshopServiceIds] = useState([]);
  const [workshopNote, setWorkshopNote] = useState("");
  const [workshopPhase, setWorkshopPhase] = useState("details");
  const [workshopError, setWorkshopError] = useState(null);
  const [contactNotice, setContactNotice] = useState(null);

  const confirmPackage = confirmPackageId
    ? findPackageById(confirmPackageId)
    : null;
  const workshopProvider = workshopProviderId
    ? findProviderById(workshopProviderId)
    : null;

  useEffect(() => {
    if (!notice || !noticeRef.current) return;
    noticeRef.current.focus();
  }, [notice]);

  useEffect(() => {
    if (!notice) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setNotice(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [notice]);

  function openPackageConfirm(packageId) {
    setConfirmPackageId(packageId);
    setOrderNote("");
    setPackageModalPhase("confirm");
    setNotice(null);
    closeWorkshopModal();
  }

  /** تم الطلب = طلب مسجّل مسبقاً → ملخص الحالة، لا إعادة تأكيد. */
  function handlePackageOrderClick(packageId) {
    const alreadyOrdered =
      selection?.type === "package" && selection.id === packageId;

    if (alreadyOrdered) {
      setConfirmPackageId(packageId);
      setOrderNote(selection.note ?? "");
      setPackageModalPhase("success");
      setNotice(null);
      closeWorkshopModal();
      return;
    }

    openPackageConfirm(packageId);
  }

  function closePackageModal() {
    setConfirmPackageId(null);
    setOrderNote("");
    setPackageModalPhase("confirm");
  }

  function handleConfirmPackage() {
    if (!confirmPackageId) return;
    const result = savePackageOrder(confirmPackageId, { note: orderNote });
    if (!result.ok) {
      setNotice({
        kind: "error",
        title: "تعذّر تسجيل الطلب",
        body: result.error,
      });
      closePackageModal();
      return;
    }
    const linked = persistOrderForProvider(result.selection);
    if (!linked.ok) {
      setNotice({
        kind: "error",
        title: "تعذّر إرسال الطلب للورشة",
        body: linked.error,
      });
      closePackageModal();
      return;
    }
    setSelection(linked.selection);
    setPackageModalPhase("success");
  }

  function openWorkshopDetails(providerId) {
    const provider = findProviderById(providerId);
    if (!provider) {
      setNotice({
        kind: "error",
        title: "تعذّر فتح التفاصيل",
        body: "مقدم الخدمة غير موجود.",
      });
      return;
    }
    closePackageModal();
    setWorkshopProviderId(providerId);
    setWorkshopServiceIds([...(provider.defaultSelectedServiceIds ?? [])]);
    setWorkshopNote("");
    setWorkshopPhase("details");
    setWorkshopError(null);
    setContactNotice(null);
    setNotice(null);
  }

  function closeWorkshopModal() {
    setWorkshopProviderId(null);
    setWorkshopServiceIds([]);
    setWorkshopNote("");
    setWorkshopPhase("details");
    setWorkshopError(null);
    setContactNotice(null);
  }

  function toggleWorkshopService(serviceId) {
    setWorkshopError(null);
    setWorkshopServiceIds((current) => {
      if (current.includes(serviceId)) {
        return current.filter((id) => id !== serviceId);
      }
      return [...current, serviceId];
    });
  }

  function handleConfirmWorkshop() {
    if (!workshopProviderId) return;
    const result = saveWorkshopServiceRequest(workshopProviderId, {
      serviceIds: workshopServiceIds,
      note: workshopNote,
    });
    if (!result.ok) {
      setWorkshopError(result.error);
      return;
    }
    const linked = persistOrderForProvider(result.selection);
    if (!linked.ok) {
      setWorkshopError(linked.error);
      return;
    }
    setSelection(linked.selection);
    setWorkshopError(null);
    setContactNotice(null);
    setWorkshopPhase("success");
  }

  function handleWorkshopContact(kind) {
    if (!workshopProvider) return;
    setContactNotice(
      kind === "call"
        ? `سيتم التواصل مع «${workshopProvider.name}» عبر الاتصال.`
        : `سيتم مراسلة «${workshopProvider.name}» قريبًا.`,
    );
  }

  function dismissNotice() {
    setNotice(null);
  }

  const orderedPackageId =
    selection?.type === "package" ? selection.id : null;
  const orderedProviderId =
    selection?.type === "provider" ? selection.id : null;

  return (
    <main className="services-page">
      <div className="services-page__scaler">
        <div className="services-page__frame">
          <Navbar activeKey="services" />

          <Link
            to="/beneficiary/property-info"
            className="services-page__back"
            aria-label="العودة إلى معلومات العقار"
          >
            <IconBack className="services-page__back-icon" />
          </Link>

          <h1 className="services-page__packages-title">الباقات المناسبة لك</h1>
          <h2 className="services-page__providers-title">
            أو تواصل مع مقدمين الخدمات
          </h2>

          {RECONSTRUCTION_PACKAGES.map((pkg) => {
            const isOrdered = orderedPackageId === pkg.id;
            return (
              <article
                key={pkg.id}
                className={`services-page__package services-page__package--${pkg.id}${
                  isOrdered ? " is-ordered" : ""
                }`}
                aria-labelledby={`package-title-${pkg.id}`}
              >
                <div className="services-page__package-head">
                  <h3
                    id={`package-title-${pkg.id}`}
                    className="services-page__package-name"
                  >
                    {pkg.title}
                  </h3>
                  <p className="services-page__package-workshop">
                    {pkg.workshop}
                  </p>
                </div>

                {pkg.verified ? (
                  <span className="services-page__verified">
                    <span>موثق</span>
                    <IconBadgeCheck className="services-page__verified-icon" />
                  </span>
                ) : null}

                <span className="services-page__capacity">
                  <span>{pkg.capacity}</span>
                  <IconPeople className="services-page__capacity-icon" />
                </span>

                <ul className="services-page__package-tags">
                  {pkg.tags.map((tag) => {
                    const Icon = tagIcon(tag.id);
                    return (
                      <li key={tag.id} className="services-page__tag">
                        <span>{tag.label}</span>
                        <Icon className="services-page__tag-icon" />
                      </li>
                    );
                  })}
                </ul>

                <div
                  className="services-page__package-divider"
                  aria-hidden="true"
                />

                <div className="services-page__price-block">
                  <span className="services-page__cost-label">
                    {pkg.costLabel}
                  </span>
                  <span className="services-page__price">{pkg.priceLabel}</span>
                </div>

                <button
                  type="button"
                  className={`services-page__order${
                    isOrdered ? " is-ordered" : ""
                  }`}
                  aria-pressed={isOrdered}
                  aria-label={
                    isOrdered
                      ? `عرض حالة طلب ${pkg.title}`
                      : `طلب ${pkg.title}`
                  }
                  onClick={() => handlePackageOrderClick(pkg.id)}
                >
                  {isOrdered ? "تم الطلب" : "اطلب"}
                </button>
              </article>
            );
          })}

          {SERVICE_PROVIDERS.map((provider) => {
            const isOrdered = orderedProviderId === provider.id;
            return (
              <article
                key={provider.id}
                className={`services-page__provider${
                  isOrdered ? " is-viewed" : ""
                }`}
                style={{ "--provider-left": provider.left }}
                aria-labelledby={`provider-title-${provider.id}`}
              >
                <div className="services-page__provider-header">
                  <div className="services-page__provider-title-row">
                    <h3
                      id={`provider-title-${provider.id}`}
                      className="services-page__provider-name"
                    >
                      {provider.name}
                    </h3>
                    {provider.verified ? (
                      <span className="services-page__provider-verified">
                        <span>موثق</span>
                        <IconBadgeCheck className="services-page__verified-icon" />
                      </span>
                    ) : null}
                  </div>
                  <span className="services-page__provider-capacity">
                    {provider.capacity}
                  </span>
                </div>

                <div
                  className="services-page__provider-divider"
                  aria-hidden="true"
                />

                <ul className="services-page__provider-tags">
                  {provider.tags.map((tag) => {
                    const Icon = tagIcon(tag.id);
                    return (
                      <li key={tag.id} className="services-page__provider-tag">
                        <span>{tag.label}</span>
                        <Icon className="services-page__tag-icon" />
                      </li>
                    );
                  })}
                </ul>

                <button
                  type="button"
                  className={`services-page__details${
                    isOrdered ? " is-viewed" : ""
                  }`}
                  aria-pressed={isOrdered}
                  onClick={() => openWorkshopDetails(provider.id)}
                >
                  تفاصيل
                </button>
              </article>
            );
          })}

          {confirmPackage ? (
            <PackageOrderModal
              phase={packageModalPhase}
              pkg={confirmPackage}
              note={orderNote}
              onNoteChange={setOrderNote}
              onConfirm={handleConfirmPackage}
              onCancel={closePackageModal}
              onBackToServices={closePackageModal}
            />
          ) : null}

          {workshopProvider ? (
            <WorkshopDetailsModal
              phase={workshopPhase}
              provider={workshopProvider}
              selectedServiceIds={workshopServiceIds}
              onToggleService={toggleWorkshopService}
              note={workshopNote}
              onNoteChange={(value) => {
                setWorkshopError(null);
                setWorkshopNote(value);
              }}
              onConfirm={handleConfirmWorkshop}
              onCancel={closeWorkshopModal}
              onBackToServices={closeWorkshopModal}
              contactNotice={contactNotice}
              onContact={handleWorkshopContact}
              onDismissContact={() => setContactNotice(null)}
              confirmError={workshopError}
            />
          ) : null}

          {notice ? (
            <div
              className={`services-page__notice services-page__notice--${notice.kind}`}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby={noticeTitleId}
              ref={noticeRef}
              tabIndex={-1}
            >
              <div className="services-page__notice-card">
                <h3 id={noticeTitleId} className="services-page__notice-title">
                  {notice.title}
                </h3>
                <p className="services-page__notice-body">{notice.body}</p>
                <button
                  type="button"
                  className="services-page__notice-close"
                  onClick={dismissNotice}
                >
                  حسناً
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
