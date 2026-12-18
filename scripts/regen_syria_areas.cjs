/**
 * Regenerate demo governorate SVG paths.
 * Most shapes: amcharts syriaLow (CC BY 4.0).
 * Quneitra: OSM relation 184885, western edge extended to Syrian political
 * claim of the Golan (~35.57E) so the SW outline matches common Arabic maps.
 * Damascus city (SY-DI) and Rif Dimashq (SY-RD) are separate — 14 governorates.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "src/data/syria_areas_generated.json");
const LOW = path.join(ROOT, "src/data/syriaLow.js");
const Q_OSM = path.join(ROOT, "src/data/quneitra_osm.json");

const WIDTH = 820;
const HEIGHT = 760;
const PAD = 28;

/**
 * Demo stats rules (keep numbers mutually consistent):
 * - readinessAvg = round(mean of water/electricity/roads/communications)
 * - infrastructure (ضعف الجاهزية) = 100 - readinessAvg
 * - reconstructionNeeds ≈ housingDamage (±3)
 * - projects ≈ damagedHomes / 400 (rounded)
 * - estimatedCost (USD millions): blended ~$40–55k per damaged home
 *   (light repair ≈$15–25k, partial ≈$30–45k, full rebuild ≈$55–80k;
 *   order-of-magnitude aligned with WB residential unit costs / app packages)
 */
const META = {
  hasakah: {
    id: "hasakah",
    label: "الحسكة",
    priority: "medium",
    scores: { housingDamage: 62, reconstructionNeeds: 64, infrastructure: 52 },
    readiness: { water: 50, electricity: 44, roads: 48, communications: 50 },
    gaps: ["تحديات في استمرارية الكهرباء", "طرق ربط بين التجمعات تحتاج تحسينًا"],
    needs: { damagedHomes: 3100, projects: 8, estimatedCostLabel: "150 مليون $" },
    summary: "احتياج متوسط إلى مرتفع مع تركيز على الربط الخدمي والطرق.",
  },
  "deir-ezzor": {
    id: "deir-ezzor",
    label: "دير الزور",
    priority: "high",
    scores: { housingDamage: 88, reconstructionNeeds: 90, infrastructure: 72 },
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
    id: "homs",
    label: "حمص",
    priority: "medium",
    scores: { housingDamage: 68, reconstructionNeeds: 70, infrastructure: 50 },
    readiness: { water: 52, electricity: 46, roads: 50, communications: 52 },
    gaps: [
      "أحياء سكنية تحتاج إعادة إعمار مكثف",
      "ضعف جزئي في شبكات المياه",
    ],
    needs: { damagedHomes: 4600, projects: 12, estimatedCostLabel: "230 مليون $" },
    summary: "محافظة مركزية باحتياج إعمار واضح وفرص رفع الجاهزية الخدمية.",
  },
  raqqa: {
    id: "raqqa",
    label: "الرقة",
    priority: "high",
    scores: { housingDamage: 80, reconstructionNeeds: 82, infrastructure: 58 },
    readiness: { water: 44, electricity: 38, roads: 42, communications: 44 },
    gaps: ["نقص في محطات الضخ والمعالجة", "شبكات كهرباء غير مستقرة"],
    needs: { damagedHomes: 3900, projects: 10, estimatedCostLabel: "215 مليون $" },
    summary: "أولوية عالية لتحسين الخدمات الأساسية ودعم مشاريع الإعمار.",
  },
  aleppo: {
    id: "aleppo",
    label: "حلب",
    priority: "high",
    scores: { housingDamage: 90, reconstructionNeeds: 88, infrastructure: 66 },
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
    id: "hama",
    label: "حماة",
    priority: "medium",
    scores: { housingDamage: 55, reconstructionNeeds: 53, infrastructure: 42 },
    readiness: { water: 60, electricity: 54, roads: 58, communications: 60 },
    gaps: [
      "تفاوت في تغطية الكهرباء بين المدينة والأرياف",
      "أجزاء من شبكة الطرق بحاجة ترميم",
    ],
    needs: { damagedHomes: 2800, projects: 7, estimatedCostLabel: "135 مليون $" },
    summary: "احتياج متوسط مع فرص تحسين واضحة في المياه والكهرباء.",
  },
  damascus: {
    id: "damascus",
    label: "دمشق",
    priority: "high",
    scores: { housingDamage: 74, reconstructionNeeds: 72, infrastructure: 41 },
    readiness: { water: 55, electricity: 50, roads: 62, communications: 68 },
    gaps: [
      "ضغط مرتفع على خدمات المياه في أحياء متضررة",
      "تفاوت جاهزية الكهرباء بين المناطق",
    ],
    needs: {
      damagedHomes: 5000,
      projects: 13,
      estimatedCostLabel: "250 مليون $",
    },
    summary:
      "محافظة المدينة؛ احتياج إعمار حضري مرتفع مع ضغط على المياه والكهرباء في أحياء متضررة.",
  },
  "rif-dimashq": {
    id: "rif-dimashq",
    label: "ريف دمشق",
    priority: "high",
    scores: { housingDamage: 82, reconstructionNeeds: 80, infrastructure: 55 },
    readiness: { water: 42, electricity: 38, roads: 48, communications: 52 },
    gaps: [
      "أضرار سكنية مرتفعة في عدة بلدات",
      "ضعف الربط الطرقي مع بعض التجمعات",
    ],
    needs: {
      damagedHomes: 6400,
      projects: 16,
      estimatedCostLabel: "320 مليون $",
    },
    summary:
      "أولوية عالية لإعادة الإعمار السكني وتحسين خدمات الأرياف المحيطة بدمشق.",
  },
  idlib: {
    id: "idlib",
    label: "إدلب",
    priority: "high",
    scores: { housingDamage: 85, reconstructionNeeds: 84, infrastructure: 68 },
    readiness: { water: 34, electricity: 28, roads: 32, communications: 34 },
    gaps: ["فجوات واسعة في خدمات الكهرباء", "نقص في شبكات الصرف والمياه"],
    needs: { damagedHomes: 5400, projects: 14, estimatedCostLabel: "295 مليون $" },
    summary: "احتياجات إعمار مرتفعة مع أولوية لتعزيز البنية التحتية الأساسية.",
  },
  sweida: {
    id: "sweida",
    label: "السويداء",
    priority: "medium",
    scores: { housingDamage: 48, reconstructionNeeds: 50, infrastructure: 40 },
    readiness: { water: 62, electricity: 56, roads: 60, communications: 62 },
    gaps: ["بعض التجمعات تحتاج تحسين شبكة المياه"],
    needs: { damagedHomes: 1600, projects: 4, estimatedCostLabel: "70 مليون $" },
    summary:
      "احتياج متوسط مع جاهزية خدمية أفضل نسبيًا من المحافظات الأعلى ضررًا.",
  },
  daraa: {
    id: "daraa",
    label: "درعا",
    priority: "high",
    scores: { housingDamage: 84, reconstructionNeeds: 82, infrastructure: 60 },
    readiness: { water: 42, electricity: 36, roads: 40, communications: 42 },
    gaps: [
      "أضرار واسعة في المساكن",
      "شبكات كهرباء ومياه بحاجة إعادة تأهيل",
    ],
    needs: { damagedHomes: 5200, projects: 13, estimatedCostLabel: "285 مليون $" },
    summary: "محافظة جنوبية ذات أولوية عالية ضمن بيانات العرض التجريبية.",
  },
  tartus: {
    id: "tartus",
    label: "طرطوس",
    priority: "low",
    scores: { housingDamage: 28, reconstructionNeeds: 26, infrastructure: 26 },
    readiness: { water: 76, electricity: 70, roads: 74, communications: 76 },
    gaps: ["ضغط موسمي على شبكة المياه في بعض التجمعات"],
    needs: { damagedHomes: 650, projects: 2, estimatedCostLabel: "25 مليون $" },
    summary: "مؤشرات جاهزية جيدة ضمن العرض التجريبي مع احتياج إعمار محدود.",
  },
  latakia: {
    id: "latakia",
    label: "اللاذقية",
    priority: "low",
    scores: { housingDamage: 32, reconstructionNeeds: 30, infrastructure: 28 },
    readiness: { water: 74, electricity: 68, roads: 72, communications: 74 },
    gaps: ["بعض الطرق الساحلية تحتاج صيانة دورية"],
    needs: { damagedHomes: 900, projects: 2, estimatedCostLabel: "35 مليون $" },
    summary: "جاهزية أعلى نسبيًا؛ الاحتياج يتركز على صيانة وتحسينات محدودة.",
  },
  quneitra: {
    id: "quneitra",
    label: "القنيطرة",
    priority: "medium",
    scores: { housingDamage: 60, reconstructionNeeds: 58, infrastructure: 56 },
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
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

/** Keep stored infrastructure score locked to readiness so demo numbers cannot drift. */
for (const meta of Object.values(META)) {
  meta.scores.infrastructure = 100 - averageReadiness(meta.readiness);
}

const ID_MAP = {
  "SY-HA": "hasakah",
  "SY-DY": "deir-ezzor",
  "SY-HI": "homs",
  "SY-RA": "raqqa",
  "SY-HL": "aleppo",
  "SY-HM": "hama",
  "SY-RD": "rif-dimashq",
  "SY-ID": "idlib",
  "SY-SU": "sweida",
  "SY-DR": "daraa",
  "SY-TA": "tartus",
  "SY-LA": "latakia",
  "SY-QU": "quneitra",
  "SY-DI": "damascus",
};

function loadSyriaLow() {
  const txt = fs.readFileSync(LOW, "utf8");
  const start = txt.indexOf('{ "type": "FeatureCollection"');
  const end = txt.indexOf("};", start);
  return JSON.parse(txt.slice(start, end + 1));
}

function ringArea(ring) {
  let a = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[(i + 1) % ring.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}

function largestOuterRing(geometry) {
  const polys =
    geometry.type === "Polygon"
      ? [geometry.coordinates]
      : geometry.coordinates;
  let best = null;
  let bestAbs = -1;
  for (const poly of polys) {
    const outer = poly[0];
    const abs = Math.abs(ringArea(outer));
    if (abs > bestAbs) {
      bestAbs = abs;
      best = outer;
    }
  }
  return best.map(([lon, lat]) => [lon, lat]);
}

/**
 * Expand amcharts Quneitra with a smooth Golan claim lobe on the west.
 * Keeps the original eastern seams with Rif Dimashq / Daraa so neighbors align.
 */
function buildPoliticalQuneitra(amchartsRing) {
  const open =
    amchartsRing[0][0] === amchartsRing[amchartsRing.length - 1][0] &&
    amchartsRing[0][1] === amchartsRing[amchartsRing.length - 1][1]
      ? amchartsRing.slice(0, -1)
      : amchartsRing.slice();

  // Amcharts ring runs: north → east/south (inland) → south tip → west return north.
  // Find southernmost vertex; everything after it is the old west return to replace.
  let southIdx = 0;
  for (let i = 1; i < open.length; i++) {
    if (open[i][1] < open[southIdx][1]) southIdx = i;
  }

  // Keep inland seam with Rif/Daraa, but drop the old southern stub so the
  // Golan lobe can run further south like Arabic political atlases.
  const inland = open.slice(0, Math.max(2, southIdx));
  const northLat = Math.max(...open.map((p) => p[1]));
  const southLat = 32.72; // Golan SW tip on political maps
  const hermonLat = 33.4;

  // Smooth Golan western edge (south → north) — tall N–S lobe.
  const golanWestSouthToNorth = [
    [35.7, southLat],
    [35.62, southLat + 0.06],
    [35.575, 32.95],
    [35.57, 33.1],
    [35.575, 33.22],
    [35.6, 33.32],
    [35.65, hermonLat],
    [35.78, hermonLat - 0.02],
    [open[0][0], Math.max(open[0][1], northLat)],
  ];

  const ring = inland.concat(golanWestSouthToNorth);
  ring.push(ring[0].slice());
  return ring;
}

function douglasPeucker(points, epsilon) {
  if (points.length < 3) return points.slice();
  const sq = (x) => x * x;
  const segDist = (p, a, b) => {
    let x = a[0],
      y = a[1];
    let dx = b[0] - x,
      dy = b[1] - y;
    if (dx !== 0 || dy !== 0) {
      const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
      if (t > 1) {
        x = b[0];
        y = b[1];
      } else if (t > 0) {
        x += dx * t;
        y += dy * t;
      }
    }
    return sq(p[0] - x) + sq(p[1] - y);
  };
  const rec = (pts) => {
    let maxD = 0,
      idx = 0;
    const end = pts.length - 1;
    for (let i = 1; i < end; i++) {
      const d = segDist(pts[i], pts[0], pts[end]);
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    if (maxD > epsilon * epsilon) {
      const left = rec(pts.slice(0, idx + 1));
      const right = rec(pts.slice(idx));
      return left.slice(0, -1).concat(right);
    }
    return [pts[0], pts[end]];
  };
  const closed =
    points[0][0] === points[points.length - 1][0] &&
    points[0][1] === points[points.length - 1][1];
  const open = closed ? points.slice(0, -1) : points.slice();
  const simplified = rec(open);
  if (closed) simplified.push(simplified[0].slice());
  return simplified;
}

function collectBounds(rings) {
  let minLon = Infinity,
    maxLon = -Infinity,
    minLat = Infinity,
    maxLat = -Infinity;
  for (const ring of rings) {
    for (const [lon, lat] of ring) {
      minLon = Math.min(minLon, lon);
      maxLon = Math.max(maxLon, lon);
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
    }
  }
  return { minLon, maxLon, minLat, maxLat };
}

function makeProjector(bounds) {
  const { minLon, maxLon, minLat, maxLat } = bounds;
  const usableW = WIDTH - PAD * 2;
  const usableH = HEIGHT - PAD * 2;
  const scale = Math.min(
    usableW / (maxLon - minLon),
    usableH / (maxLat - minLat),
  );
  const ox = PAD + (usableW - (maxLon - minLon) * scale) / 2;
  const oy = PAD + (usableH - (maxLat - minLat) * scale) / 2;
  return ([lon, lat]) => [
    ox + (lon - minLon) * scale,
    oy + (maxLat - lat) * scale,
  ];
}

function toPath(ring) {
  return (
    ring
      .map((p, i) => {
        const x = p[0].toFixed(1);
        const y = p[1].toFixed(1);
        return `${i === 0 ? "M" : "L"}${x} ${y}`;
      })
      .join(" ") + " Z"
  );
}

function centroid(ring) {
  let a = 0,
    cx = 0,
    cy = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[i + 1];
    const cross = x1 * y2 - x2 * y1;
    a += cross;
    cx += (x1 + x2) * cross;
    cy += (y1 + y2) * cross;
  }
  a *= 0.5;
  if (Math.abs(a) < 1e-9) {
    const n = ring.length - 1;
    return [
      ring.slice(0, n).reduce((s, p) => s + p[0], 0) / n,
      ring.slice(0, n).reduce((s, p) => s + p[1], 0) / n,
    ];
  }
  return [cx / (6 * a), cy / (6 * a)];
}

function pointInRing(point, ring) {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0],
      yi = ring[i][1];
    const xj = ring[j][0],
      yj = ring[j][1];
    const intersect =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi + 0.0) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/** Drop vertices of subject that fall inside clip ring; keep order. */
function subtractInteriorPoints(subject, clip) {
  const filtered = subject.filter((p, i) => {
    // always keep first/last if closed duplicate
    if (i === 0 || i === subject.length - 1) return true;
    return !pointInRing(p, clip);
  });
  if (filtered.length < 4) return subject;
  return filtered;
}

function main() {
  const low = loadSyriaLow();

  const ringsLonLat = {};

  for (const f of low.features) {
    const id = ID_MAP[f.id];
    if (!id) continue;
    let ring = largestOuterRing(f.geometry);
    // close ring
    if (
      ring[0][0] !== ring[ring.length - 1][0] ||
      ring[0][1] !== ring[ring.length - 1][1]
    ) {
      ring = ring.concat([ring[0].slice()]);
    }
    if (id === "quneitra") ring = buildPoliticalQuneitra(ring);
    ringsLonLat[id] = ring;
  }

  // Prevent Rif Dimashq/Daraa outlines from painting over extended Golan.
  ringsLonLat["rif-dimashq"] = subtractInteriorPoints(
    ringsLonLat["rif-dimashq"],
    ringsLonLat.quneitra,
  );
  ringsLonLat.daraa = subtractInteriorPoints(
    ringsLonLat.daraa,
    ringsLonLat.quneitra,
  );

  const bounds = collectBounds(Object.values(ringsLonLat));
  const project = makeProjector(bounds);

  // damascus after rif-dimashq so the tiny city paints above the rural ring.
  const order = [
    "hasakah",
    "deir-ezzor",
    "homs",
    "raqqa",
    "aleppo",
    "hama",
    "rif-dimashq",
    "damascus",
    "idlib",
    "sweida",
    "daraa",
    "tartus",
    "latakia",
    "quneitra",
  ];

  const areas = order.map((id) => {
    let ring = ringsLonLat[id].map(project);
    // simplify in SVG units — keep damascus city unsimplified (very few pts)
    const eps =
      id === "damascus"
        ? 0.2
        : id === "quneitra"
          ? 0.8
          : id === "rif-dimashq" || id === "daraa"
            ? 1.8
            : 2.2;
    ring = douglasPeucker(ring, eps);
    if (
      ring[0][0] !== ring[ring.length - 1][0] ||
      ring[0][1] !== ring[ring.length - 1][1]
    ) {
      ring.push(ring[0].slice());
    }
    const [lx, ly] = centroid(ring);
    return {
      ...META[id],
      path: toPath(ring),
      labelX: +lx.toFixed(1),
      labelY: +ly.toFixed(1),
    };
  });

  fs.writeFileSync(OUT, JSON.stringify(areas));

  const q = areas.find((a) => a.id === "quneitra");
  const d = areas.find((a) => a.id === "daraa");
  console.log("wrote", OUT);
  console.log("bounds", bounds);
  console.log("quneitra pts", q.path.split("L").length, "label", q.labelX, q.labelY);
  console.log("quneitra path sample", q.path.slice(0, 160));
}

main();
