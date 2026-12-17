import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { eliminarCiudad } from "../../src/actions/removeCity.ts";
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

describe("eliminarCiudad", () => {
  test("sin ciudades muestra error", async () => {
    const state = makeState();
    const salida = captureConsole();
    try {
      await eliminarCiudad(fakePrompt(["1"]), state);
      expect(salida.text()).toContain("No hay ciudades para eliminar");
      expect(await Bun.file(citiesPath()).exists()).toBe(false);
    } finally {
      salida.restore();
    }
  });

  test("una selección inválida no modifica el estado", async () => {
    const state = makeState({ ciudades: [madrid], defaultKey: "madrid" });
    const salida = captureConsole();
    try {
      await eliminarCiudad(fakePrompt(["9"]), state);
      expect(salida.text()).toContain("Selección no válida");
      expect(state.ciudades).toEqual([madrid]);
      expect(await Bun.file(citiesPath()).exists()).toBe(false);
    } finally {
      salida.restore();
    }
  });

  test("elimina una ciudad que no es default y persiste", async () => {
    const state = makeState({
      ciudades: [madrid, ottawa],
      defaultKey: "madrid",
    });
    const salida = captureConsole();
    try {
      await eliminarCiudad(fakePrompt(["2"]), state);
      expect(state.ciudades).toEqual([madrid]);
      expect(state.defaultKey).toBe("madrid");
      expect(salida.text()).toContain("Se eliminó Ottawa, Ontario, Canadá");
      expect(await Bun.file(citiesPath()).json()).toEqual({
        ciudades: [madrid],
        defaultKey: "madrid",
      });
    } finally {
      salida.restore();
    }
  });

  test("al eliminar el default se asigna la primera ciudad restante", async () => {
    const state = makeState({
      ciudades: [madrid, ottawa],
      defaultKey: "madrid",
    });
    const salida = captureConsole();
    try {
      await eliminarCiudad(fakePrompt(["1"]), state);
      expect(state.ciudades).toEqual([ottawa]);
      expect(state.defaultKey).toBe("ottawa");
      expect(salida.text()).toContain("Nueva ciudad por defecto");
    } finally {
      salida.restore();
    }
  });

  test("al eliminar la última ciudad no queda default", async () => {
    const state = makeState({ ciudades: [madrid], defaultKey: "madrid" });
    const salida = captureConsole();
    try {
      await eliminarCiudad(fakePrompt(["1"]), state);
      expect(state.ciudades).toEqual([]);
      expect(state.defaultKey).toBeNull();
      expect(salida.text()).toContain("Ya no hay ciudad por defecto");
      expect(await Bun.file(citiesPath()).json()).toEqual({
        ciudades: [],
        defaultKey: null,
      });
    } finally {
      salida.restore();
    }
  });
});
