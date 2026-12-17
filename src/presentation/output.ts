import { cyan, green, red, yellow } from "../utils/colors.ts";
import {
  cityKey,
  cityLabel,
  descripcionClima,
  formatFecha,
  formatTemp,
} from "../utils/format.ts";
import type { City } from "../types/City.ts";
import type { DailyForecast, Unidad } from "../types/Weather.ts";

export function pausa(): void {
  // visual separation between actions
  console.log("");
}

export function printError(message: string): void {
  console.log(red(message));
}

export function printSuccess(message: string): void {
  console.log(green(message));
}

export function printCityList(
  ciudades: City[],
  defaultKey: string | null,
): void {
  ciudades.forEach((city, i) => {
    const marca = cityKey(city.name) === defaultKey ? " (default)" : "";
    console.log(`  ${i + 1}. ${cityLabel(city)}${marca}`);
  });
}

export function printWeather(city: City, temp: number, unidad: Unidad): void {
  console.log(`  ${cityLabel(city)}: ${yellow(formatTemp(temp, unidad))}`);
}

export function printForecast(
  city: City,
  dias: DailyForecast[],
  unidad: Unidad,
): void {
  console.log(`  Pronóstico 7 días — ${cityLabel(city)}`);
  for (const dia of dias) {
    const fecha = yellow(formatFecha(dia.fecha)).padEnd(15);
    const temp = `${formatTemp(dia.max, unidad)} / ${formatTemp(dia.min, unidad)}`.padEnd(21);
    const clima = descripcionClima(dia.codigo).padEnd(23);
    const lluvia =
      dia.probLluvia !== null ? cyan(`${dia.probLluvia}% lluvia`) : "";
    console.log(`    ${fecha}${temp}${clima}${lluvia}`);
  }
}
