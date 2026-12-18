import { useEffect, useMemo, useState } from "react";
import Navbar from "../../components/layout/Navbar.jsx";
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
} from "../../data/providerOrders.js";
import {
  getOrderTasks,
  listProviderOrders,
  saveProviderOrderTasks,
  subscribeOrdersSync,
} from "../../data/providerOrderStorage.js";
import "./ProviderHome.css";

function toArabicDigits(value) {
  return String(value).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
}

/** Figma Frame 13 — provider home dashboard (stages table). */
export default function ProviderHome() {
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
  const [tasksOrderId, setTasksOrderId] = useState(null);
  const [ratingOrderId, setRatingOrderId] = useState(null);

  useEffect(() => subscribeOrdersSync(() => setOrders(listProviderOrders())), []);

  const counts = useMemo(() => countOrders(orders), [orders]);
  const ratingOrder = orders.find((item) => item.id === ratingOrderId) || null;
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

  const handleUpdateStages = (orderId) => {
    const order = orders.find((item) => item.id === orderId);
    if (order?.status === "done" && typeof order.rating === "number") {
      setTasksOrderId(null);
      setRatingOrderId(orderId);
      return;
    }
    setRatingOrderId(null);
    setTasksOrderId(orderId);
  };

  const handleCloseTasksModal = () => {
    setTasksOrderId(null);
  };

  const handleCloseCustomerRating = () => {
    setRatingOrderId(null);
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

  return (
    <main className="provider-home">
      <div className="provider-home__scaler">
        <div className="provider-home__frame">
          <Navbar variant="provider" activeKey="home" />

          <aside className="ph__account" aria-label="حساب مقدم الخدمة">
            <p className="ph__account-name">{workshopLabel}</p>
            <p className="ph__account-role">حساب مقدم خدمة</p>
          </aside>

          <section className="ph__board" aria-label="الرئيسية">
            <div aria-label="ملخص الطلبات">
              <article className="ph__stat ph__stat--new">
                <p className="ph__stat-label">طلبات جديدة</p>
                <p className="ph__stat-value">{toArabicDigits(counts.new)}</p>
                <p className="ph__stat-hint">بانتظار ردّك</p>
              </article>
              <article className="ph__stat ph__stat--progress">
                <p className="ph__stat-label">قيد التنفيذ</p>
                <p className="ph__stat-value">
                  {toArabicDigits(counts.in_progress)}
                </p>
                <p className="ph__stat-hint">أعمال تتابعها الآن</p>
              </article>
              <article className="ph__stat ph__stat--done">
                <p className="ph__stat-label">طلبات مكتملة</p>
                <p className="ph__stat-value">{toArabicDigits(counts.done)}</p>
                <p className="ph__stat-hint">تم تسليمها للعملاء</p>
              </article>
              <article className="ph__stat ph__stat--rating">
                <p className="ph__stat-label">متوسط التقييم</p>
                <p className="ph__stat-value">{toArabicDigits(avgRating)}</p>
                <p className="ph__stat-hint">للأعمال المكتملة</p>
              </article>
            </div>

            <div className="ph__panel">
              <h1 className="ph__panel-title">طلبات الخدمة</h1>

              <div className="ph__tabs" role="tablist" aria-label="تصفية الطلبات حسب المرحلة">
                {ORDER_TABS.map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`ph__tab${active ? " is-active" : ""}`}
                      onClick={() => setTab(item.id)}
                    >
                      {item.label}
                      {"  "}
                      {toArabicDigits(counts[item.countKey])}
                    </button>
                  );
                })}
              </div>

              <div className="ph__filters">
                <label className="ph__search">
                  <span className="visually-hidden">البحث في الطلبات</span>
                  <input
                    type="search"
                    placeholder="ابحث باسم العميل أو رقم الطلب"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>

                <label className="ph__select">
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

                <label className="ph__select">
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

              <div className="ph__table" role="table" aria-label="طلبات الخدمة ومراحل المتابعة">
                <div className="ph__thead" role="row">
                  <span role="columnheader">الطلب والخدمة</span>
                  <span role="columnheader">صاحب الطلب</span>
                  <span role="columnheader">المرحلة الحالية</span>
                  <span role="columnheader">الوقت المتوقع لإنهاء المرحلة</span>
                  <span role="columnheader" className="visually-hidden">
                    إجراءات
                  </span>
                </div>

                <div className="ph__tbody">
                  {visible.length === 0 ? (
                    <p className="ph__empty" role="status">
                      لا توجد طلبات مطابقة للتصفية الحالية.
                    </p>
                  ) : (
                    visible.map((order) => (
                      <div
                        key={order.id}
                        className="ph__row"
                        role="row"
                      >
                        <div className="ph__cell ph__cell--service" role="cell">
                          <p className="ph__order-title">{order.title}</p>
                          <p className="ph__order-loc">{order.location}</p>
                        </div>
                        <div className="ph__cell ph__cell--client" role="cell">
                          <p className="ph__client-name">{order.client}</p>
                        </div>
                        <div className="ph__cell ph__cell--stage" role="cell">
                          <p className="ph__stage">{order.currentStage}</p>
                        </div>
                        <div className="ph__cell ph__cell--eta" role="cell">
                          <p className="ph__date-main">{order.etaPrimary}</p>
                          <p className="ph__date-sub">{order.etaSecondary}</p>
                        </div>
                        <div className="ph__cell ph__cell--action" role="cell">
                          <button
                            type="button"
                            className="ph__update"
                            onClick={() => handleUpdateStages(order.id)}
                          >
                            {order.status === "done" &&
                            typeof order.rating === "number"
                              ? "عرض التقييم"
                              : "تحديث كل المراحل"}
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

      {tasksOrderId ? (
        <ProviderTasksModal
          orderId={tasksOrderId}
          initialTasks={getOrderTasks(tasksOrderId)}
          onSave={handleSaveTasks}
          onClose={handleCloseTasksModal}
        />
      ) : null}

      {ratingOrder ? (
        <ProviderCustomerRatingModal
          order={ratingOrder}
          workshopName={workshopLabel}
          onClose={handleCloseCustomerRating}
        />
      ) : null}
    </main>
  );
}
