import { mkdir } from "node:fs/promises";
import { red } from "../utils/colors.ts";
import { configDir, settingsPath } from "./paths.ts";
import type { Settings } from "../types/Config.ts";

export function defaultSettings(): Settings {
  return { unidad: "C" };
}

export async function loadSettings(): Promise<Settings> {
  const file = Bun.file(settingsPath());
  if (!(await file.exists())) {
    return defaultSettings();
  }
  try {
    const data = (await file.json()) as Partial<Settings>;
    return { unidad: data.unidad === "F" ? "F" : "C" };
  } catch {
    console.log(
      red(
        "  Aviso: la configuración estaba dañada. Se usará una configuración nueva.",
      ),
    );
    return defaultSettings();
  }
}

export async function saveSettings(data: Settings): Promise<void> {
  const payload: Settings = { unidad: data.unidad };
  await mkdir(configDir(), { recursive: true });
  await Bun.write(settingsPath(), JSON.stringify(payload, null, 2));
}
