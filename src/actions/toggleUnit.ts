import type { AppState } from "../types/Config.ts";
import { saveSettings } from "../storage/settingsStorage.ts";
import { printSuccess } from "../presentation/output.ts";

export async function ajustes(state: AppState): Promise<void> {
  state.unidad = state.unidad === "C" ? "F" : "C";
  await saveSettings(state);
  printSuccess(`  Unidad cambiada a °${state.unidad}.`);
}
