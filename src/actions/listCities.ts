import type { AppState } from "../types/Config.ts";
import { printCityList } from "../presentation/output.ts";

export function listarCiudades(state: AppState): void {
  printCityList(state.ciudades, state.defaultKey);
}
