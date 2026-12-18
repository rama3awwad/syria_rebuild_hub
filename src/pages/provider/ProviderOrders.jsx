import { useEffect, useMemo, useState } from "react";
import Navbar from "../../components/layout/Navbar.jsx";
import OrderDetailsModal from "../../components/provider/OrderDetailsModal.jsx";
import ProviderCustomerRatingModal from "../../components/provider/ProviderCustomerRatingModal.jsx";
import ProviderTasksModal from "../../components/provider/ProviderTasksModal.jsx";
import {
  readProviderProfile,
  resolveProviderDisplayName,
} from "../../data/providerProfileStorage.js";
import {
  ORDER_TABS,
  SERVICE_FILTERS,
  SORT_OPTIONS,
  countOrders,
  filterOrders,
  statusTone,
} from "../../data/providerOrders.js";
import {
  clearWalkthroughUi,
  readWalkthroughUi,
  subscribeWalkthrough,
} from "../../data/demoWalkthrough.js";
import {
  acceptProviderOrder,
  getLinkedOrderDetails,
  getOrderTasks,
  listProviderOrders,
  saveProviderOrderTasks,
  subscribeOrdersSync,
} from "../../data/providerOrderStorage.js";
import "./ProviderOrders.css";

function toArabicDigits(value) {
  return String(value).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
}

/** Figma Frame 14 — completed-order star row. */
function OrderStars({ rating = 5 }) {
  const filled = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className="po__stars" aria-label={`تقييم ${toArabicDigits(filled)} من ٥`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          className={`po__star${i < filled ? " is-filled" : ""}`}
          viewBox="0 0 17 15"
          width="17"
          height="15"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M8.5 0.6 10.4 5.1 15.3 5.6 11.6 8.8 12.7 13.6 8.5 11.2 4.3 13.6 5.4 8.8 1.7 5.6 6.6 5.1Z"
            fill={i < filled ? "#EFBD77" : "none"}
            stroke="#EFBD77"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}

function canShowCustomerRating(order) {
  return order?.status === "done" && typeof order?.rating === "number";
}

/** Figma Frame 10 — طلباتي / إدارة الطلبات. */
export default function ProviderOrders() {
  const profile = readProviderProfile();
  const workshopLabel = resolveProviderDisplayName(
    profile,
    "ورشة الشام للترميم",
  );

  const [orders, setOrders] = useState(() => listProviderOrders());
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [service, setService] = useState("all");
  const [sort, setSort] = useState("newest");
  const [available, setAvailable] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [tasksOrderId, setTasksOrderId] = useState(null);
  const [ratingOrderId, setRatingOrderId] = useState(null);

  useEffect(() => subscribeOrdersSync(() => setOrders(listProviderOrders())), []);

  // Guided walkthrough: auto-open details or tasks for the linked order.
  useEffect(() => {
    function applyWalkthroughUi() {
      const ui = readWalkthroughUi();
      if (!ui?.orderId) return;
      setOrders(listProviderOrders());
      if (ui.openTasks) {
        setSelectedOrderId(null);
        setRatingOrderId(null);
        setTasksOrderId(ui.orderId);
      } else if (ui.openOrderDetails) {
        setTasksOrderId(null);
        setRatingOrderId(null);
        setSelectedOrderId(ui.orderId);
      }
      clearWalkthroughUi();
    }
    applyWalkthroughUi();
    return subscribeWalkthrough(applyWalkthroughUi);
  }, []);

  const counts = useMemo(() => countOrders(orders), [orders]);
  const avgRating = useMemo(() => {
    const rated = orders.filter(
      (o) => o.status === "done" && typeof o.rating === "number",
    );
    if (rated.length === 0) return 5;
    const sum = rated.reduce((acc, o) => acc + o.rating, 0);
    return Math.round(sum / rated.length);
  }, [orders]);

  const visible = useMemo(
    () => filterOrders(orders, { tab, query, service, sort }),
    [orders, tab, query, service, sort],
  );

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId],
  );

  const selectedDetails = useMemo(
    () => (selectedOrderId ? getLinkedOrderDetails(selectedOrderId) : null),
    [selectedOrderId],
  );

  const canAccept =
    selectedOrder?.status === "new" || selectedOrder?.status === "pending";

  const ratingOrder = orders.find((item) => item.id === ratingOrderId) || null;

  const handleViewOrder = (orderId) => {
    const order = orders.find((item) => item.id === orderId);
    if (canShowCustomerRating(order)) {
      setSelectedOrderId(null);
      setTasksOrderId(null);
      setRatingOrderId(orderId);
      return;
    }
    if (order?.status === "in_progress") {
      setSelectedOrderId(null);
      setRatingOrderId(null);
      setTasksOrderId(orderId);
      return;
    }
    setTasksOrderId(null);
    setRatingOrderId(null);
    setSelectedOrderId(orderId);
  };

  const handleOpenCustomerRating = (orderId) => {
    setSelectedOrderId(null);
    setTasksOrderId(null);
    setRatingOrderId(orderId);
  };

  const handleCloseCustomerRating = () => {
    setRatingOrderId(null);
  };

  const handleCloseModal = () => {
    setSelectedOrderId(null);
  };

  const handleCloseTasksModal = () => {
    setTasksOrderId(null);
  };

  const handleSaveTasks = (tasks) => {
    if (!tasksOrderId) return;
    const result = saveProviderOrderTasks(tasksOrderId, tasks);
    if (result.ok) {
      setOrders(result.orders);
    } else {
      setOrders(listProviderOrders());
    }
  };

  const handleAccept = () => {
    if (!selectedOrderId || !canAccept) return;
    const acceptedId = selectedOrderId;
    const result = acceptProviderOrder(acceptedId);
    if (result.ok) {
      setOrders(result.orders);
    } else {
      setOrders(listProviderOrders());
    }
    setSelectedOrderId(null);
    setTasksOrderId(acceptedId);
  };

  return (
    <main className="provider-orders">
      <div className="provider-orders__scaler">
        <div className="provider-orders__frame">
          <Navbar variant="provider" activeKey="orders" />

          <aside className="po__account" aria-label="حساب مقدم الخدمة">
            <p className="po__account-name">{workshopLabel}</p>
            <p className="po__account-role">حساب مقدم خدمة</p>
          </aside>

          <section className="po__board" aria-label="إدارة الطلبات">
            <header className="po__header">
              <h1 className="po__title">إدارة الطلبات</h1>
              <p className="po__subtitle">
                تابع طلبات عملائك، من أول تواصل حتى تسليم العمل.
              </p>
            </header>

            <button
              type="button"
              className={`po__availability${available ? " is-available" : ""}`}
              aria-pressed={available}
              aria-label="حالة التوفر"
              onClick={() => setAvailable((v) => !v)}
            >
              <span
                className="po__availability-dot"
                aria-hidden="true"
              />
              <span className="po__availability-text">
                {available
                  ? "متاح لاستقبال الطلبات"
                  : "غير متاح لاستقبال الطلبات"}
              </span>
              <span className="po__availability-caret" aria-hidden="true">
                <svg viewBox="0 0 25 26" width="25" height="26">
                  <path
                    d="M6.5 10.5 12.5 16.5 18.5 10.5"
                    fill="none"
                    stroke="#17665A"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>

            <div aria-label="ملخص الطلبات">
              <article className="po__stat po__stat--new">
                <p className="po__stat-label">طلبات جديدة</p>
                <p className="po__stat-value">{toArabicDigits(counts.new)}</p>
                <p className="po__stat-hint">بانتظار ردّك</p>
              </article>
              <article className="po__stat po__stat--progress">
                <p className="po__stat-label">قيد التنفيذ</p>
                <p className="po__stat-value">
                  {toArabicDigits(counts.in_progress)}
                </p>
                <p className="po__stat-hint">أعمال تتابعها الآن</p>
              </article>
              <article className="po__stat po__stat--done">
                <p className="po__stat-label">طلبات مكتملة</p>
                <p className="po__stat-value">{toArabicDigits(counts.done)}</p>
                <p className="po__stat-hint">تم تسليمها للعملاء</p>
              </article>
              <article className="po__stat po__stat--rating">
                <p className="po__stat-label">متوسط التقييم</p>
                <p className="po__stat-value">{toArabicDigits(avgRating)}</p>
                <p className="po__stat-hint">للأعمال المكتملة</p>
              </article>
            </div>

            <div className="po__panel">
              <h2 className="po__panel-title">طلبات الخدمة</h2>

              <div
                className="po__tabs"
                role="tablist"
                aria-label="تصفية الطلبات حسب المرحلة"
              >
                {ORDER_TABS.map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`po__tab${active ? " is-active" : ""}`}
                      onClick={() => setTab(item.id)}
                    >
                      {item.label}
                      {"  "}
                      {toArabicDigits(counts[item.countKey])}
                    </button>
                  );
                })}
              </div>

              <div className="po__filters">
                <label className="po__search">
                  <span className="visually-hidden">البحث في الطلبات</span>
                  <input
                    type="search"
                    placeholder="ابحث باسم العميل أو رقم الطلب"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>

                <label className="po__select">
                  <span className="visually-hidden">كل الخدمات</span>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                  >
                    {SERVICE_FILTERS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="po__select">
                  <span className="visually-hidden">ترتيب الطلبات</span>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="po__table" role="table" aria-label="قائمة الطلبات">
                <div className="po__thead" role="row">
                  <span role="columnheader">الطلب والخدمة</span>
                  <span role="columnheader">صاحب الطلب</span>
                  <span role="columnheader">حالة الطلب</span>
                  <span role="columnheader">تاريخ الاستلام</span>
                  <span role="columnheader">التقييم</span>
                  <span role="columnheader" className="visually-hidden">
                    إجراءات
                  </span>
                </div>

                <div className="po__tbody">
                  {visible.length === 0 ? (
                    <p className="po__empty" role="status">
                      لا توجد طلبات مطابقة للتصفية الحالية.
                    </p>
                  ) : (
                    visible.map((order) => (
                      <div key={order.id} className="po__row" role="row">
                        <div className="po__cell po__cell--service" role="cell">
                          <p className="po__order-title">{order.title}</p>
                          <p className="po__order-loc">{order.location}</p>
                        </div>
                        <div className="po__cell po__cell--client" role="cell">
                          <p className="po__client-name">{order.client}</p>
                        </div>
                        <div className="po__cell po__cell--status" role="cell">
                          <span
                            className={`po__badge po__badge--${statusTone(order.status)}`}
                          >
                            {order.statusLabel}
                          </span>
                        </div>
                        <div className="po__cell po__cell--date" role="cell">
                          <p className="po__date-main">{order.datePrimary}</p>
                          <p className="po__date-sub">{order.dateSecondary}</p>
                        </div>
                        <div className="po__cell po__cell--rating" role="cell">
                          {canShowCustomerRating(order) ? (
                            <button
                              type="button"
                              className="po__rating-btn"
                              onClick={() => handleOpenCustomerRating(order.id)}
                              aria-label={`عرض تقييم العميل لطلب ${order.id}`}
                            >
                              <OrderStars rating={order.rating} />
                            </button>
                          ) : (
                            <span className="po__rating-empty">
                              لم يتم التقييم بعد
                            </span>
                          )}
                        </div>
                        <div className="po__cell po__cell--action" role="cell">
                          <button
                            type="button"
                            className="po__view"
                            onClick={() => handleViewOrder(order.id)}
                          >
                            {canShowCustomerRating(order)
                              ? "عرض التقييم"
                              : "عرض الطلب"}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {selectedDetails ? (
        <OrderDetailsModal
          details={selectedDetails}
          canAccept={canAccept}
          onAccept={handleAccept}
          onCancel={handleCloseModal}
        />
      ) : null}

      {ratingOrder ? (
        <ProviderCustomerRatingModal
          order={ratingOrder}
          workshopName={workshopLabel}
          onClose={handleCloseCustomerRating}
        />
      ) : null}

      {tasksOrderId ? (
        <ProviderTasksModal
          orderId={tasksOrderId}
          initialTasks={getOrderTasks(tasksOrderId)}
          onSave={handleSaveTasks}
          onClose={handleCloseTasksModal}
        />
      ) : null}
    </main>
  );
}
