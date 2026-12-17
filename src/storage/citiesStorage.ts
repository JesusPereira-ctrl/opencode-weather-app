import { mkdir } from "node:fs/promises";
import { red } from "../utils/colors.ts";
import { cityKey } from "../utils/format.ts";
import { configDir, citiesPath } from "./paths.ts";
import type { City } from "../types/City.ts";
import type { CitiesData } from "../types/Config.ts";

export function defaultCities(): CitiesData {
  return { ciudades: [], defaultKey: null };
}

export function getDefaultCity(data: CitiesData): City | undefined {
  if (!data.defaultKey) return undefined;
  return data.ciudades.find((c) => cityKey(c.name) === data.defaultKey);
}

export async function loadCities(): Promise<CitiesData> {
  const file = Bun.file(citiesPath());
  if (!(await file.exists())) {
    return defaultCities();
  }
  try {
    const data = (await file.json()) as Partial<CitiesData>;
    const ciudades = Array.isArray(data.ciudades) ? data.ciudades : [];
    const defaultKey =
      typeof data.defaultKey === "string" ? data.defaultKey : null;
    return { ciudades, defaultKey };
  } catch {
    console.log(
      red(
        "  Aviso: la configuración estaba dañada. Se usará una configuración nueva.",
      ),
    );
    return defaultCities();
  }
}

export async function saveCities(data: CitiesData): Promise<void> {
  const payload: CitiesData = {
    ciudades: data.ciudades,
    defaultKey: data.defaultKey,
  };
  await mkdir(configDir(), { recursive: true });
  await Bun.write(citiesPath(), JSON.stringify(payload, null, 2));
}
