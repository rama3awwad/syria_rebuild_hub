/**
 * Patch demo stats on existing syria_areas_generated.json without regenerating paths.
 * Keeps: infrastructure = 100 - readinessAvg
 */
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "../src/data/syria_areas_generated.json");

const META = {
  hasakah: {
    label: "الحسكة",
    priority: "medium",
    scores: { housingDamage: 62, reconstructionNeeds: 64 },
    readiness: { water: 50, electricity: 44, roads: 48, communications: 50 },
    gaps: ["تحديات في استمرارية الكهرباء", "طرق ربط بين التجمعات تحتاج تحسينًا"],
    needs: { damagedHomes: 3100, projects: 8, estimatedCostLabel: "150 مليون $" },
    summary: "احتياج متوسط إلى مرتفع مع تركيز على الربط الخدمي والطرق.",
  },
  "deir-ezzor": {
    label: "دير الزور",
    priority: "high",
    scores: { housingDamage: 88, reconstructionNeeds: 90 },
    readiness: { water: 30, electricity: 24, roads: 28, communications: 30 },
    gaps: [
      "تلف واسع في شبكات الكهرباء",
      "نقص حاد في محطات المياه",
      "طرق رئيسية متقطعة في عدة محاور",
    ],
    needs: { damagedHomes: 7100, projects: 18, estimatedCostLabel: "390 مليون $" },
    summary:
      "من أعلى المحافظات احتياجًا؛ فجوات البنية التحتية واضحة في العرض التجريبي.",
  },
  homs: {
    label: "حمص",
    priority: "medium",
    scores: { housingDamage: 68, reconstructionNeeds: 70 },
    readiness: { water: 52, electricity: 46, roads: 50, communications: 52 },
    gaps: [
      "أحياء سكنية تحتاج إعادة إعمار مكثف",
      "ضعف جزئي في شبكات المياه",
    ],
    needs: { damagedHomes: 4600, projects: 12, estimatedCostLabel: "230 مليون $" },
    summary: "محافظة مركزية باحتياج إعمار واضح وفرص رفع الجاهزية الخدمية.",
  },
  raqqa: {
    label: "الرقة",
    priority: "high",
    scores: { housingDamage: 80, reconstructionNeeds: 82 },
    readiness: { water: 44, electricity: 38, roads: 42, communications: 44 },
    gaps: ["نقص في محطات الضخ والمعالجة", "شبكات كهرباء غير مستقرة"],
    needs: { damagedHomes: 3900, projects: 10, estimatedCostLabel: "215 مليون $" },
    summary: "أولوية عالية لتحسين الخدمات الأساسية ودعم مشاريع الإعمار.",
  },
  aleppo: {
    label: "حلب",
    priority: "high",
    scores: { housingDamage: 90, reconstructionNeeds: 88 },
    readiness: { water: 36, electricity: 30, roads: 34, communications: 36 },
    gaps: [
      "شبكات كهرباء متضررة في أحياء واسعة",
      "ضغط مرتفع على شبكات المياه",
      "طرق داخلية تحتاج إعادة تأهيل",
    ],
    needs: { damagedHomes: 8200, projects: 21, estimatedCostLabel: "450 مليون $" },
    summary:
      "محافظة ذات احتياج إعمار مرتفع؛ جاهزية الخدمات ما زالت محدودة في عدة مناطق.",
  },
  hama: {
    label: "حماة",
    priority: "medium",
    scores: { housingDamage: 55, reconstructionNeeds: 53 },
    readiness: { water: 60, electricity: 54, roads: 58, communications: 60 },
    gaps: [
      "تفاوت في تغطية الكهرباء بين المدينة والأرياف",
      "أجزاء من شبكة الطرق بحاجة ترميم",
    ],
    needs: { damagedHomes: 2800, projects: 7, estimatedCostLabel: "135 مليون $" },
    summary: "احتياج متوسط مع فرص تحسين واضحة في المياه والكهرباء.",
  },
  damascus: {
    label: "دمشق",
    priority: "high",
    scores: { housingDamage: 78, reconstructionNeeds: 76 },
    readiness: { water: 54, electricity: 48, roads: 52, communications: 54 },
    gaps: [
      "ضغط مرتفع على خدمات المياه في أحياء متضررة",
      "تفاوت جاهزية الكهرباء بين المناطق",
      "أضرار سكنية مرتفعة في عدة بلدات",
      "ضعف الربط الطرقي مع بعض التجمعات",
    ],
    needs: {
      damagedHomes: 11400,
      projects: 28,
      estimatedCostLabel: "570 مليون $",
    },
    summary:
      "منطقة دمشق الكبرى في العرض التجريبي (المدينة وريفها معًا)؛ احتياج إعمار مرتفع مع تفاوت في جاهزية الخدمات.",
  },
  idlib: {
    label: "إدلب",
    priority: "high",
    scores: { housingDamage: 85, reconstructionNeeds: 84 },
    readiness: { water: 34, electricity: 28, roads: 32, communications: 34 },
    gaps: ["فجوات واسعة في خدمات الكهرباء", "نقص في شبكات الصرف والمياه"],
    needs: { damagedHomes: 5400, projects: 14, estimatedCostLabel: "295 مليون $" },
    summary: "احتياجات إعمار مرتفعة مع أولوية لتعزيز البنية التحتية الأساسية.",
  },
  sweida: {
    label: "السويداء",
    priority: "medium",
    scores: { housingDamage: 48, reconstructionNeeds: 50 },
    readiness: { water: 62, electricity: 56, roads: 60, communications: 62 },
    gaps: ["بعض التجمعات تحتاج تحسين شبكة المياه"],
    needs: { damagedHomes: 1600, projects: 4, estimatedCostLabel: "70 مليون $" },
    summary:
      "احتياج متوسط مع جاهزية خدمية أفضل نسبيًا من المحافظات الأعلى ضررًا.",
  },
  daraa: {
    label: "درعا",
    priority: "high",
    scores: { housingDamage: 84, reconstructionNeeds: 82 },
    readiness: { water: 42, electricity: 36, roads: 40, communications: 42 },
    gaps: [
      "أضرار واسعة في المساكن",
      "شبكات كهرباء ومياه بحاجة إعادة تأهيل",
    ],
    needs: { damagedHomes: 5200, projects: 13, estimatedCostLabel: "285 مليون $" },
    summary: "محافظة جنوبية ذات أولوية عالية ضمن بيانات العرض التجريبية.",
  },
  tartus: {
    label: "طرطوس",
    priority: "low",
    scores: { housingDamage: 28, reconstructionNeeds: 26 },
    readiness: { water: 76, electricity: 70, roads: 74, communications: 76 },
    gaps: ["ضغط موسمي على شبكة المياه في بعض التجمعات"],
    needs: { damagedHomes: 650, projects: 2, estimatedCostLabel: "25 مليون $" },
    summary: "مؤشرات جاهزية جيدة ضمن العرض التجريبي مع احتياج إعمار محدود.",
  },
  latakia: {
    label: "اللاذقية",
    priority: "low",
    scores: { housingDamage: 32, reconstructionNeeds: 30 },
    readiness: { water: 74, electricity: 68, roads: 72, communications: 74 },
    gaps: ["بعض الطرق الساحلية تحتاج صيانة دورية"],
    needs: { damagedHomes: 900, projects: 2, estimatedCostLabel: "35 مليون $" },
    summary: "جاهزية أعلى نسبيًا؛ الاحتياج يتركز على صيانة وتحسينات محدودة.",
  },
  quneitra: {
    label: "القنيطرة",
    priority: "medium",
    scores: { housingDamage: 60, reconstructionNeeds: 58 },
    readiness: { water: 46, electricity: 40, roads: 44, communications: 46 },
    gaps: ["طرق فرعية متضررة", "تغطية خدمات غير مستقرة"],
    needs: { damagedHomes: 1800, projects: 5, estimatedCostLabel: "85 مليون $" },
    summary: "احتياج متوسط مع تركيز على الطرق والخدمات الأساسية.",
  },
};

function averageReadiness(readiness) {
  const values = [
    readiness.water,
    readiness.electricity,
    readiness.roads,
    readiness.communications,
  ];
  return Math.round(
    values.reduce((sum, value) => sum + value, 0) / values.length,
  );
}

const areas = JSON.parse(fs.readFileSync(OUT, "utf8"));
const next = areas.map((area) => {
  const meta = META[area.id];
  if (!meta) throw new Error("Missing META for " + area.id);
  const readinessAvg = averageReadiness(meta.readiness);
  return {
    ...area,
    label: meta.label,
    priority: meta.priority,
    scores: {
      ...meta.scores,
      infrastructure: 100 - readinessAvg,
    },
    readiness: meta.readiness,
    gaps: meta.gaps,
    needs: meta.needs,
    summary: meta.summary,
  };
});

fs.writeFileSync(OUT, JSON.stringify(next));

let mismatches = 0;
for (const area of next) {
  const avg = averageReadiness(area.readiness);
  const weak = area.scores.infrastructure;
  const delta = weak - (100 - avg);
  if (delta !== 0) mismatches += 1;
  console.log(
    [
      area.label,
      "weak=" + weak,
      "ready=" + avg + "%",
      "delta=" + delta,
      "housing=" + area.scores.housingDamage,
      "homes=" + area.needs.damagedHomes,
      "projects=" + area.needs.projects,
      area.priority,
    ].join(" | "),
  );
}
console.log("mismatches=" + mismatches);
console.log("updated", OUT);
