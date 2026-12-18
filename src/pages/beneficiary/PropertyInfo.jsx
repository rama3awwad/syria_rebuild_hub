import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import {
  DAMAGE_LEGEND,
  DAMAGE_LEVELS,
  DEMO_MAP_LOCATION,
  PROPERTY_SERVICES,
  PROPERTY_TYPES,
  createEmptyServiceMap,
} from "../../data/propertyAssessment.js";
import {
  MAP_ZOOM_MAX,
  MAP_ZOOM_MIN,
  NOTES_MAX,
  applyFieldValidity,
  clampMapZoom,
  getPropertyFieldError,
  getServiceCardError,
  normalizePropertyField,
  validatePropertyInfoForm,
} from "../../validation/propertyInfoRules.js";
import "./PropertyInfo.css";

const STORAGE_KEY = "emaar_beneficiary_property";
const PHOTOS_MAX = 6;

function CameraViewfinderIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="379 1431 39 35"
      width="39"
      height="35"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M390.375 1466H387.125C382.645 1466 379 1462.73 379 1458.71V1455.79C379 1454.99 379.726 1454.33 380.625 1454.33C381.524 1454.33 382.25 1454.99 382.25 1455.79V1458.71C382.25 1461.12 384.437 1463.08 387.125 1463.08H390.375C391.274 1463.08 392 1463.74 392 1464.54C392 1465.35 391.274 1466 390.375 1466ZM418 1458.71V1455.79C418 1454.99 417.274 1454.33 416.375 1454.33C415.476 1454.33 414.75 1454.99 414.75 1455.79V1458.71C414.75 1461.12 412.563 1463.08 409.875 1463.08H406.625C405.726 1463.08 405 1463.74 405 1464.54C405 1465.35 405.726 1466 406.625 1466H409.875C414.355 1466 418 1462.73 418 1458.71ZM418 1441.21V1438.29C418 1434.27 414.355 1431 409.875 1431H406.625C405.726 1431 405 1431.65 405 1432.46C405 1433.26 405.726 1433.92 406.625 1433.92H409.875C412.563 1433.92 414.75 1435.88 414.75 1438.29V1441.21C414.75 1442.01 415.476 1442.67 416.375 1442.67C417.274 1442.67 418 1442.01 418 1441.21ZM382.25 1441.21V1438.29C382.25 1435.88 384.437 1433.92 387.125 1433.92H390.375C391.274 1433.92 392 1433.26 392 1432.46C392 1431.65 391.274 1431 390.375 1431H387.125C382.645 1431 379 1434.27 379 1438.29V1441.21C379 1442.01 379.726 1442.67 380.625 1442.67C381.524 1442.67 382.25 1442.01 382.25 1441.21ZM408.25 1445.58V1451.42C408.25 1453.83 406.063 1455.79 403.375 1455.79H393.625C390.937 1455.79 388.75 1453.83 388.75 1451.42V1445.58C388.75 1443.19 390.897 1441.25 393.549 1441.21L394.68 1439.63C395.278 1438.79 396.3 1438.29 397.413 1438.29H399.587C400.7 1438.29 401.721 1438.79 402.322 1439.63L403.451 1441.21C406.105 1441.25 408.25 1443.19 408.25 1445.58ZM401.75 1448.5C401.75 1446.89 400.296 1445.58 398.5 1445.58C396.704 1445.58 395.25 1446.89 395.25 1448.5C395.25 1450.11 396.704 1451.42 398.5 1451.42C400.296 1451.42 401.75 1450.11 401.75 1448.5Z"
      />
    </svg>
  );
}

const MAP_BLOCKS = [
  { x: 18, y: 17 },
  { x: 135, y: 17 },
  { x: 252, y: 17 },
  { x: 369, y: 17 },
  { x: 18, y: 113, accent: true },
  { x: 135, y: 113 },
  { x: 252, y: 113 },
  { x: 369, y: 113 },
  { x: 18, y: 209 },
  { x: 135, y: 209 },
  { x: 252, y: 209 },
  { x: 369, y: 209 },
];

const EMPTY_FORM = {
  locationSelected: false,
  address: "",
  area: "",
  floors: "",
  propertyType: "",
  services: createEmptyServiceMap(),
  notes: "",
  mapZoom: 2,
  location: null,
};

function readSavedForm() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_FORM };
    const parsed = JSON.parse(raw);
    return {
      ...EMPTY_FORM,
      ...parsed,
      mapZoom: clampMapZoom(parsed.mapZoom ?? EMPTY_FORM.mapZoom),
      services: {
        ...createEmptyServiceMap(),
        ...(parsed.services || {}),
      },
    };
  } catch {
    return { ...EMPTY_FORM };
  }
}

function gateValueFor(id, form) {
  if (id === "location") return form.locationSelected ? "1" : "";
  if (id === "propertyType") return form.propertyType || "";
  if (id === "services") {
    return getPropertyFieldError("services", form.services, form) ? "" : "1";
  }
  return form[id] ?? "";
}

export default function BeneficiaryPropertyInfo() {
  const navigate = useNavigate();
  const [form, setForm] = useState(readSavedForm);
  const [attempted, setAttempted] = useState(false);
  const [photos, setPhotos] = useState([]);
  const photoInputRef = useRef(null);
  const photosRef = useRef(photos);
  photosRef.current = photos;

  useEffect(() => {
    return () => {
      for (const photo of photosRef.current) {
        URL.revokeObjectURL(photo.url);
      }
    };
  }, []);

  const syncValidity = (id, value, nextForm) => {
    const el = document.getElementById(id);
    applyFieldValidity(el, getPropertyFieldError(id, value, nextForm));
  };

  const syncServiceValidity = (serviceId, nextForm) => {
    const el = document.getElementById(`service-${serviceId}`);
    applyFieldValidity(el, getServiceCardError(serviceId, nextForm));
  };

  const updateField = (id, rawValue) => {
    const value = normalizePropertyField(id, rawValue);
    setForm((prev) => {
      const next = { ...prev, [id]: value };
      queueMicrotask(() => syncValidity(id, value, next));
      return next;
    });
  };

  const handleBlur = (id) => {
    if (id === "address" && !form.locationSelected && !attempted) return;
    const value = id === "location" ? form.locationSelected : form[id];
    syncValidity(id, value, form);
  };

  const handleLocateProperty = () => {
    setForm((prev) => {
      const next = {
        ...prev,
        locationSelected: true,
        address: prev.address.trim()
          ? prev.address
          : DEMO_MAP_LOCATION.address,
        location: {
          lat: DEMO_MAP_LOCATION.lat,
          lng: DEMO_MAP_LOCATION.lng,
          source: "demo-map",
        },
      };
      queueMicrotask(() => {
        syncValidity("location", true, next);
        syncValidity("address", next.address, next);
      });
      return next;
    });
  };

  const handleZoom = (delta) => {
    setForm((prev) => ({
      ...prev,
      mapZoom: clampMapZoom(prev.mapZoom + delta),
    }));
  };

  const handlePropertyType = (typeId) => {
    setForm((prev) => {
      const next = { ...prev, propertyType: typeId };
      queueMicrotask(() => syncValidity("propertyType", typeId, next));
      return next;
    });
  };

  const toggleService = (serviceId) => {
    setForm((prev) => {
      const current = prev.services[serviceId];
      const selected = !current.selected;
      const next = {
        ...prev,
        services: {
          ...prev.services,
          [serviceId]: {
            selected,
            severity: selected ? current.severity : "",
          },
        },
      };
      queueMicrotask(() => {
        syncValidity("services", next.services, next);
        syncServiceValidity(serviceId, next);
      });
      return next;
    });
  };

  const setServiceSeverity = (serviceId, severity) => {
    setForm((prev) => {
      const next = {
        ...prev,
        services: {
          ...prev.services,
          [serviceId]: {
            selected: true,
            severity,
          },
        },
      };
      queueMicrotask(() => {
        syncValidity("services", next.services, next);
        syncServiceValidity(serviceId, next);
      });
      return next;
    });
  };

  const handleOpenPhotoPicker = () => {
    photoInputRef.current?.click();
  };

  const handlePhotosSelected = (event) => {
    const files = Array.from(event.target.files || []).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (files.length === 0) {
      event.target.value = "";
      return;
    }

    setPhotos((prev) => {
      const room = Math.max(0, PHOTOS_MAX - prev.length);
      const additions = files.slice(0, room).map((file) => ({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,
        name: file.name,
        url: URL.createObjectURL(file),
      }));
      return [...prev, ...additions];
    });
    event.target.value = "";
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setAttempted(true);
    const formEl = event.currentTarget;
    const errors = validatePropertyInfoForm(form);

    applyFieldValidity(
      document.getElementById("location"),
      errors.location || "",
    );
    applyFieldValidity(document.getElementById("address"), errors.address || "");
    applyFieldValidity(document.getElementById("area"), errors.area || "");
    applyFieldValidity(document.getElementById("floors"), errors.floors || "");
    applyFieldValidity(
      document.getElementById("propertyType"),
      errors.propertyType || "",
    );
    applyFieldValidity(
      document.getElementById("services"),
      errors.services || "",
    );
    applyFieldValidity(document.getElementById("notes"), errors.notes || "");

    for (const service of PROPERTY_SERVICES) {
      applyFieldValidity(
        document.getElementById(`service-${service.id}`),
        errors[`service:${service.id}`] || "",
      );
    }

    if (!formEl.reportValidity()) {
      const firstInvalid = formEl.querySelector(":invalid");
      firstInvalid?.focus?.();
      firstInvalid?.scrollIntoView?.({ block: "center", behavior: "smooth" });
      return;
    }

    const payload = {
      ...form,
      address: form.address.trim(),
      notes: form.notes.trim(),
      photoNames: photos.map((photo) => photo.name),
      photoCount: photos.length,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    navigate("/beneficiary/services");
  };

  const mapScale = 0.85 + form.mapZoom * 0.075;
  const servicesError = attempted
    ? getPropertyFieldError("services", form.services, form)
    : "";
  const locationError = attempted
    ? getPropertyFieldError("location", form.locationSelected, form)
    : "";
  const propertyTypeError = attempted
    ? getPropertyFieldError("propertyType", form.propertyType, form)
    : "";

  return (
    <main className="property-info">
      <div className="property-info__scaler">
        <div className="property-info__frame">
          <Navbar activeKey="property" />

          <h1 className="property-info__title">معلومات العقار</h1>
          <p className="property-info__subtitle">
            حدّد موقع العقار وأدخل بياناته، ثم اختر الخدمات المتضررة ودرجة الضرر.
          </p>

          <form
            className="property-info__form"
            onSubmit={handleSubmit}
            noValidate
          >
            {/* Validity gates for non-native controls */}
            <input
              id="location"
              name="location"
              className="property-info__gate"
              value={gateValueFor("location", form)}
              onChange={() => {}}
              tabIndex={-1}
              aria-hidden="true"
            />
            <input
              id="propertyType"
              name="propertyType"
              className="property-info__gate"
              value={gateValueFor("propertyType", form)}
              onChange={() => {}}
              tabIndex={-1}
              aria-hidden="true"
            />
            <input
              id="services"
              name="services"
              className="property-info__gate"
              value={gateValueFor("services", form)}
              onChange={() => {}}
              tabIndex={-1}
              aria-hidden="true"
            />

            <section
              className="property-info__property-block"
              aria-label="بيانات العقار وموقعه"
            >
              <div
                className={`property-info__map${
                  form.locationSelected ? " is-located" : ""
                }${locationError ? " is-invalid" : ""}`}
                aria-label="معاينة الخريطة"
              >
                <p className="property-info__map-preview-label">
                  معاينة موقع العقار
                </p>

                <div
                  className="property-info__map-canvas"
                  aria-hidden="true"
                  style={{ transform: `scale(${mapScale})` }}
                >
                  {MAP_BLOCKS.map((block) => (
                    <span
                      key={`${block.x}-${block.y}`}
                      className={`property-info__map-block${
                        block.accent ? " property-info__map-block--accent" : ""
                      }`}
                      style={{
                        left: `${(block.x / 466) * 100}%`,
                        top: `${(block.y / 354) * 100}%`,
                      }}
                    />
                  ))}
                  <span className="property-info__map-road-main" />
                  <span className="property-info__map-road-vert" />
                  <span className="property-info__map-halo" />
                  <span className="property-info__map-pin">
                    <span className="property-info__map-pin-core" />
                  </span>
                </div>

                <div
                  className="property-info__zoom"
                  role="group"
                  aria-label="تكبير وتصغير"
                >
                  <button
                    type="button"
                    className="property-info__zoom-btn"
                    aria-label="تكبير"
                    onClick={() => handleZoom(1)}
                    disabled={form.mapZoom >= MAP_ZOOM_MAX}
                  >
                    +
                  </button>
                  <span className="property-info__zoom-divider" aria-hidden="true" />
                  <button
                    type="button"
                    className="property-info__zoom-btn"
                    aria-label="تصغير"
                    onClick={() => handleZoom(-1)}
                    disabled={form.mapZoom <= MAP_ZOOM_MIN}
                  >
                    −
                  </button>
                </div>

                <div className="property-info__map-cta">
                  <p className="property-info__map-status">
                    {form.locationSelected
                      ? "تم تحديد موقع العقار"
                      : "لم يتم تحديد الموقع بعد"}
                  </p>
                  <button
                    type="button"
                    className="property-info__map-action"
                    onClick={handleLocateProperty}
                  >
                    {form.locationSelected
                      ? "إعادة تحديد الموقع"
                      : "تحديد موقع العقار"}
                  </button>
                </div>
              </div>

              <div className="property-info__field property-info__field--address">
                <label className="property-info__label" htmlFor="address">
                  عنوان العقار
                </label>
                <input
                  id="address"
                  name="address"
                  className="property-info__control"
                  type="text"
                  placeholder="سيظهر العنوان بعد تحديد الموقع من الخريطة"
                  value={form.address}
                  readOnly={!form.locationSelected}
                  maxLength={120}
                  onChange={(e) => updateField("address", e.target.value)}
                  onBlur={() => handleBlur("address")}
                />
              </div>

              <div className="property-info__field property-info__field--area">
                <label className="property-info__label" htmlFor="area">
                  مساحة العقار
                </label>
                <div className="property-info__control property-info__control--unit">
                  <span className="property-info__unit" aria-hidden="true">
                    م²
                  </span>
                  <input
                    id="area"
                    name="area"
                    className="property-info__control-input"
                    type="text"
                    inputMode="decimal"
                    placeholder="أدخل مساحة العقار"
                    value={form.area}
                    onChange={(e) => updateField("area", e.target.value)}
                    onBlur={() => handleBlur("area")}
                  />
                </div>
              </div>

              <div className="property-info__field property-info__field--floors">
                <label className="property-info__label" htmlFor="floors">
                  عدد الطوابق
                </label>
                <div className="property-info__control property-info__control--unit">
                  <span className="property-info__unit" aria-hidden="true">
                    طابق
                  </span>
                  <input
                    id="floors"
                    name="floors"
                    className="property-info__control-input"
                    type="text"
                    inputMode="numeric"
                    placeholder="أدخل عدد الطوابق"
                    value={form.floors}
                    onChange={(e) => updateField("floors", e.target.value)}
                    onBlur={() => handleBlur("floors")}
                  />
                </div>
              </div>

              <p className="property-info__type-label" id="property-type-label">
                نوع العقار
              </p>
              <div
                className={`property-info__types${
                  propertyTypeError ? " is-invalid" : ""
                }`}
                role="radiogroup"
                aria-labelledby="property-type-label"
              >
                {PROPERTY_TYPES.map((type) => {
                  const selected = form.propertyType === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`property-info__type property-info__type--${type.col}${
                        selected ? " is-selected" : ""
                      }`}
                      onClick={() => handlePropertyType(type.id)}
                    >
                      {type.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <header className="property-info__services-head">
              <h2 className="property-info__services-title">الخدمات المتضررة</h2>
              <p className="property-info__services-subtitle">
                حدد الخدمات المعطلة أو المتضررة، ثم اختر درجة الضرر لكل خدمة.
              </p>
              <span className="property-info__multi-badge">
                يمكن اختيار أكثر من خدمة
              </span>
            </header>

            <div className="property-info__legend" aria-label="دليل درجات الضرر">
              {DAMAGE_LEGEND.map((item) => (
                <div
                  key={item.id}
                  className={`property-info__legend-item property-info__legend-item--${item.tone}`}
                >
                  <span className="property-info__legend-label">{item.label}</span>
                  <span className="property-info__legend-desc">
                    {item.description}
                  </span>
                </div>
              ))}
            </div>

            <div
              className={`property-info__services${
                servicesError ? " is-invalid" : ""
              }`}
              aria-label="الخدمات المتضررة"
            >
              {PROPERTY_SERVICES.map((service) => {
                const entry = form.services[service.id];
                const selected = Boolean(entry?.selected);
                const severity = entry?.severity || "";
                const cardError = attempted
                  ? getServiceCardError(service.id, form)
                  : "";

                return (
                  <article
                    key={service.id}
                    className={`property-info__service property-info__service--${service.cell}${
                      selected ? " is-selected" : ""
                    }${cardError ? " is-invalid" : ""}`}
                  >
                    <input
                      id={`service-${service.id}`}
                      className="property-info__gate"
                      value={selected && severity ? "1" : selected ? "" : "ok"}
                      onChange={() => {}}
                      tabIndex={-1}
                      aria-hidden="true"
                    />

                    <button
                      type="button"
                      className={`property-info__service-check${
                        selected ? " is-checked" : ""
                      }`}
                      aria-pressed={selected}
                      aria-label={`تحديد خدمة ${service.title}`}
                      onClick={() => toggleService(service.id)}
                    />

                    <h3 className="property-info__service-title">
                      {service.title}
                    </h3>
                    <p className="property-info__service-desc">
                      {service.description}
                    </p>

                    <div
                      className={`property-info__severity${
                        selected ? " is-enabled" : ""
                      }`}
                      role="radiogroup"
                      aria-label={`درجة الضرر — ${service.title}`}
                    >
                      {DAMAGE_LEVELS.map((level) => {
                        const active = severity === level.id;
                        return (
                          <button
                            key={level.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            className={`property-info__severity-option property-info__severity-option--${level.tone}${
                              active ? " is-active" : ""
                            }`}
                            onClick={() =>
                              setServiceSeverity(service.id, level.id)
                            }
                          >
                            {level.label}
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>

            <button
              type="button"
              className="property-info__photos"
              onClick={handleOpenPhotoPicker}
              aria-label={
                photos.length > 0
                  ? `اضافة صور للعقار، تم اختيار ${photos.length}`
                  : "اضافة صور للعقار (اختياري)"
              }
            >
              <CameraViewfinderIcon className="property-info__photos-icon" />
              <span className="property-info__photos-label">
                {photos.length > 0
                  ? `اضافة صور للعقار (${photos.length})`
                  : "اضافة صور للعقار"}
              </span>
            </button>
            <input
              ref={photoInputRef}
              id="property-photos"
              className="property-info__photos-input"
              type="file"
              accept="image/*"
              multiple
              tabIndex={-1}
              aria-hidden="true"
              onChange={handlePhotosSelected}
            />

            <label className="property-info__visually-hidden" htmlFor="notes">
              تفاصيل إضافية (اختياري)
            </label>
            <textarea
              id="notes"
              name="notes"
              className="property-info__notes-input"
              placeholder="أضف أي تفاصيل تساعد على فهم حالة العقار أو طبيعة الأضرار..."
              rows={3}
              maxLength={NOTES_MAX}
              value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              onBlur={() => handleBlur("notes")}
            />

            <p className="property-info__hint">
              راجع بيانات العقار والخدمات المتضررة قبل المتابعة.
            </p>

            <button type="submit" className="property-info__next">
              التالي
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
