import type { AppState } from "../types/Config.ts";
import type { City } from "../types/City.ts";
import type { Prompt } from "../presentation/input.ts";
import { askCityName } from "../presentation/input.ts";
import { printError, printSuccess } from "../presentation/output.ts";
import { getCoordinates } from "../api/geocoding.ts";
import { saveCities } from "../storage/citiesStorage.ts";
import { cityKey, cityLabel } from "../utils/format.ts";

export async function buscarYAgregar(
  prompt: Prompt,
  state: AppState,
): Promise<void> {
  const nombre = await askCityName(prompt);
  if (!nombre) {
    printError("  No ingresaste un nombre.");
    return;
  }

  let city: City | null;
  try {
    city = await getCoordinates(nombre);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "error desconocido";
    printError(`  Error al buscar la ciudad: ${msg}`);
    return;
  }

  if (!city) {
    printError(`  No se encontró la ciudad "${nombre}".`);
    return;
  }

  const key = cityKey(city.name);
  const existe = state.ciudades.some((c) => cityKey(c.name) === key);
  if (existe) {
    printError(`  "${cityLabel(city)}" ya está en la lista.`);
    return;
  }

  state.ciudades.push(city);
  if (!state.defaultKey) {
    state.defaultKey = key;
    printSuccess(
      `  Se agregó ${cityLabel(city)} y se estableció como ciudad por defecto.`,
    );
  } else {
    printSuccess(`  Se agregó ${cityLabel(city)}.`);
  }

  await saveCities(state);
}
