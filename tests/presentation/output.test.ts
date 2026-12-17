import { describe, expect, test } from "bun:test";
import {
  pausa,
  printCityList,
  printError,
  printForecast,
  printSuccess,
  printWeather,
} from "../../src/presentation/output.ts";
import type { DailyForecast } from "../../src/types/Weather.ts";
import { madrid } from "../helpers/fixtures.ts";
import { captureConsole } from "../helpers/setup.ts";

describe("salida básica", () => {
  test("pausa imprime una línea en blanco", () => {
    const salida = captureConsole();
    try {
      pausa();
      expect(salida.logs).toEqual([""]);
    } finally {
      salida.restore();
    }
  });

  test("printError y printSuccess imprimen el mensaje", () => {
    const salida = captureConsole();
    try {
      printError("  Falló");
      printSuccess("  Listo");
      expect(salida.text()).toContain("Falló");
      expect(salida.text()).toContain("Listo");
    } finally {
      salida.restore();
    }
  });
});

describe("printCityList", () => {
  test("numera y marca la ciudad por defecto", () => {
    const salida = captureConsole();
    try {
      printCityList([madrid, { ...madrid, name: "Ottawa" }], "madrid");
      expect(salida.logs[0]).toContain("1. Madrid, Madrid, España (default)");
      expect(salida.logs[1]).toContain("2. Ottawa, Madrid, España");
      expect(salida.logs[1]).not.toContain("(default)");
    } finally {
      salida.restore();
    }
  });
});

describe("printWeather", () => {
  test("muestra la ciudad y la temperatura con su unidad", () => {
    const salida = captureConsole();
    try {
      printWeather(madrid, 21.34, "C");
      expect(salida.text()).toContain("Madrid, Madrid, España");
      expect(salida.text()).toContain("21.3°C");
    } finally {
      salida.restore();
    }
  });
});

describe("printForecast", () => {
  const dias: DailyForecast[] = [
    { fecha: "2026-12-17", max: 10, min: 2, codigo: 0, probLluvia: 20 },
    { fecha: "2026-12-18", max: 11, min: 3, codigo: 61, probLluvia: null },
  ];

  test("muestra el encabezado, cada día y la probabilidad de lluvia", () => {
    const salida = captureConsole();
    try {
      printForecast(madrid, dias, "C");
      const texto = salida.text();
      expect(texto).toContain("Pronóstico 7 días — Madrid, Madrid, España");
      expect(texto).toContain("Despejado");
      expect(texto).toContain("Lluvia");
      expect(texto).toContain("20% lluvia");
      expect(texto).toContain("10.0°C / 2.0°C");
    } finally {
      salida.restore();
    }
  });
});
