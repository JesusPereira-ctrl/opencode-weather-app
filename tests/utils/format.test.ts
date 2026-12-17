import { describe, expect, test } from "bun:test";
import {
  cityKey,
  cityLabel,
  descripcionClima,
  formatFecha,
  formatTemp,
  toFahrenheit,
} from "../../src/utils/format.ts";
import { madrid } from "../helpers/fixtures.ts";

describe("toFahrenheit", () => {
  test("convierte los puntos de referencia", () => {
    expect(toFahrenheit(0)).toBe(32);
    expect(toFahrenheit(100)).toBe(212);
    expect(toFahrenheit(-40)).toBe(-40);
  });

  test("conserva decimales", () => {
    expect(toFahrenheit(21.3)).toBeCloseTo(70.34, 5);
  });
});

describe("formatTemp", () => {
  test("formatea con un decimal y la unidad", () => {
    expect(formatTemp(23.46, "C")).toBe("23.5°C");
    expect(formatTemp(0, "F")).toBe("0.0°F");
  });
});

describe("formatFecha", () => {
  test("muestra el día y el mes en español", () => {
    const texto = formatFecha("2026-12-17");
    expect(texto).toContain("17");
    expect(texto).toContain("dic");
  });
});

describe("descripcionClima", () => {
  test("códigos concretos", () => {
    expect(descripcionClima(0)).toBe("Despejado");
    expect(descripcionClima(1)).toBe("Mayormente despejado");
    expect(descripcionClima(2)).toBe("Parcialmente nublado");
    expect(descripcionClima(3)).toBe("Nublado");
    expect(descripcionClima(45)).toBe("Niebla");
    expect(descripcionClima(48)).toBe("Niebla con escarcha");
    expect(descripcionClima(85)).toBe("Chubascos de nieve");
    expect(descripcionClima(86)).toBe("Chubascos de nieve");
  });

  test("rangos de códigos", () => {
    for (const codigo of [51, 55, 57]) {
      expect(descripcionClima(codigo)).toBe("Llovizna");
    }
    for (const codigo of [61, 65, 67]) {
      expect(descripcionClima(codigo)).toBe("Lluvia");
    }
    for (const codigo of [71, 75, 77]) {
      expect(descripcionClima(codigo)).toBe("Nieve");
    }
    for (const codigo of [80, 82]) {
      expect(descripcionClima(codigo)).toBe("Chubascos");
    }
    for (const codigo of [95, 99]) {
      expect(descripcionClima(codigo)).toBe("Tormenta");
    }
  });

  test("código desconocido", () => {
    expect(descripcionClima(999)).toBe("Desconocido");
  });
});

describe("cityLabel", () => {
  test("una solo con nombre", () => {
    expect(cityLabel({ name: "Madrid", latitude: 1, longitude: 2 })).toBe(
      "Madrid",
    );
  });

  test("incluye las partes disponibles en orden", () => {
    expect(cityLabel(madrid)).toBe("Madrid, Madrid, España");
  });

  test("ignora campos vacíos", () => {
    expect(
      cityLabel({ ...madrid, admin1: undefined, country: "" }),
    ).toBe("Madrid");
  });
});

describe("cityKey", () => {
  test("recorta espacios y pasa a minúsculas", () => {
    expect(cityKey("  Madrid  ")).toBe("madrid");
    expect(cityKey("GUADALAJARA")).toBe("guadalajara");
  });
});
