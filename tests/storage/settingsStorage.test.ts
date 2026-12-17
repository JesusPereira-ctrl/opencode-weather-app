import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import {
  defaultSettings,
  loadSettings,
  saveSettings,
} from "../../src/storage/settingsStorage.ts";
import { settingsPath } from "../../src/storage/paths.ts";
import { captureConsole, createTempConfigDir } from "../helpers/setup.ts";

let config: Awaited<ReturnType<typeof createTempConfigDir>>;

beforeEach(async () => {
  config = await createTempConfigDir();
});

afterEach(async () => {
  await config.cleanup();
});

async function writeSettings(data: unknown): Promise<void> {
  const path = settingsPath();
  await mkdir(dirname(path), { recursive: true });
  await Bun.write(path, JSON.stringify(data));
}

describe("defaultSettings", () => {
  test("la unidad por defecto es Celsius", () => {
    expect(defaultSettings()).toEqual({ unidad: "C" });
  });
});

describe("loadSettings", () => {
  test("sin archivo devuelve los valores por defecto", async () => {
    expect(await loadSettings()).toEqual(defaultSettings());
  });

  test("lee Fahrenheit", async () => {
    await writeSettings({ unidad: "F" });
    expect(await loadSettings()).toEqual({ unidad: "F" });
  });

  test("cualquier otro valor se normaliza a Celsius", async () => {
    await writeSettings({ unidad: "K" });
    expect(await loadSettings()).toEqual({ unidad: "C" });
  });

  test("ante JSON corrupto avisa y usa los defaults", async () => {
    const path = settingsPath();
    await mkdir(dirname(path), { recursive: true });
    await Bun.write(path, "{ roto");
    const salida = captureConsole();
    try {
      expect(await loadSettings()).toEqual(defaultSettings());
      expect(salida.text()).toContain("configuración estaba dañada");
    } finally {
      salida.restore();
    }
  });
});

describe("saveSettings", () => {
  test("persiste y permite recuperar la unidad", async () => {
    await saveSettings({ unidad: "F" });
    expect(await loadSettings()).toEqual({ unidad: "F" });
  });
});
