/** Illustrative demo catalog for beneficiary property assessment. */

export const PROPERTY_TYPES = [
  { id: "house", label: "منزل", col: "c1" },
  { id: "shop", label: "محل تجاري", col: "c2" },
  { id: "villa", label: "فيلا", col: "c3" },
  { id: "building", label: "مبنى سكني", col: "c4" },
];

export const DAMAGE_LEVELS = [
  { id: "light", label: "خفيف", tone: "light" },
  { id: "moderate", label: "متوسط", tone: "moderate" },
  { id: "severe", label: "شديد", tone: "severe" },
];

export const DAMAGE_LEGEND = [
  {
    id: "light",
    label: "خفيف",
    description: "أضرار بسيطة وإصلاحات محدودة",
    tone: "light",
  },
  {
    id: "moderate",
    label: "متوسط",
    description: "إصلاح أو استبدال أجزاء متضررة",
    tone: "moderate",
  },
  {
    id: "severe",
    label: "شديد",
    description: "تلف واسع يحتاج استبدال أجزاء كبيرة",
    tone: "severe",
  },
];

export const PROPERTY_SERVICES = [
  {
    id: "water",
    title: "مياه",
    description: "الشبكة الداخلية والخزانات والمضخات",
    cell: "r1c1",
  },
  {
    id: "electricity",
    title: "كهرباء",
    description: "التمديدات واللوحات والإنارة",
    cell: "r1c2",
  },
  {
    id: "plumbing",
    title: "تمديدات صحية وصرف",
    description: "الأدوات الصحية والصرف الداخلي",
    cell: "r1c3",
  },
  {
    id: "tiling",
    title: "تلبيس وبلاط",
    description: "اللياسة والأرضيات والجدران",
    cell: "r2c1",
  },
  {
    id: "paint",
    title: "دهان",
    description: "الدهان الداخلي والخارجي",
    cell: "r2c2",
  },
  {
    id: "doors",
    title: "أبواب ونوافذ",
    description: "خشب وألمنيوم وزجاج",
    cell: "r2c3",
  },
  {
    id: "roof",
    title: "عزل وسقف",
    description: "العزل المائي والأسقف والشرفات",
    cell: "r3c1",
  },
  {
    id: "structure",
    title: "إنشاءات وهيكل",
    description: "أعمدة وجدران حاملة وبلاطات",
    cell: "r3c2",
  },
  {
    id: "telecom",
    title: "اتصالات وإنترنت",
    description: "خطوط الهاتف والألياف",
    cell: "r3c3",
  },
];

/** Demo pin result after «تحديد موقع العقار» (Syria sample — not real GIS). */
export const DEMO_MAP_LOCATION = {
  address: "دمشق — المزة، شارع الجلاء، بناء 18",
  lat: 33.5042,
  lng: 36.2678,
  city: "دمشق",
  neighborhood: "المزة",
};

export const PROPERTY_TYPE_IDS = PROPERTY_TYPES.map((item) => item.id);
export const DAMAGE_LEVEL_IDS = DAMAGE_LEVELS.map((item) => item.id);
export const SERVICE_IDS = PROPERTY_SERVICES.map((item) => item.id);

export function createEmptyServiceMap() {
  return Object.fromEntries(
    SERVICE_IDS.map((id) => [id, { selected: false, severity: "" }]),
  );
}
