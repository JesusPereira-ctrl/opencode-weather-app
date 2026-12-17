import type { AppState } from "../types/Config.ts";
import type { Prompt } from "../presentation/input.ts";
import { askCityNumber } from "../presentation/input.ts";
import { printCityList, printError, printSuccess } from "../presentation/output.ts";
import { saveCities } from "../storage/citiesStorage.ts";
import { cityKey, cityLabel } from "../utils/format.ts";

export async function eliminarCiudad(
  prompt: Prompt,
  state: AppState,
): Promise<void> {
  if (state.ciudades.length === 0) {
    printError("  No hay ciudades para eliminar.");
    return;
  }

  printCityList(state.ciudades, state.defaultKey);
  const indice =
    (await askCityNumber(prompt, "  Número de la ciudad a eliminar: ")) - 1;
  const city = state.ciudades[indice];
  if (!city) {
    printError("  Selección no válida.");
    return;
  }

  const eraDefault = cityKey(city.name) === state.defaultKey;
  state.ciudades.splice(indice, 1);

  if (eraDefault) {
    const siguiente = state.ciudades[0];
    state.defaultKey = siguiente ? cityKey(siguiente.name) : null;
    if (siguiente) {
      printSuccess(
        `  Se eliminó ${cityLabel(city)}. Nueva ciudad por defecto: ${cityLabel(siguiente)}.`,
      );
    } else {
      printSuccess(
        `  Se eliminó ${cityLabel(city)}. Ya no hay ciudad por defecto.`,
      );
    }
  } else {
    printSuccess(`  Se eliminó ${cityLabel(city)}.`);
  }

  await saveCities(state);
}
