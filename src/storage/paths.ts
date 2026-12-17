import { homedir } from "node:os";
import { join } from "node:path";
import {
  CITIES_FILE,
  CONFIG_DIR_NAME,
  LEGACY_CONFIG_FILE,
  SETTINGS_FILE,
} from "../utils/constants.ts";

export function configDir(): string {
  if (process.platform === "win32") {
    const base =
      process.env["APPDATA"] ?? join(homedir(), "AppData", "Roaming");
    return join(base, CONFIG_DIR_NAME);
  }
  if (process.platform === "darwin") {
    return join(homedir(), "Library", "Application Support", CONFIG_DIR_NAME);
  }
  const base = process.env["XDG_CONFIG_HOME"] ?? join(homedir(), ".config");
  return join(base, CONFIG_DIR_NAME);
}

export function citiesPath(): string {
  return join(configDir(), CITIES_FILE);
}

export function settingsPath(): string {
  return join(configDir(), SETTINGS_FILE);
}

export function legacyConfigPath(): string {
  return join(configDir(), LEGACY_CONFIG_FILE);
}
