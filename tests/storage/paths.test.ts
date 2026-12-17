import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { homedir } from "node:os";
import { join } from "node:path";
import {
  citiesPath,
  configDir,
  legacyConfigPath,
  settingsPath,
} from "../../src/storage/paths.ts";
import { createTempConfigDir } from "../helpers/setup.ts";

let config: Awaited<ReturnType<typeof createTempConfigDir>>;

beforeEach(async () => {
  config = await createTempConfigDir();
});

afterEach(async () => {
  await config.cleanup();
});

/** Sustituye process.platform temporalmente (es un getter de solo lectura). */
function withPlatform(platform: NodeJS.Platform, fn: () => void): void {
  const original = Object.getOwnPropertyDescriptor(process, "platform");
  Object.defineProperty(process, "platform", {
    value: platform,
    configurable: true,
  });
  try {
    fn();
  } finally {
    if (original) Object.defineProperty(process, "platform", original);
  }
}

describe("configDir", () => {
  test("usa el directorio de configuración aislado", () => {
    const dir = configDir();
    expect(dir.startsWith(config.dir)).toBe(true);
    expect(dir.endsWith("weather-cli")).toBe(true);
  });
});

describe("rutas de archivos", () => {
  test("cities, settings y legacy viven dentro de configDir", () => {
    expect(citiesPath()).toBe(join(configDir(), "cities.json"));
    expect(settingsPath()).toBe(join(configDir(), "settings.json"));
    expect(legacyConfigPath()).toBe(join(configDir(), "config.json"));
  });
});

describe("configDir por plataforma", () => {
  test("darwin usa ~/Library/Application Support", () => {
    withPlatform("darwin", () => {
      expect(configDir()).toBe(
        join(homedir(), "Library", "Application Support", "weather-cli"),
      );
    });
  });

  test("linux usa XDG_CONFIG_HOME si está definido", () => {
    withPlatform("linux", () => {
      expect(configDir()).toBe(join(config.dir, "weather-cli"));
    });
  });

  test("linux cae a ~/.config sin XDG_CONFIG_HOME", () => {
    delete process.env["XDG_CONFIG_HOME"];
    withPlatform("linux", () => {
      expect(configDir()).toBe(join(homedir(), ".config", "weather-cli"));
    });
  });

  test("win32 usa APPDATA", () => {
    withPlatform("win32", () => {
      expect(configDir()).toBe(join(config.dir, "weather-cli"));
    });
  });

  test("win32 cae a ~/AppData/Roaming sin APPDATA", () => {
    delete process.env["APPDATA"];
    withPlatform("win32", () => {
      expect(configDir()).toBe(
        join(homedir(), "AppData", "Roaming", "weather-cli"),
      );
    });
  });
});
