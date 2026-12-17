import { describe, expect, test } from "bun:test";
import { listarCiudades } from "../../src/actions/listCities.ts";
import { makeState, madrid, ottawa } from "../helpers/fixtures.ts";
import { captureConsole } from "../helpers/setup.ts";

describe("listarCiudades", () => {
  test("muestra las ciudades y marca la default", () => {
    const salida = captureConsole();
    try {
      listarCiudades(
        makeState({ ciudades: [madrid, ottawa], defaultKey: "ottawa" }),
      );
      expect(salida.logs[0]).toContain("1. Madrid, Madrid, España");
      expect(salida.logs[1]).toContain("2. Ottawa, Ontario, Canadá (default)");
    } finally {
      salida.restore();
    }
  });

  test("con lista vacía no imprime nada", () => {
    const salida = captureConsole();
    try {
      listarCiudades(makeState());
      expect(salida.logs).toEqual([]);
    } finally {
      salida.restore();
    }
  });
});
