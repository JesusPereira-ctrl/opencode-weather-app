import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import {
  defaultCities,
  getDefaultCity,
  loadCities,
  saveCities,
} from "../../src/storage/citiesStorage.ts";
import { citiesPath } from "../../src/storage/paths.ts";
import type { CitiesData } from "../../src/types/Config.ts";
import { madrid, ottawa } from "../helpers/fixtures.ts";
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

async function writeCities(data: unknown): Promise<void> {
  const path = citiesPath();
  await mkdir(dirname(path), { recursive: true });
  await Bun.write(path, JSON.stringify(data));
}

describe("defaultCities", () => {
  test("devuelve una lista vacía sin default", () => {
    expect(defaultCities()).toEqual({ ciudades: [], defaultKey: null });
  });
});

describe("getDefaultCity", () => {
  test("sin defaultKey devuelve undefined", () => {
    expect(getDefaultCity({ ciudades: [madrid], defaultKey: null })).toBeUndefined();
  });

  test("encuentra la ciudad por su clave normalizada", () => {
    const data: CitiesData = {
      ciudades: [madrid, ottawa],
      defaultKey: "ottawa",
    };
    expect(getDefaultCity(data)).toEqual(ottawa);
  });

  test("la clave guardada no se normaliza al comparar", () => {
    expect(
      getDefaultCity({ ciudades: [madrid], defaultKey: "MADRID" }),
    ).toBeUndefined();
  });

  test("devuelve undefined si la clave no existe", () => {
    expect(
      getDefaultCity({ ciudades: [madrid], defaultKey: "巴黎" }),
    ).toBeUndefined();
  });
});

describe("loadCities", () => {
  test("sin archivo devuelve los valores por defecto", async () => {
    expect(await loadCities()).toEqual(defaultCities());
  });

  test("lee un archivo válido", async () => {
    await writeCities({ ciudades: [madrid], defaultKey: "madrid" });
    expect(await loadCities()).toEqual({
      ciudades: [madrid],
      defaultKey: "madrid",
    });
  });

  test("normaliza campos ausentes o inválidos", async () => {
    await writeCities({ ciudades: "no es array", defaultKey: 42 });
    expect(await loadCities()).toEqual({ ciudades: [], defaultKey: null });
  });

  test("ante JSON corrupto avisa y usa los defaults", async () => {
    const path = citiesPath();
    await mkdir(dirname(path), { recursive: true });
    await Bun.write(path, "{ esto no es json");
    const salida = captureConsole();
    try {
      expect(await loadCities()).toEqual(defaultCities());
      expect(salida.text()).toContain("configuración estaba dañada");
    } finally {
      salida.restore();
    }
  });
});

describe("saveCities", () => {
  test("persiste y permite recuperar los datos", async () => {
    const data: CitiesData = { ciudades: [madrid, ottawa], defaultKey: "madrid" };
    await saveCities(data);
    expect(await loadCities()).toEqual(data);
  });
});
