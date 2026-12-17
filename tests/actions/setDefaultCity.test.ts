import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { establecerDefault } from "../../src/actions/setDefaultCity.ts";
import { citiesPath } from "../../src/storage/paths.ts";
import { makeState, madrid, ottawa } from "../helpers/fixtures.ts";
import {
  captureConsole,
  createTempConfigDir,
  fakePrompt,
} from "../helpers/setup.ts";

let config: Awaited<ReturnType<typeof createTempConfigDir>>;

beforeEach(async () => {
  config = await createTempConfigDir();
});

afterEach(async () => {
  await config.cleanup();
});

describe("establecerDefault", () => {
  test("sin ciudades muestra error", async () => {
    const state = makeState();
    const salida = captureConsole();
    try {
      await establecerDefault(fakePrompt(["1"]), state);
      expect(salida.text()).toContain("No hay ciudades guardadas");
      expect(await Bun.file(citiesPath()).exists()).toBe(false);
    } finally {
      salida.restore();
    }
  });

  test("una selección inválida no cambia el default", async () => {
    const state = makeState({ ciudades: [madrid, ottawa], defaultKey: "madrid" });
    const salida = captureConsole();
    try {
      await establecerDefault(fakePrompt(["7"]), state);
      expect(salida.text()).toContain("Selección no válida");
      expect(state.defaultKey).toBe("madrid");
      expect(await Bun.file(citiesPath()).exists()).toBe(false);
    } finally {
      salida.restore();
    }
  });

  test("cambia el default y lo persiste", async () => {
    const state = makeState({ ciudades: [madrid, ottawa], defaultKey: "madrid" });
    const salida = captureConsole();
    try {
      await establecerDefault(fakePrompt(["2"]), state);
      expect(state.defaultKey).toBe("ottawa");
      expect(salida.text()).toContain("Ciudad por defecto: Ottawa, Ontario, Canadá");
      expect(await Bun.file(citiesPath()).json()).toEqual({
        ciudades: [madrid, ottawa],
        defaultKey: "ottawa",
      });
    } finally {
      salida.restore();
    }
  });
});
