/** Illustrative Syria 2026 demo orders for provider home + طلباتي tables. */

export const ORDER_TABS = [
  { id: "all", label: "الكل", countKey: "all" },
  { id: "new", label: "جديدة", countKey: "new" },
  { id: "in_progress", label: "قيد التنفيذ", countKey: "in_progress" },
  { id: "done", label: "مكتملة", countKey: "done" },
];

export const SERVICE_FILTERS = [
  { id: "all", label: "كل الخدمات" },
  { id: "paint", label: "دهان" },
  { id: "plumbing", label: "سباكة" },
  { id: "tiling", label: "بلاط" },
];

export const SORT_OPTIONS = [
  { id: "newest", label: "الأحدث أولاً" },
  { id: "oldest", label: "الأقدم أولاً" },
];

const DEFAULT_SERVICES_MAIN = [
  { id: "water", name: "مياه", severity: "درجة وسط" },
  { id: "ceramic", name: "سيراميك", severity: "درجة وسط" },
  { id: "electricity", name: "كهرباء", severity: "درجة وسط" },
  { id: "plumbing", name: "تمديدات صحية", severity: "درجة وسط" },
  { id: "tiling", name: "تلبيس وبلاط", severity: "درجة وسط" },
  { id: "roof", name: "عزل وسقف", severity: "درجة وسط" },
  { id: "paint", name: "دهان", severity: "درجة وسط", severityTone: "dark" },
];

const DEFAULT_SERVICES_SIDE = [
  { id: "doors", name: "ابواب ونوافذ", severity: "درجة وسط" },
  { id: "structure", name: "إنشاءات وهيكل", severity: "درجة خفيف" },
];

/**
 * Shared demo rows across Syrian governorates (2026).
 * Home table uses: title, location, client, currentStage, etaPrimary, etaSecondary
 * Orders table uses: title, location, client, status/statusLabel, datePrimary/dateSecondary, rating
 */
export const DEMO_ORDERS = [
  {
    id: "REQ-1048",
    title: "دهان شقة سكنية",
    service: "paint",
    client: "أحمد أبو سالم",
    location: "المزة، دمشق",
    property: {
      address: "دمشق — المزة، شارع الجلاء، بناء 18",
      area: "145 متر مربع",
      floors: "2",
      type: "منزل",
    },
    totalCostLabel: "4200 $",
    currentStage: "دهان الصالة",
    etaPrimary: "اليوم، ١٠:٣٠ ص",
    etaSecondary: "منذ ساعتين",
    status: "new",
    statusLabel: "طلب جديد",
    datePrimary: "اليوم، ١٠:٣٠ ص",
    dateSecondary: "منذ ساعتين",
    sortDate: "2026-12-04T10:30:00",
  },
  {
    id: "REQ-1045",
    title: "صيانة تمديدات المياه",
    service: "plumbing",
    client: "محمود النجار",
    location: "كفر سوسة، دمشق",
    property: {
      address: "دمشق — كفر سوسة، شارع بغداد، طابق 3",
      area: "120 متر مربع",
      floors: "4",
      type: "شقة",
    },
    totalCostLabel: "1850 $",
    currentStage: "اصلاح تمديدات المطبخ",
    etaPrimary: "غداً، ٣:١٥ م",
    etaSecondary: "٣ ديسمبر",
    status: "new",
    statusLabel: "طلب جديد",
    datePrimary: "أمس، ٣:١٥ م",
    dateSecondary: "٣ ديسمبر",
    sortDate: "2026-12-03T15:15:00",
  },
  {
    id: "REQ-1039",
    title: "تركيب بلاط أرضيات",
    service: "tiling",
    client: "سارة حمدان",
    location: "داريا، ريف دمشق",
    property: {
      address: "ريف دمشق — داريا، حي السبيل، منزل 27",
      area: "200 متر مربع",
      floors: "2",
      type: "منزل",
    },
    totalCostLabel: "5600 $",
    currentStage: "أرضيات الصالة",
    etaPrimary: "١ ديسمبر",
    etaSecondary: "منذ ٣ أيام",
    status: "in_progress",
    statusLabel: "قيد التنفيذ",
    datePrimary: "١ ديسمبر",
    dateSecondary: "منذ ٣ أيام",
    sortDate: "2026-12-01T12:00:00",
  },
  {
    id: "REQ-1032",
    title: "دهان غرفة معيشة",
    service: "paint",
    client: "خالد المصري",
    location: "العزيزية، حلب",
    property: {
      address: "حلب — العزيزية، شارع النيل، بناء الياسمين",
      area: "110 متر مربع",
      floors: "3",
      type: "شقة",
    },
    totalCostLabel: "2100 $",
    currentStage: "دهان الغرفة",
    etaPrimary: "٢٨ نوفمبر",
    etaSecondary: "منذ ٦ أيام",
    status: "done",
    statusLabel: "مكتمل",
    rating: 5,
    ratingComment: "متعاونين جدًا وسريعون في التنفيذ",
    packageTitle: "باقة الترميم الجزئي",
    datePrimary: "٢٨ نوفمبر",
    dateSecondary: "منذ ٦ أيام",
    sortDate: "2026-11-28T12:00:00",
  },
  {
    id: "REQ-1028",
    title: "إصلاح سباكة مطبخ",
    service: "plumbing",
    client: "ليلى منصور",
    location: "الإنشاءات، حمص",
    property: {
      address: "حمص — الإنشاءات، شارع الحضارة، منزل 9",
      area: "160 متر مربع",
      floors: "2",
      type: "منزل",
    },
    totalCostLabel: "980 $",
    currentStage: "تمديدات المطبخ",
    etaPrimary: "٢٦ نوفمبر",
    etaSecondary: "منذ أسبوع",
    status: "in_progress",
    statusLabel: "قيد التنفيذ",
    datePrimary: "٢٦ نوفمبر",
    dateSecondary: "منذ أسبوع",
    sortDate: "2026-11-26T09:00:00",
  },
  {
    id: "REQ-1021",
    title: "دهان واجهة خارجية",
    service: "paint",
    client: "يوسف درويش",
    location: "المشروع، اللاذقية",
    property: {
      address: "اللاذقية — المشروع، شارع الجمهورية، بناء النور",
      area: "95 متر مربع",
      floors: "5",
      type: "شقة",
    },
    totalCostLabel: "3400 $",
    currentStage: "دهان الواجهة",
    etaPrimary: "٢٤ نوفمبر",
    etaSecondary: "منذ ١٠ أيام",
    status: "done",
    statusLabel: "مكتمل",
    rating: 5,
    ratingComment: "واجهة المبنى أصبحت ممتازة، شغل نظيف",
    packageTitle: "دهان واجهة خارجية",
    datePrimary: "٢٤ نوفمبر",
    dateSecondary: "منذ ١٠ أيام",
    sortDate: "2026-11-24T11:00:00",
  },
  {
    id: "REQ-1017",
    title: "تركيب بلاط حمّام",
    service: "tiling",
    client: "رنا العطار",
    location: "دوما، ريف دمشق",
    property: {
      address: "ريف دمشق — دوما، حي القصور، منزل 41",
      area: "180 متر مربع",
      floors: "2",
      type: "منزل",
    },
    totalCostLabel: "2750 $",
    currentStage: "بلاط الحمّام",
    etaPrimary: "اليوم، ٨:٠٠ ص",
    etaSecondary: "منذ ٤ ساعات",
    status: "new",
    statusLabel: "طلب جديد",
    datePrimary: "اليوم، ٨:٠٠ ص",
    dateSecondary: "منذ ٤ ساعات",
    sortDate: "2026-12-04T08:00:00",
  },
  {
    id: "REQ-1012",
    title: "صيانة سخان مياه",
    service: "plumbing",
    client: "سامي حسن",
    location: "السليمانية، حلب",
    property: {
      address: "حلب — السليمانية، شارع الجمعة، طابق 2",
      area: "100 متر مربع",
      floors: "4",
      type: "شقة",
    },
    totalCostLabel: "640 $",
    currentStage: "صيانة السخان",
    etaPrimary: "أمس، ١١:٢٠ ص",
    etaSecondary: "٣ ديسمبر",
    status: "new",
    statusLabel: "طلب جديد",
    datePrimary: "أمس، ١١:٢٠ ص",
    dateSecondary: "٣ ديسمبر",
    sortDate: "2026-12-03T11:20:00",
  },
  {
    id: "REQ-1008",
    title: "دهان غرفتين",
    service: "paint",
    client: "هبة الخطيب",
    location: "وادي الذهب، حمص",
    property: {
      address: "حمص — وادي الذهب، شارع اليرموك، منزل 15",
      area: "130 متر مربع",
      floors: "1",
      type: "منزل",
    },
    totalCostLabel: "1900 $",
    currentStage: "دهان الغرف",
    etaPrimary: "٢٥ نوفمبر",
    etaSecondary: "منذ ٩ أيام",
    status: "in_progress",
    statusLabel: "قيد التنفيذ",
    datePrimary: "٢٥ نوفمبر",
    dateSecondary: "منذ ٩ أيام",
    sortDate: "2026-11-25T14:00:00",
  },
  {
    id: "REQ-1003",
    title: "بلاط مدخل منزل",
    service: "tiling",
    client: "فادي شاهين",
    location: "درعا البلد، درعا",
    property: {
      address: "درعا — درعا البلد، حي المحطة، منزل 6",
      area: "170 متر مربع",
      floors: "2",
      type: "منزل",
    },
    totalCostLabel: "1500 $",
    currentStage: "بلاط المدخل",
    etaPrimary: "٢٠ نوفمبر",
    etaSecondary: "منذ أسبوعين",
    status: "done",
    statusLabel: "مكتمل",
    rating: 5,
    ratingComment: "التزموا بالموعد والجودة عالية",
    packageTitle: "بلاط مدخل منزل",
    datePrimary: "٢٠ نوفمبر",
    dateSecondary: "منذ أسبوعين",
    sortDate: "2026-11-20T16:00:00",
  },
  {
    id: "REQ-0998",
    title: "سباكة دورة مياه",
    service: "plumbing",
    client: "مها بركات",
    location: "الميناء، طرطوس",
    property: {
      address: "طرطوس — الميناء، شارع الثورة، بناء البحر",
      area: "88 متر مربع",
      floors: "6",
      type: "شقة",
    },
    totalCostLabel: "720 $",
    currentStage: "تمديدات الدورة",
    etaPrimary: "٢٢ نوفمبر",
    etaSecondary: "منذ ١٢ يومًا",
    status: "in_progress",
    statusLabel: "قيد التنفيذ",
    datePrimary: "٢٢ نوفمبر",
    dateSecondary: "منذ ١٢ يومًا",
    sortDate: "2026-11-22T10:00:00",
  },
  {
    id: "REQ-0991",
    title: "دهان سقف صالة",
    service: "paint",
    client: "عمر ناجي",
    location: "الجورة، دير الزور",
    property: {
      address: "دير الزور — الجورة، شارع الفرات، منزل 33",
      area: "155 متر مربع",
      floors: "2",
      type: "منزل",
    },
    totalCostLabel: "1100 $",
    currentStage: "دهان السقف",
    etaPrimary: "١٨ نوفمبر",
    etaSecondary: "منذ أسبوعين",
    status: "done",
    statusLabel: "مكتمل",
    rating: 4,
    ratingComment: "النتيجة جيدة مع بعض التأخير البسيط",
    packageTitle: "دهان سقف صالة",
    datePrimary: "١٨ نوفمبر",
    dateSecondary: "منذ أسبوعين",
    sortDate: "2026-11-18T13:00:00",
  },
];

export const STATUS_META = {
  new: { status: "new", statusLabel: "طلب جديد" },
  pending: { status: "pending", statusLabel: "بانتظار التأكيد" },
  in_progress: { status: "in_progress", statusLabel: "قيد التنفيذ" },
  done: { status: "done", statusLabel: "مكتمل" },
};

export function getOrderDetails(orderId) {
  const order = DEMO_ORDERS.find((item) => item.id === orderId);
  const property = order?.property ?? {
    address: "دمشق — المزة، شارع الجلاء، بناء 18",
    area: "145 متر مربع",
    floors: "2",
    type: "منزل",
  };

  return {
    orderId,
    property,
    servicesMain: DEFAULT_SERVICES_MAIN,
    servicesSide: DEFAULT_SERVICES_SIDE,
    totalCostLabel: order?.totalCostLabel ?? "2500 $",
  };
}

export function countOrders(orders) {
  return {
    all: orders.length,
    new: orders.filter((o) => o.status === "new" || o.status === "pending")
      .length,
    in_progress: orders.filter((o) => o.status === "in_progress").length,
    done: orders.filter((o) => o.status === "done").length,
  };
}

export function filterOrders(orders, { tab, query, service, sort }) {
  let list = [...orders];

  if (tab === "new") {
    list = list.filter((o) => o.status === "new" || o.status === "pending");
  } else if (tab === "in_progress") {
    list = list.filter((o) => o.status === "in_progress");
  } else if (tab === "done") {
    list = list.filter((o) => o.status === "done");
  }

  if (service && service !== "all") {
    list = list.filter((o) => o.service === service);
  }

  const q = query.trim();
  if (q) {
    list = list.filter(
      (o) =>
        o.client.includes(q) ||
        o.id.includes(q) ||
        o.title.includes(q) ||
        o.location.includes(q) ||
        (o.currentStage && o.currentStage.includes(q)),
    );
  }

  list.sort((a, b) => {
    const diff = new Date(b.sortDate) - new Date(a.sortDate);
    return sort === "oldest" ? -diff : diff;
  });

  return list;
}

export function statusTone(status) {
  if (status === "new") return "new";
  if (status === "pending") return "pending";
  if (status === "in_progress") return "progress";
  if (status === "done") return "done";
  return "pending";
}
