/** Illustrative Syria 2026 demo catalog for beneficiary services / packages. */

/**
 * LTR grid order matching Figma absolute lefts:
 * top: 32 بلاط · 280 بلاط · 528 دهان
 * bottom: 32 حداد · 280 حداد · 528 سباكة
 */
export const PACKAGE_SERVICE_TAGS = [
  { id: "tiling-b", label: "بلاط" },
  { id: "tiling-a", label: "بلاط" },
  { id: "paint", label: "دهان" },
  { id: "smith-b", label: "حداد" },
  { id: "smith-a", label: "حداد" },
  { id: "plumbing", label: "سباكة" },
];

/** Unique services shown in Modal 6 (تأكيد طلب الباقة). */
export const PACKAGE_INCLUDED_SERVICES = [
  {
    id: "paint",
    label: "دهان",
    description: "أعمال دهان داخلية وخارجية",
  },
  {
    id: "plumbing",
    label: "سباكة",
    description: "تمديدات مياه وصحّية",
  },
  {
    id: "tiling",
    label: "بلاط",
    description: "أرضيات وجدران",
  },
  {
    id: "smith",
    label: "حداد",
    description: "أعمال معدنية",
  },
];

/** LTR row order matching Figma lefts: 24 بلاط · 110 سباكة · 196 دهان */
export const PROVIDER_SERVICE_TAGS = [
  { id: "tiling", label: "بلاط" },
  { id: "plumbing", label: "سباكة" },
  { id: "paint", label: "دهان" },
];

/**
 * Selectable services in Modal 7 (RTL visual: دهان → سباكة → بلاط).
 * Default selection in Figma: دهان.
 */
export const WORKSHOP_SELECTABLE_SERVICES = [
  { id: "paint", label: "دهان" },
  { id: "plumbing", label: "سباكة" },
  { id: "tiling", label: "بلاط" },
];

const LINKED_PROPERTY_LABEL = "عقارك المسجّل في الحساب";

/** Illustrative Damascus landline for demo contact flows (not a real line). */
export const DEMO_WORKSHOP_PHONE = {
  display: "011 443 2190",
  tel: "+963114432190",
};

export const RECONSTRUCTION_PACKAGES = [
  {
    id: "full",
    title: "باقة الترميم الشامل",
    workshop: "ورشة الشام للترميم",
    phone: DEMO_WORKSHOP_PHONE,
    verified: true,
    capacity: "28 فردًا",
    priceLabel: "6850$",
    costLabel: "الكلفة",
    tags: PACKAGE_SERVICE_TAGS,
    about:
      "باقة متعددة الخدمات تنفّذها ورشة الشام للترميم في دمشق وريفها وفق احتياج العقار المتضرر.",
    includedServices: PACKAGE_INCLUDED_SERVICES,
    linkedPropertyLabel: LINKED_PROPERTY_LABEL,
    left: 872,
  },
  {
    id: "partial",
    title: "باقة الترميم الجزئي",
    workshop: "ورشة حلب للإعمار",
    phone: {
      display: "021 362 8841",
      tel: "+963213628841",
    },
    verified: true,
    capacity: "18 فردًا",
    priceLabel: "3120$",
    costLabel: "الكلفة",
    tags: PACKAGE_SERVICE_TAGS,
    about:
      "باقة جزئية مناسبة لأضرار متوسطة في أحياء حلب وحمص، مع تركيز على الدهان والسباكة والبلاط.",
    includedServices: PACKAGE_INCLUDED_SERVICES,
    linkedPropertyLabel: LINKED_PROPERTY_LABEL,
    left: 72,
  },
];

function buildProvider({
  id,
  name,
  city,
  area,
  phone,
  capacity,
  specialtiesLabel,
  specialtiesShort,
  about,
  left,
}) {
  return {
    id,
    name,
    city,
    area,
    phone,
    verified: true,
    capacity,
    teamSizeLabel: capacity,
    providerTypeLabel: "ورشة",
    specialtiesLabel,
    specialtiesShort,
    subtitle: `فريق ${capacity}  ·  ${specialtiesShort}  ·  ${city}`,
    about,
    selectableServices: WORKSHOP_SELECTABLE_SERVICES,
    defaultSelectedServiceIds: ["paint"],
    linkedPropertyLabel: LINKED_PROPERTY_LABEL,
    tags: PROVIDER_SERVICE_TAGS,
    left,
  };
}

/** Right → left visual order (Figma left: 1352 … 72, step 320). */
export const SERVICE_PROVIDERS = [
  buildProvider({
    id: "provider-1",
    name: "ورشة الشام للترميم",
    city: "دمشق",
    area: "كفر سوسة",
    phone: DEMO_WORKSHOP_PHONE,
    capacity: "12 فردًا",
    specialtiesLabel: "دهان، سباكة، بلاط",
    specialtiesShort: "دهان وسباكة وبلاط",
    about:
      "ورشة دمشقية متخصصة بترميم الشقق والمنازل المتضررة في المزة وكفر سوسة وداريا.\nاختر الخدمة المطلوبة ثم أرسل تفاصيل الأعمال.",
    left: 1352,
  }),
  buildProvider({
    id: "provider-2",
    name: "ورشة حلب للإعمار",
    city: "حلب",
    area: "العزيزية",
    phone: {
      display: "021 362 8841",
      tel: "+963213628841",
    },
    capacity: "16 فردًا",
    specialtiesLabel: "دهان، سباكة، بلاط، كهرباء",
    specialtiesShort: "ترميم وإكساء",
    about:
      "فريق حلبي يعمل في العزيزية والسليمانية وحلب الجديدة.\nيركّز على إعادة الإكساء بعد الأضرار المتوسطة والشديدة.",
    left: 1032,
  }),
  buildProvider({
    id: "provider-3",
    name: "ورشة الساحل للتشطيب",
    city: "اللاذقية",
    area: "المشروع",
    phone: {
      display: "041 247 1193",
      tel: "+963412471193",
    },
    capacity: "10 أفراد",
    specialtiesLabel: "دهان، بلاط، سباكة",
    specialtiesShort: "تشطيب ساحلي",
    about:
      "ورشة في اللاذقية تغطي المشروع والزراعة والرمل الجنوبي.\nمناسبة لأعمال التشطيب والصيانة السريعة.",
    left: 712,
  }),
  buildProvider({
    id: "provider-4",
    name: "ورشة حمص للبناء",
    city: "حمص",
    area: "الإنشاءات",
    phone: {
      display: "031 215 7740",
      tel: "+963312157740",
    },
    capacity: "14 فردًا",
    specialtiesLabel: "سباكة، بلاط، دهان",
    specialtiesShort: "ترميم حمص",
    about:
      "فريق من حي الإنشاءات ووادي الذهب في حمص.\nينفّذ ترميم المنازل والمحال المتضررة بخطط عمل قصيرة.",
    left: 392,
  }),
  buildProvider({
    id: "provider-5",
    name: "ورشة الجنوب للإصلاح",
    city: "درعا",
    area: "درعا البلد",
    phone: {
      display: "015 232 6618",
      tel: "+963152326618",
    },
    capacity: "9 أفراد",
    specialtiesLabel: "دهان، سباكة، بلاط",
    specialtiesShort: "إصلاح منازل",
    about:
      "ورشة درعاوية تخدم درعا البلد والمحطة والصنمين.\nتركّز على إصلاح التمديدات والدهان والبلاط للمنازل المتضررة.",
    left: 72,
  }),
];
