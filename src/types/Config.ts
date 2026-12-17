import type { City } from "./City.ts";
import type { Unidad } from "./Weather.ts";

/** Ciudades guardadas y ciudad por defecto (se persisten en cities.json). */
export interface CitiesData {
  ciudades: City[];
  defaultKey: string | null;
}

/** Preferencias de la app (se persisten en settings.json). */
export interface Settings {
  unidad: Unidad;
}

/** Estado en memoria que se pasa entre las acciones. */
export interface AppState extends CitiesData, Settings {}

/** Formato antiguo de config.json (solo se usa para la migración). */
export interface LegacyConfig {
  ciudades?: City[];
  defaultKey?: string | null;
  unidad?: Unidad;
}
