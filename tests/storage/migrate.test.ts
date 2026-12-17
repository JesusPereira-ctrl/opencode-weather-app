import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { migrateLegacyConfig } from "../../src/storage/migrate.ts";
import {
  citiesPath,
  legacyConfigPath,
  settingsPath,
} from "../../src/storage/paths.ts";
import { madrid } from "../helpers/fixtures.ts";
import { captureConsole, createTempConfigDir } from "../helpers/setup.ts";

let config: Awaited<ReturnType<typeof createTempConfigDir>>;

beforeEach(async () => {
  config = await createTempConfigDir();
});

afterEach(async () => {
  await config.cleanup();
});

async function writeLegacy(data: unknown): Promise<void> {
  const path = legacyConfigPath();
  await mkdir(dirname(path), { recursive: true });
  await Bun.write(path, JSON.stringify(data));
}

describe("migrateLegacyConfig", () => {
  test("sin archivo legacy no hace nada", async () => {
    await migrateLegacyConfig();
    expect(await Bun.file(citiesPath()).exists()).toBe(false);
    expect(await Bun.file(settingsPath()).exists()).toBe(false);
  });

  test("si ya existen ambos archivos nuevos no hace nada", async () => {
    await writeLegacy({ ciudades: [madrid], unidad: "F" });
    await Bun.write(citiesPath(), "{}");
    await Bun.write(settingsPath(), "{}");

    await migrateLegacyConfig();

    expect(await Bun.file(legacyConfigPath()).exists()).toBe(true);
    expect(await Bun.file(citiesPath()).text()).toBe("{}");
  });

  test("migra ciudades, default y unidad y borra el archivo viejo", async () => {
    await writeLegacy({
      ciudades: [madrid],
      defaultKey: "madrid",
      unidad: "F",
    });

    await migrateLegacyConfig();

    expect(await Bun.file(citiesPath()).json()).toEqual({
      ciudades: [madrid],
      defaultKey: "madrid",
    });
    expect(await Bun.file(settingsPath()).json()).toEqual({ unidad: "F" });
    expect(await Bun.file(legacyConfigPath()).exists()).toBe(false);
  });

  test("normaliza un legacy incompleto", async () => {
    await writeLegacy({ ciudades: "mal", defaultKey: 7, unidad: "K" });

    await migrateLegacyConfig();

    expect(await Bun.file(citiesPath()).json()).toEqual({
      ciudades: [],
      defaultKey: null,
    });
    expect(await Bun.file(settingsPath()).json()).toEqual({ unidad: "C" });
  });

  test("ante JSON corrupto avisa, no crea archivos y conserva el legacy", async () => {
    const path = legacyConfigPath();
    await mkdir(dirname(path), { recursive: true });
    await Bun.write(path, "{ roto");

    const salida = captureConsole();
    try {
      await migrateLegacyConfig();
      expect(salida.text()).toContain("no se pudo migrar");
      expect(await Bun.file(citiesPath()).exists()).toBe(false);
      expect(await Bun.file(legacyConfigPath()).exists()).toBe(true);
    } finally {
      salida.restore();
    }
  });
});
