import type { AppState } from "../types/Config.ts";
import type { City } from "../types/City.ts";
import { getWeeklyForecast as fetchWeekly } from "../api/weather.ts";
import { cityLabel } from "../utils/format.ts";
import { pausa, printError, printForecast } from "../presentation/output.ts";

export async function mostrarPronostico(
  city: City,
  state: AppState,
): Promise<void> {
  try {
    const dias = await fetchWeekly(city, state.unidad);
    if (dias === null) {
      printError(`  No se pudo obtener el pronóstico de ${cityLabel(city)}.`);
      return;
    }
    printForecast(city, dias, state.unidad);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "error desconocido";
    printError(`  Error al consultar ${cityLabel(city)}: ${msg}`);
  }
}

export async function pronostico7Dias(state: AppState): Promise<void> {
  if (state.ciudades.length === 0) {
    printError("  No hay ciudades guardadas. Usa la opción 3 para agregar una.");
    return;
  }
  for (const city of state.ciudades) {
    await mostrarPronostico(city, state);
    pausa();
  }
}
