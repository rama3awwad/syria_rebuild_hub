/**
 * Illustrative GIS demo for Syria Rebuild Hub.
 * Governorate boundaries are simplified real shapes for visual recognition.
 * Scores / readiness / gaps are MOCK demo values — not official GIS data.
 *
 * Boundary geometry adapted from amCharts syriaLow geodata (CC BY 4.0).
 * https://www.amcharts.com/svg-maps/syria/
 * Quneitra includes a Golan western lobe for Arabic political-map demos.
 * All 14 Syrian governorates are represented (Damascus city + Rif Dimashq separate).
 */

import syriaAreas from "./syria_areas_generated.json";

export const GIS_LAYERS = [
  {
    id: "housingDamage",
    label: "أضرار المساكن",
    description:
      "تلوّن المحافظات حسب شدة الضرر السكني. الأغمق = ضرر أعلى.",
    highLabel: "ضرر مرتفع",
    lowLabel: "ضرر منخفض",
    scoreColumnLabel: "شدة الضرر",
    scoreHint: "رقم من 0 إلى 100 يوضح شدة الضرر السكني في المحافظة (تجريبي).",
  },
  {
    id: "reconstructionNeeds",
    label: "احتياجات إعادة الإعمار",
    description:
      "تلوّن المحافظات حسب حجم احتياجات الإعمار. الأغمق = احتياج أعلى.",
    highLabel: "احتياج مرتفع",
    lowLabel: "احتياج منخفض",
    scoreColumnLabel: "شدة الاحتياج",
    scoreHint:
      "رقم من 0 إلى 100 يوضح حجم احتياج إعادة الإعمار في المحافظة (تجريبي).",
  },
  {
    id: "infrastructure",
    label: "البنية التحتية",
    description:
      "تلوّن المحافظات حسب ضعف الجاهزية الخدمية. الأغمق = جاهزية أضعف.",
    highLabel: "جاهزية ضعيفة",
    lowLabel: "جاهزية أفضل",
    scoreColumnLabel: "ضعف الجاهزية",
    scoreHint:
      "يُحسب كـ 100 − متوسط الجاهزية (ماء/كهرباء/طرق/اتصالات). الأعلى = أضعف.",
  },
];

export const GIS_LAYER_IDS = GIS_LAYERS.map((layer) => layer.id);

/** One active layer at a time — clearer for the demo. */
export const DEFAULT_ACTIVE_LAYER = "housingDamage";

export const PRIORITY_LABELS = {
  high: "أولوية عالية",
  medium: "أولوية متوسطة",
  low: "أولوية منخفضة",
};

export const GIS_AREAS = syriaAreas;

export const GIS_MAP_VIEWBOX = "0 0 820 760";

/**
 * Tiny governorates that need an extra marker for discoverability.
 * Damascus city is a small polygon inside Rif Dimashq.
 * Quneitra is drawn at political-map scale (includes Golan), so not tiny here.
 */
export const GIS_TINY_AREA_IDS = new Set(["damascus"]);

export const GIS_INTENSITY_STOPS = [
  { max: 39, label: "منخفض", fill: "#D5E5DF" },
  { max: 64, label: "متوسط", fill: "#7FA99B" },
  { max: 100, label: "مرتفع", fill: "#17665A" },
];

export const READINESS_METRICS = [
  { id: "water", label: "المياه" },
  { id: "electricity", label: "الكهرباء" },
  { id: "roads", label: "الطرق" },
  { id: "communications", label: "الاتصالات" },
];

export function findGisLayerById(layerId) {
  return GIS_LAYERS.find((layer) => layer.id === layerId) ?? GIS_LAYERS[0];
}

export function getAreaIntensity(area, activeLayerId) {
  if (!activeLayerId) return null;
  // Keep infrastructure layer mathematically inverse of readiness.
  if (activeLayerId === "infrastructure") {
    return 100 - getAverageReadiness(area);
  }
  return area.scores[activeLayerId] ?? null;
}

export function intensityToFill(intensity) {
  if (intensity == null) return "#EEF2F0";
  const stop = GIS_INTENSITY_STOPS.find((item) => intensity <= item.max);
  return stop?.fill ?? GIS_INTENSITY_STOPS.at(-1).fill;
}

export function findGisAreaById(areaId) {
  return GIS_AREAS.find((area) => area.id === areaId) ?? null;
}

export function formatDamagedHomes(count) {
  return new Intl.NumberFormat("ar-SY").format(count);
}

export function getAverageReadiness(area) {
  const values = READINESS_METRICS.map((metric) => area.readiness[metric.id]);
  const total = values.reduce((sum, value) => sum + value, 0);
  return Math.round(total / values.length);
}

export function filterAreasByPriority(areas, highPriorityOnly) {
  if (!highPriorityOnly) return areas;
  return areas.filter((area) => area.priority === "high");
}

/** Ranked rows for governorate comparison under the active layer. */
export function buildGovernorateComparison(areas, activeLayerId) {
  return [...areas]
    .map((area) => ({
      id: area.id,
      label: area.label,
      priority: area.priority,
      layerScore: getAreaIntensity(area, activeLayerId) ?? 0,
      readinessAvg: getAverageReadiness(area),
      damagedHomes: area.needs.damagedHomes,
      projects: area.needs.projects,
    }))
    .sort((a, b) => {
      if (b.layerScore !== a.layerScore) return b.layerScore - a.layerScore;
      return b.damagedHomes - a.damagedHomes;
    });
}

/** Quick national summary shown before selecting a governorate. */
export function buildGisOverview(areas, activeLayerId) {
  const highPriorityAreas = areas.filter((area) => area.priority === "high");
  const damagedHomes = areas.reduce(
    (sum, area) => sum + area.needs.damagedHomes,
    0,
  );
  const projects = areas.reduce((sum, area) => sum + area.needs.projects, 0);
  const ranked = buildGovernorateComparison(areas, activeLayerId);
  const topArea = ranked[0] ?? null;
  const readinessAvg = areas.length
    ? Math.round(
        areas.reduce((sum, area) => sum + getAverageReadiness(area), 0) /
          areas.length,
      )
    : 0;

  return {
    governorateCount: areas.length,
    highPriorityCount: highPriorityAreas.length,
    damagedHomes,
    projects,
    readinessAvg,
    topArea,
  };
}
