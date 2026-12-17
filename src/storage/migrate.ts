import { unlink } from "node:fs/promises";
import { red } from "../utils/colors.ts";
import { citiesPath, legacyConfigPath, settingsPath } from "./paths.ts";
import type { CitiesData, LegacyConfig, Settings } from "../types/Config.ts";

/**
 * Migra el config.json antiguo (ciudades, default y unidad en un solo archivo)
 * a los archivos separados cities.json y settings.json. Se ejecuta una sola vez
 * al arrancar la app y, si la migración tiene éxito, elimina el archivo viejo.
 */
export async function migrateLegacyConfig(): Promise<void> {
  const citiesFile = Bun.file(citiesPath());
  const settingsFile = Bun.file(settingsPath());
  if ((await citiesFile.exists()) && (await settingsFile.exists())) {
    return;
  }

  const legacyFile = Bun.file(legacyConfigPath());
  if (!(await legacyFile.exists())) {
    return;
  }

  try {
    const legacy = (await legacyFile.json()) as LegacyConfig;
    const cities: CitiesData = {
      ciudades: Array.isArray(legacy.ciudades) ? legacy.ciudades : [],
      defaultKey:
        typeof legacy.defaultKey === "string" ? legacy.defaultKey : null,
    };
    const settings: Settings = { unidad: legacy.unidad === "F" ? "F" : "C" };

    await Bun.write(citiesPath(), JSON.stringify(cities, null, 2));
    await Bun.write(settingsPath(), JSON.stringify(settings, null, 2));
    await unlink(legacyConfigPath());
  } catch {
    console.log(
      red("  Aviso: no se pudo migrar la configuración anterior."),
    );
  }
}
