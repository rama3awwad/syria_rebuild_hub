/**
 * Coherent Syria 2026 demo seed data for empty localStorage states.
 * Illustrative only — not official records.
 */

import { createEmptyServiceMap } from "./propertyAssessment.js";

/** Beneficiary personal profile shown when nothing is saved yet. */
export const DEMO_BENEFICIARY_PERSONAL = {
  firstName: "نور",
  fatherName: "محمود",
  familyName: "الحاج",
  nationalId: "01020304056",
  mobile: "0944123456",
  city: "damascus",
  neighborhood: "المزة",
};

/** Property assessment seed for the beneficiary demo walkthrough. */
export function createDemoPropertyForm() {
  const services = createEmptyServiceMap();
  services.water = { selected: true, severity: "moderate" };
  services.electricity = { selected: true, severity: "severe" };
  services.plumbing = { selected: true, severity: "moderate" };
  services.paint = { selected: true, severity: "light" };
  services.tiling = { selected: true, severity: "moderate" };
  services.roof = { selected: true, severity: "severe" };

  return {
    locationSelected: true,
    location: {
      address: "دمشق — المزة، شارع الجلاء، بناء 18",
      lat: 33.5042,
      lng: 36.2678,
      source: "demo-map",
      label: "دمشق، المزة",
    },
    address: "دمشق — المزة، شارع الجلاء، بناء 18",
    area: "145",
    floors: "2",
    propertyType: "house",
    services,
    notes:
      "ضرر في السقف والكهرباء بعد توقف الصيانة. مطلوب ترميم سريع للغرف الرئيسية في حي المزة بدمشق.",
    mapZoom: 2,
    city: "دمشق",
    neighborhood: "المزة",
  };
}

/** Provider / workshop profile seed (Damascus-based crew). */
export const DEMO_PROVIDER_PROFILE = {
  accountType: "workshop",
  fullName: "أبو محمد الشامي",
  phone: "0944556677",
  city: "دمشق",
  area: "كفر سوسة",
  profession: "ترميم وإعادة إعمار",
  address: "دمشق، كفر سوسة، شارع بغداد، مقابل مدرسة الأمل",
  workshopName: "ورشة الشام للترميم",
  specialties: [],
  customSpecialty: "",
  members: [
    {
      name: "محمد الأحمد",
      phone: "0933112233",
      specialties: ["paint", "tiling"],
      customSpecialty: "",
    },
    {
      name: "خالد اليوسف",
      phone: "0955667788",
      specialties: ["plumbing", "electric"],
      customSpecialty: "",
    },
    {
      name: "سامر درويش",
      phone: "0999887766",
      specialties: ["carpentry", "other"],
      customSpecialty: "أبواب ونوافذ",
    },
  ],
};
