/** Illustrative demo locations for beneficiary forms (Syria only — not production GIS). */

export const DEMO_CITIES = [
  { id: "damascus", label: "دمشق" },
  { id: "rif-dimashq", label: "ريف دمشق" },
  { id: "aleppo", label: "حلب" },
  { id: "homs", label: "حمص" },
  { id: "hama", label: "حماة" },
  { id: "latakia", label: "اللاذقية" },
  { id: "tartus", label: "طرطوس" },
  { id: "daraa", label: "درعا" },
  { id: "sweida", label: "السويداء" },
  { id: "idlib", label: "إدلب" },
  { id: "deir-ezzor", label: "دير الزور" },
  { id: "raqqa", label: "الرقة" },
  { id: "hasakah", label: "الحسكة" },
  { id: "quneitra", label: "القنيطرة" },
];

export const DEMO_NEIGHBORHOODS = {
  damascus: [
    { id: "mazzeh", label: "المزة" },
    { id: "kafr-souseh", label: "كفر سوسة" },
    { id: "midan", label: "الميدان" },
    { id: "jobar", label: "جوبر" },
    { id: "qaboun", label: "القابون" },
    { id: "barzeh", label: "برزة" },
    { id: "muhajirin", label: "المهاجرين" },
  ],
  "rif-dimashq": [
    { id: "darayya", label: "داريا" },
    { id: "douma", label: "دوما" },
    { id: "harasta", label: "حرستا" },
    { id: "irbin", label: "عربين" },
    { id: "qatana", label: "قطنا" },
    { id: "zabadani", label: "الزبداني" },
  ],
  aleppo: [
    { id: "aziziyah", label: "العزيزية" },
    { id: "suleimaniyah", label: "السليمانية" },
    { id: "new-aleppo", label: "حلب الجديدة" },
    { id: "sakhour", label: "الصاخور" },
    { id: "shaar", label: "الشعار" },
  ],
  homs: [
    { id: "inshaat", label: "الإنشاءات" },
    { id: "wadi-dahab", label: "وادي الذهب" },
    { id: "khaldiyeh", label: "الخالدية" },
    { id: "baba-amr", label: "بابا عمرو" },
  ],
  hama: [
    { id: "hadir", label: "الحاضر" },
    { id: "hamidiyeh", label: "الحميدية" },
    { id: "tariq-halab", label: "طريق حلب" },
  ],
  latakia: [
    { id: "project", label: "المشروع" },
    { id: "agriculture", label: "الزراعة" },
    { id: "slunfeh-road", label: "طريق صلنفة" },
    { id: "ramel-janoubi", label: "الرمل الجنوبي" },
  ],
  tartus: [
    { id: "harbor", label: "الميناء" },
    { id: "plane", label: "الغمقة" },
    { id: "sheikh-badr", label: "الشيخ بدر" },
  ],
  daraa: [
    { id: "daraa-balad", label: "درعا البلد" },
    { id: "mahatta", label: "المحطة" },
    { id: "sanamayn", label: "الصنمين" },
  ],
  sweida: [
    { id: "sweida-center", label: "المدينة" },
    { id: "mazraa", label: "المزرعة" },
  ],
  idlib: [
    { id: "idlib-center", label: "مدينة إدلب" },
    { id: "maarat", label: "معرة النعمان" },
  ],
  "deir-ezzor": [
    { id: "joura", label: "الجورة" },
    { id: "qusour", label: "القصور" },
  ],
  raqqa: [
    { id: "raqqa-center", label: "مركز الرقة" },
    { id: "mashlab", label: "المشلب" },
  ],
  hasakah: [
    { id: "hasakah-center", label: "مركز الحسكة" },
    { id: "qamishli", label: "القامشلي" },
  ],
  quneitra: [
    { id: "khan-arnabah", label: "خان أرنبة" },
    { id: "baath-city", label: "مدينة البعث" },
  ],
};

export function getNeighborhoodsForCity(cityId) {
  return DEMO_NEIGHBORHOODS[cityId] ?? [];
}

export function findCityLabel(cityId) {
  return DEMO_CITIES.find((city) => city.id === cityId)?.label ?? "";
}
