/**
 * Read helpers for beneficiary personal + property demo storage.
 */

export const PERSONAL_STORAGE_KEY = "emaar_beneficiary_personal";
export const PROPERTY_STORAGE_KEY = "emaar_beneficiary_property";

const EMPTY_PERSONAL = {
  firstName: "",
  fatherName: "",
  familyName: "",
  nationalId: "",
  mobile: "",
  city: "",
  neighborhood: "",
};

export function readPersonalInfo() {
  try {
    const raw = localStorage.getItem(PERSONAL_STORAGE_KEY);
    if (!raw) return { ...EMPTY_PERSONAL };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return { ...EMPTY_PERSONAL };
    }
    return { ...EMPTY_PERSONAL, ...parsed };
  } catch {
    return { ...EMPTY_PERSONAL };
  }
}

export function readPropertyInfo() {
  try {
    const raw = localStorage.getItem(PROPERTY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function formatDisplayName(personal) {
  const first = String(personal?.firstName ?? "").trim();
  if (!first) return "";
  return first;
}

export function formatPropertyHeadline(property) {
  if (!property) {
    return "منزل سكني · دمشق، المزة";
  }

  const typeLabel =
    property.propertyType === "apartment"
      ? "شقة سكنية"
      : property.propertyType === "commercial" ||
          property.propertyType === "shop"
        ? "عقار تجاري"
        : property.propertyType === "villa"
          ? "فيلا"
          : property.propertyType === "building"
            ? "مبنى سكني"
            : "منزل سكني";

  const placeParts = [property.address, property.location?.label]
    .map((part) => String(part ?? "").trim())
    .filter(Boolean);

  const place =
    placeParts[0] ||
    [property.city, property.neighborhood].filter(Boolean).join("، ") ||
    "دمشق، المزة";

  return `${typeLabel} · ${place}`;
}

export function formatPropertyMeta(property) {
  const areaRaw = property?.area;
  const floorsRaw = property?.floors;
  const area =
    areaRaw !== undefined && areaRaw !== null && String(areaRaw).trim() !== ""
      ? `${String(areaRaw).trim()} م²`
      : "١٤٥ م²";
  const floors =
    floorsRaw !== undefined &&
    floorsRaw !== null &&
    String(floorsRaw).trim() !== ""
      ? Number(floorsRaw) === 1
        ? "طابق واحد"
        : `${String(floorsRaw).trim()} طوابق`
      : "طابقان";

  return { area, floors };
}
