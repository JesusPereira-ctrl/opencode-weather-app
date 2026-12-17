import type { AppState } from "../types/Config.ts";
import type { City } from "../types/City.ts";
import { getWeather as fetchWeather } from "../api/weather.ts";
import { getDefaultCity } from "../storage/citiesStorage.ts";
import { cityLabel } from "../utils/format.ts";
import { printError, printWeather } from "../presentation/output.ts";

export async function mostrarClima(
  city: City,
  state: AppState,
): Promise<void> {
  try {
    const temp = await fetchWeather(city, state.unidad);
    if (temp === null) {
      printError(`  No se pudo obtener el clima de ${cityLabel(city)}.`);
      return;
    }
    printWeather(city, temp, state.unidad);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "error desconocido";
    printError(`  Error al consultar ${cityLabel(city)}: ${msg}`);
  }
}

export async function climaDefault(state: AppState): Promise<void> {
  const city = getDefaultCity(state);
  if (!city) {
    printError(
      "  No hay una ciudad por defecto. Usa la opción 3 para agregar una.",
    );
    return;
  }
  await mostrarClima(city, state);
}

export async function climaTodas(state: AppState): Promise<void> {
  if (state.ciudades.length === 0) {
    printError(
      "  No hay ciudades guardadas. Usa la opción 3 para agregar una.",
    );
    return;
  }
  for (const city of state.ciudades) {
    await mostrarClima(city, state);
  }
}
