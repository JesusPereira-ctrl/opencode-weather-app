import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { ajustes } from "../../src/actions/toggleUnit.ts";
import { settingsPath } from "../../src/storage/paths.ts";
import { makeState } from "../helpers/fixtures.ts";
import {
  captureConsole,
  createTempConfigDir,
} from "../helpers/setup.ts";

let config: Awaited<ReturnType<typeof createTempConfigDir>>;

beforeEach(async () => {
  config = await createTempConfigDir();
});

afterEach(async () => {
  await config.cleanup();
});

describe("ajustes", () => {
  test("de Celsius a Fahrenheit y persiste", async () => {
    const state = makeState();
    const salida = captureConsole();
    try {
      await ajustes(state);
      expect(state.unidad).toBe("F");
      expect(salida.text()).toContain("Unidad cambiada a °F");
      expect(await Bun.file(settingsPath()).json()).toEqual({ unidad: "F" });
    } finally {
      salida.restore();
    }
  });

  test("de Fahrenheit a Celsius y persiste", async () => {
    const state = makeState({ unidad: "F" });
    const salida = captureConsole();
    try {
      await ajustes(state);
      expect(state.unidad).toBe("C");
      expect(salida.text()).toContain("Unidad cambiada a °C");
      expect(await Bun.file(settingsPath()).json()).toEqual({ unidad: "C" });
    } finally {
      salida.restore();
    }
  });
});
