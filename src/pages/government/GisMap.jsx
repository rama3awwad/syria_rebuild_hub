import { useId, useState } from "react";
import Navbar from "../../components/layout/Navbar.jsx";
import {
  DEFAULT_ACTIVE_LAYER,
  GIS_AREAS,
  GIS_TINY_AREA_IDS,
  GIS_INTENSITY_STOPS,
  GIS_LAYERS,
  GIS_MAP_VIEWBOX,
  PRIORITY_LABELS,
  READINESS_METRICS,
  buildGisOverview,
  buildGovernorateComparison,
  filterAreasByPriority,
  findGisAreaById,
  findGisLayerById,
  formatDamagedHomes,
  getAreaIntensity,
  intensityToFill,
} from "../../data/gisDemo.js";
import "./GisMap.css";

export default function GovernmentGisMap() {
  const layersTitleId = useId();
  const legendTitleId = useId();
  const detailsTitleId = useId();
  const compareTitleId = useId();
  const overviewTitleId = useId();
  const [activeLayerId, setActiveLayerId] = useState(DEFAULT_ACTIVE_LAYER);
  const [highPriorityOnly, setHighPriorityOnly] = useState(false);
  const [selectedAreaId, setSelectedAreaId] = useState(null);
  const [hoveredAreaId, setHoveredAreaId] = useState(null);

  const activeLayer = findGisLayerById(activeLayerId);
  const selectedArea = findGisAreaById(selectedAreaId);
  const overview = buildGisOverview(GIS_AREAS, activeLayerId);
  const visibleAreas = filterAreasByPriority(GIS_AREAS, highPriorityOnly);
  const comparisonRows = buildGovernorateComparison(visibleAreas, activeLayerId);

  function handleAreaSelect(areaId) {
    const area = findGisAreaById(areaId);
    if (highPriorityOnly && area?.priority !== "high") return;
    setSelectedAreaId((prev) => (prev === areaId ? null : areaId));
  }

  function clearSelection() {
    setSelectedAreaId(null);
  }

  function handleHighPriorityFilterChange(nextValue) {
    setHighPriorityOnly(nextValue);
    if (nextValue && selectedArea && selectedArea.priority !== "high") {
      setSelectedAreaId(null);
    }
  }

  return (
    <div className="gis-map-page">
      <div className="gis-map-page__scaler">
        <div className="gis-map-page__frame">
          <Navbar activeKey="gis" variant="beneficiary" />

          <main className="gis-map-page__main">
            <header className="gis-map-page__header">
              <h1 className="gis-map-page__title">الخريطة التفاعلية</h1>
              <p className="gis-map-page__subtitle">
                خريطة محافظات سوريا بحدود مبسّطة وبيانات تجريبية — ليست مصدرًا
                جغرافيًا أو إحصائيًا معتمدًا
              </p>
            </header>

            <section
              className="gis-map-page__overview"
              aria-labelledby={overviewTitleId}
            >
              <div className="gis-map-page__overview-head">
                <h2 id={overviewTitleId} className="gis-map-page__overview-title">
                  ملخص سريع قبل الاختيار
                </h2>
                <label className="gis-map-page__filter">
                  <input
                    type="checkbox"
                    checked={highPriorityOnly}
                    onChange={(event) =>
                      handleHighPriorityFilterChange(event.target.checked)
                    }
                  />
                  <span className="gis-map-page__filter-box" aria-hidden="true">
                    {highPriorityOnly ? (
                      <svg viewBox="0 0 14 14" width="12" height="12">
                        <path
                          d="M2.5 7.2 5.6 10.2 11.5 3.8"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : null}
                  </span>
                  <span>الأولوية العالية فقط</span>
                </label>
              </div>

              <ul className="gis-map-page__kpi-grid">
                <li className="gis-map-page__kpi">
                  <span className="gis-map-page__kpi-label">المحافظات</span>
                  <strong className="gis-map-page__kpi-value">
                    {overview.governorateCount}
                  </strong>
                </li>
                <li className="gis-map-page__kpi">
                  <span className="gis-map-page__kpi-label">أولوية عالية</span>
                  <strong className="gis-map-page__kpi-value">
                    {overview.highPriorityCount}
                  </strong>
                </li>
                <li className="gis-map-page__kpi">
                  <span className="gis-map-page__kpi-label">مساكن متضررة</span>
                  <strong className="gis-map-page__kpi-value">
                    {formatDamagedHomes(overview.damagedHomes)}
                  </strong>
                </li>
                <li className="gis-map-page__kpi">
                  <span className="gis-map-page__kpi-label">متوسط الجاهزية</span>
                  <strong className="gis-map-page__kpi-value">
                    {overview.readinessAvg}%
                  </strong>
                </li>
                <li className="gis-map-page__kpi gis-map-page__kpi--wide">
                  <span className="gis-map-page__kpi-label">
                    الأعلى في {activeLayer.scoreColumnLabel}
                  </span>
                  <strong className="gis-map-page__kpi-value">
                    {overview.topArea
                      ? `${overview.topArea.label} · ${overview.topArea.layerScore}`
                      : "—"}
                  </strong>
                </li>
              </ul>
            </section>

            <div className="gis-map-page__workspace">
              <section
                className="gis-map-page__map-panel"
                aria-label="خريطة محافظات سوريا"
              >
                <div className="gis-map-page__map-shell">
                  <p className="gis-map-page__map-badge" aria-hidden="true">
                    سوريا — بيانات تجريبية
                  </p>

                  <svg
                    className="gis-map-page__svg"
                    viewBox={GIS_MAP_VIEWBOX}
                    role="img"
                    aria-label="خريطة محافظات الجمهورية العربية السورية"
                  >
                    <rect
                      x="0"
                      y="0"
                      width="820"
                      height="760"
                      className="gis-map-page__svg-bg"
                    />

                    <rect
                      className="gis-map-page__sea"
                      x="0"
                      y="150"
                      width="40"
                      height="260"
                      rx="8"
                      aria-hidden="true"
                    />
                    <text
                      className="gis-map-page__sea-label"
                      x="20"
                      y="290"
                      transform="rotate(-90 20 290)"
                      aria-hidden="true"
                    >
                      المتوسط
                    </text>

                    {GIS_AREAS.map((area) => {
                      const intensity = getAreaIntensity(area, activeLayerId);
                      const isSelected = selectedAreaId === area.id;
                      const isHovered = hoveredAreaId === area.id;
                      const isDimmed =
                        highPriorityOnly && area.priority !== "high";
                      const isTiny = GIS_TINY_AREA_IDS.has(area.id);
                      const showLabel = !isDimmed;

                      return (
                        <g key={area.id}>
                          <path
                            d={area.path}
                            fillRule="evenodd"
                            className={`gis-map-page__region${
                              isSelected ? " is-selected" : ""
                            }${isHovered && !isDimmed ? " is-hovered" : ""}${
                              isDimmed ? " is-dimmed" : ""
                            }${isTiny ? " is-tiny" : ""}`}
                            fill={
                              isDimmed ? "#E7ECE9" : intensityToFill(intensity)
                            }
                            tabIndex={isDimmed ? -1 : 0}
                            role="button"
                            aria-pressed={isSelected}
                            aria-disabled={isDimmed}
                            aria-label={`محافظة ${area.label}`}
                            onClick={() => handleAreaSelect(area.id)}
                            onKeyDown={(event) => {
                              if (isDimmed) return;
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                handleAreaSelect(area.id);
                              }
                            }}
                            onMouseEnter={() => {
                              if (!isDimmed) setHoveredAreaId(area.id);
                            }}
                            onMouseLeave={() => setHoveredAreaId(null)}
                            onFocus={() => {
                              if (!isDimmed) setHoveredAreaId(area.id);
                            }}
                            onBlur={() => setHoveredAreaId(null)}
                          />
                          {isTiny && !isDimmed ? (
                            <circle
                              className={`gis-map-page__tiny-marker${
                                isSelected ? " is-selected" : ""
                              }`}
                              cx={area.labelX}
                              cy={area.labelY - 10}
                              r="5"
                              aria-hidden="true"
                            />
                          ) : null}
                          {showLabel ? (
                            <text
                              className={`gis-map-page__region-label${
                                isTiny ? " is-compact is-tiny-label" : ""
                              }`}
                              x={area.labelX}
                              y={isTiny ? area.labelY + 10 : area.labelY}
                              aria-hidden="true"
                            >
                              {area.label}
                            </text>
                          ) : null}
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <p className="gis-map-page__map-credit">
                  حدود المحافظات مبسّطة للعرض · البيانات الإحصائية تجريبية ·
                  14 محافظة بما فيها دمشق وريف دمشق منفصلتان
                  {highPriorityOnly
                    ? " · يظهر الآن تمييز محافظات الأولوية العالية فقط"
                    : ""}
                </p>

                {!selectedArea ? (
                  <p className="gis-map-page__selection gis-map-page__selection--hint">
                    انقر محافظة على الخريطة أو من جدول المقارنة لعرض التفاصيل
                  </p>
                ) : null}

                <section
                  className="gis-map-page__compare-card"
                  aria-labelledby={compareTitleId}
                >
                  <div className="gis-map-page__compare-head">
                    <h2
                      id={compareTitleId}
                      className="gis-map-page__sidebar-title"
                    >
                      مقارنة المحافظات
                    </h2>
                    <p className="gis-map-page__compare-note">
                      مرتّبة حسب «{activeLayer.scoreColumnLabel}» ضمن طبقة{" "}
                      {activeLayer.label}
                      {highPriorityOnly ? " · أولوية عالية فقط" : ""}.{" "}
                      {activeLayer.scoreHint}
                    </p>
                  </div>

                  <div className="gis-map-page__compare-scroll">
                    <table className="gis-map-page__compare-table">
                      <thead>
                        <tr>
                          <th scope="col">#</th>
                          <th scope="col">المحافظة</th>
                          <th scope="col">الأولوية</th>
                          <th scope="col">{activeLayer.scoreColumnLabel}</th>
                          <th scope="col">الجاهزية</th>
                          <th scope="col">مساكن متضررة</th>
                        </tr>
                      </thead>
                      <tbody>
                        {comparisonRows.map((row, index) => {
                          const isActive = selectedAreaId === row.id;
                          return (
                            <tr
                              key={row.id}
                              className={isActive ? "is-active" : undefined}
                            >
                              <td>{index + 1}</td>
                              <td>
                                <button
                                  type="button"
                                  className="gis-map-page__compare-link"
                                  onClick={() => handleAreaSelect(row.id)}
                                >
                                  {row.label}
                                </button>
                              </td>
                              <td>
                                <span
                                  className={`gis-map-page__priority gis-map-page__priority--${row.priority} gis-map-page__priority--table`}
                                >
                                  {PRIORITY_LABELS[row.priority]}
                                </span>
                              </td>
                              <td>{row.layerScore}</td>
                              <td>{row.readinessAvg}%</td>
                              <td>{formatDamagedHomes(row.damagedHomes)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              </section>

              <aside className="gis-map-page__sidebar">
                {selectedArea ? (
                  <section
                    className="gis-map-page__details-card"
                    aria-labelledby={detailsTitleId}
                  >
                    <div className="gis-map-page__details-head">
                      <div>
                        <h2
                          id={detailsTitleId}
                          className="gis-map-page__sidebar-title"
                        >
                          تفاصيل المنطقة
                        </h2>
                        <p className="gis-map-page__details-name">
                          {selectedArea.label}
                        </p>
                      </div>
                      <span
                        className={`gis-map-page__priority gis-map-page__priority--${selectedArea.priority}`}
                      >
                        {PRIORITY_LABELS[selectedArea.priority]}
                      </span>
                    </div>

                    <p className="gis-map-page__details-summary">
                      {selectedArea.summary}
                    </p>

                    <h3 className="gis-map-page__details-section-title">
                      مؤشرات الجاهزية
                    </h3>
                    <ul className="gis-map-page__readiness">
                      {READINESS_METRICS.map((metric) => {
                        const value = selectedArea.readiness[metric.id];
                        return (
                          <li
                            key={metric.id}
                            className="gis-map-page__readiness-item"
                          >
                            <div className="gis-map-page__readiness-row">
                              <span>{metric.label}</span>
                              <strong>{value}%</strong>
                            </div>
                            <div
                              className="gis-map-page__readiness-track"
                              aria-hidden="true"
                            >
                              <span
                                className="gis-map-page__readiness-fill"
                                style={{ width: `${value}%` }}
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ul>

                    <h3 className="gis-map-page__details-section-title">
                      فجوات الخدمات
                    </h3>
                    <ul className="gis-map-page__gaps">
                      {selectedArea.gaps.map((gap) => (
                        <li key={gap}>{gap}</li>
                      ))}
                    </ul>

                    <h3 className="gis-map-page__details-section-title">
                      احتياجات إعادة الإعمار
                    </h3>
                    <dl className="gis-map-page__needs">
                      <div>
                        <dt>مساكن متضررة</dt>
                        <dd>
                          {formatDamagedHomes(selectedArea.needs.damagedHomes)}
                        </dd>
                      </div>
                      <div>
                        <dt>مشاريع تقديرية</dt>
                        <dd>{selectedArea.needs.projects}</dd>
                      </div>
                      <div>
                        <dt>تكلفة تقديرية</dt>
                        <dd>{selectedArea.needs.estimatedCostLabel}</dd>
                      </div>
                    </dl>

                    <button
                      type="button"
                      className="gis-map-page__clear-btn"
                      onClick={clearSelection}
                    >
                      العودة للخريطة
                    </button>
                  </section>
                ) : (
                  <div className="gis-map-page__details-placeholder">
                    <p>اختر محافظة لعرض تفاصيلها</p>
                    <ul>
                      <li>جاهزية المياه والكهرباء والطرق والاتصالات</li>
                      <li>فجوات الخدمات</li>
                      <li>ملخص احتياجات الإعمار والأولوية</li>
                    </ul>
                  </div>
                )}

                <div
                  className="gis-map-page__layers-card"
                  aria-labelledby={layersTitleId}
                >
                  <h2 id={layersTitleId} className="gis-map-page__sidebar-title">
                    طبقة العرض
                  </h2>
                  <p className="gis-map-page__layers-intro">
                    اختر طبقة واحدة؛ يتغيّر تلوين المحافظات وجدول المقارنة حسبها.
                  </p>

                  <ul className="gis-map-page__layers">
                    {GIS_LAYERS.map((layer) => {
                      const checked = activeLayerId === layer.id;
                      return (
                        <li key={layer.id}>
                          <label
                            className={`gis-map-page__layer${
                              checked ? " is-active" : ""
                            }`}
                          >
                            <input
                              type="radio"
                              name="gis-layer"
                              checked={checked}
                              onChange={() => setActiveLayerId(layer.id)}
                            />
                            <span
                              className="gis-map-page__layer-radio"
                              aria-hidden="true"
                            />
                            <span className="gis-map-page__layer-copy">
                              <span className="gis-map-page__layer-label">
                                {layer.label}
                              </span>
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>

                  <p className="gis-map-page__layer-help" role="note">
                    {activeLayer.description}
                  </p>
                </div>

                <div
                  className="gis-map-page__legend-card"
                  aria-labelledby={legendTitleId}
                >
                  <h2 id={legendTitleId} className="gis-map-page__sidebar-title">
                    مفتاح الألوان
                  </h2>
                  <ul className="gis-map-page__legend">
                    {GIS_INTENSITY_STOPS.map((stop) => (
                      <li key={stop.label} className="gis-map-page__legend-item">
                        <span
                          className="gis-map-page__legend-swatch"
                          style={{ background: stop.fill }}
                          aria-hidden="true"
                        />
                        <span>
                          {stop.label === "مرتفع"
                            ? activeLayer.highLabel
                            : stop.label === "منخفض"
                              ? activeLayer.lowLabel
                              : "مستوى متوسط"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
