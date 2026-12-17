import { homedir } from "node:os";
import { join } from "node:path";
import { mkdir } from "node:fs/promises";
import { red } from "./colors.ts";
import type { Config } from "./types.ts";

function configDir(): string {
  if (process.platform === "win32") {
    const base = process.env["APPDATA"] ?? join(homedir(), "AppData", "Roaming");
    return join(base, "weather-cli");
  }
  if (process.platform === "darwin") {
    return join(homedir(), "Library", "Application Support", "weather-cli");
  }
  const base = process.env["XDG_CONFIG_HOME"] ?? join(homedir(), ".config");
  return join(base, "weather-cli");
}

function configPath(): string {
  return join(configDir(), "config.json");
}

export function defaultConfig(): Config {
  return { ciudades: [], defaultKey: null, unidad: "C" };
}

export function cityKey(name: string): string {
  return name.trim().toLowerCase();
}

export async function loadConfig(): Promise<Config> {
  const path = configPath();
  const file = Bun.file(path);
  if (!(await file.exists())) {
    return defaultConfig();
  }
  try {
    const data = (await file.json()) as Partial<Config>;
    const ciudades = Array.isArray(data.ciudades) ? data.ciudades : [];
    const unidad = data.unidad === "F" ? "F" : "C";
    const defaultKey =
      typeof data.defaultKey === "string" ? data.defaultKey : null;
    return { ciudades, defaultKey, unidad };
  } catch {
    console.log(
      red(
        "  Aviso: la configuración estaba dañada. Se usará una configuración nueva.",
      ),
    );
    return defaultConfig();
  }
}

export async function saveConfig(config: Config): Promise<void> {
  const dir = configDir();
  await mkdir(dir, { recursive: true });
  await Bun.write(configPath(), JSON.stringify(config, null, 2));
}
