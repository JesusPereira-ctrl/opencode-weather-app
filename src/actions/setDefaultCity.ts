import type { AppState } from "../types/Config.ts";
import type { Prompt } from "../presentation/input.ts";
import { askCityNumber } from "../presentation/input.ts";
import { printCityList, printError, printSuccess } from "../presentation/output.ts";
import { saveCities } from "../storage/citiesStorage.ts";
import { cityKey, cityLabel } from "../utils/format.ts";

export async function establecerDefault(
  prompt: Prompt,
  state: AppState,
): Promise<void> {
  if (state.ciudades.length === 0) {
    printError(
      "  No hay ciudades guardadas. Usa la opción 3 para agregar una.",
    );
    return;
  }

  printCityList(state.ciudades, state.defaultKey);
  const indice =
    (await askCityNumber(prompt, "  Número de la ciudad por defecto: ")) - 1;
  const city = state.ciudades[indice];
  if (!city) {
    printError("  Selección no válida.");
    return;
  }

  state.defaultKey = cityKey(city.name);
  await saveCities(state);
  printSuccess(`  Ciudad por defecto: ${cityLabel(city)}.`);
}
