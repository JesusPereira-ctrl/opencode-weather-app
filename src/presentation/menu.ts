import { cyan } from "../utils/colors.ts";
import type { MenuOption } from "../types/MenuOption.ts";
import type { Unidad } from "../types/Weather.ts";

export const MENU_OPTIONS: readonly MenuOption[] = [
  { id: "1", label: "Clima de ciudad default" },
  { id: "2", label: "Clima de todas las ciudades" },
  { id: "3", label: "Buscar y agregar ciudad" },
  { id: "4", label: "Eliminar ciudad" },
  { id: "5", label: "Establecer ciudad default" },
  { id: "6", label: "Pronóstico 7 días (todas las ciudades)" },
  { id: "8", label: "Ajustes (°C)" },
  { id: "9", label: "Salir" },
];

function renderOption(
  option: MenuOption,
  ciudadCount: number,
  unidad: Unidad,
): string {
  if (option.id === "2") return `  2. Clima de todas las ciudades (${ciudadCount})`;
  if (option.id === "8") return `  8. Ajustes (°${unidad})`;
  return `  ${option.id}. ${option.label}`;
}

export function mostrarMenu(ciudadCount: number, unidad: Unidad): void {
  const lineas = [
    "════════════════════════════════════════",
    "         WEATHER CLI",
    "════════════════════════════════════════",
    ...MENU_OPTIONS.map((option) => renderOption(option, ciudadCount, unidad)),
    "════════════════════════════════════════",
  ];
  console.log(cyan(lineas.join("\n")));
}

export function resolveMenuOption(entrada: string): MenuOption | undefined {
  return MENU_OPTIONS.find((option) => option.id === entrada);
}
