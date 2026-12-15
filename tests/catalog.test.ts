import { describe, it, expect } from "vitest";
import {
  stays,
  filterStays,
  destinations,
  categories,
  maxGuests,
} from "@/lib/catalog/properties";
import { formatMoney } from "@/lib/catalog/money";
import { estimateStay } from "@/lib/catalog/estimate";
describe("Catálogo de pruebas", () => {
  it("mantiene las fichas existentes y agrega quince españolas con estructura completa", () => {
    expect(stays).toHaveLength(28);
    expect(new Set(stays.map((s) => s.slug)).size).toBe(28);
    for (const stay of stays) {
      expect(stay.gallery).toHaveLength(5);
      expect(new Set(stay.gallery.map((p) => p.src.split("?")[0])).size).toBe(
        5,
      );
      expect(stay.sleeping).toHaveLength(stay.bedrooms);
      expect(stay.guests).toBeLessThanOrEqual(stay.beds * 2);
      expect(stay.host).toBeTruthy();
      expect(stay.rules.length).toBeGreaterThan(0);
    }
  });
  it("ofrece al menos tres alojamientos por destino español", () => {
    for (const destination of [
      "Madrid",
      "Barcelona",
      "Sevilla",
      "Valencia",
      "Málaga",
    ]) {
      const properties = filterStays({ destination });
      expect(properties).toHaveLength(3);
      expect(properties.map((property) => property.guests)).toEqual([2, 4, 6]);
      expect(properties.every((property) => property.currency === "EUR")).toBe(
        true,
      );
    }
  });
  it("incluye destinos, tipos y capacidad de los nuevos alojamientos", () => {
    expect(destinations).toContain("Cali");
    expect(categories).toContain("Casa");
    expect(maxGuests).toBe(6);
    expect(
      filterStays({ destination: "Barichara", category: "Casa", guests: 6 })[0]
        ?.slug,
    ).toBe("casa-patio-barichara");
  });
});
describe("Simulación sin reservas", () => {
  it("calcula noches y limpieza sin cambiar el catálogo", () => {
    const before = JSON.stringify(stays);
    expect(estimateStay("2027-01-02", "2027-01-05", 79.95, 12.5)).toEqual({
      nights: 3,
      subtotal: 239.85,
      cleaning: 12.5,
      total: 252.35,
    });
    expect(JSON.stringify(stays)).toBe(before);
  });
  it("rechaza fechas imposibles, invertidas, iguales y estancias superiores a 90 noches", () => {
    for (const dates of [
      ["2027-02-30", "2027-03-04"],
      ["2027-01-05", "2027-01-02"],
      ["2027-01-02", "2027-01-02"],
      ["2027-01-02", "2027-07-02"],
      ["", "2027-01-04"],
    ])
      expect(estimateStay(dates[0], dates[1], 79.95, 12.5)).toBeNull();
  });
});

it("formatea las tarifas en euros con céntimos", () => {
  expect(formatMoney(79.95).replace(/\s/g, " ")).toBe("79,95 €");
  expect(stays.every((s) => s.currency === "EUR")).toBe(true);
});
