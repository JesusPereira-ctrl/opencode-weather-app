import { describe, expect, test } from "bun:test";
import {
  MENU_OPTIONS,
  mostrarMenu,
  resolveMenuOption,
} from "../../src/presentation/menu.ts";
import { captureConsole } from "../helpers/setup.ts";

describe("MENU_OPTIONS", () => {
  test("contiene las opciones esperadas sin duplicados", () => {
    const ids = MENU_OPTIONS.map((option) => option.id);
    expect(ids).toEqual(["1", "2", "3", "4", "5", "6", "8", "9"]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("resolveMenuOption", () => {
  test("resuelve opciones válidas", () => {
    expect(resolveMenuOption("1")?.label).toBe("Clima de ciudad default");
    expect(resolveMenuOption("9")?.label).toBe("Salir");
  });

  test("devuelve undefined para entradas inválidas", () => {
    expect(resolveMenuOption("7")).toBeUndefined();
    expect(resolveMenuOption("0")).toBeUndefined();
    expect(resolveMenuOption("")).toBeUndefined();
    expect(resolveMenuOption(" 1")).toBeUndefined();
  });
});

describe("mostrarMenu", () => {
  test("muestra el encabezado y los valores dinámicos", () => {
    const salida = captureConsole();
    try {
      mostrarMenu(3, "F");
      const texto = salida.text();
      expect(texto).toContain("WEATHER CLI");
      expect(texto).toContain("Clima de todas las ciudades (3)");
      expect(texto).toContain("Ajustes (°F)");
    } finally {
      salida.restore();
    }
  });
});
