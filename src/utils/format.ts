import type { City } from "../types/City.ts";
import type { Unidad } from "../types/Weather.ts";

export function toFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function formatTemp(value: number, unidad: Unidad): string {
  return `${value.toFixed(1)}°${unidad}`;
}

export function formatFecha(iso: string): string {
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function descripcionClima(codigo: number): string {
  if (codigo === 0) return "Despejado";
  if (codigo === 1) return "Mayormente despejado";
  if (codigo === 2) return "Parcialmente nublado";
  if (codigo === 3) return "Nublado";
  if (codigo === 45) return "Niebla";
  if (codigo === 48) return "Niebla con escarcha";
  if (codigo >= 51 && codigo <= 57) return "Llovizna";
  if (codigo >= 61 && codigo <= 67) return "Lluvia";
  if (codigo >= 71 && codigo <= 77) return "Nieve";
  if (codigo >= 80 && codigo <= 82) return "Chubascos";
  if (codigo === 85 || codigo === 86) return "Chubascos de nieve";
  if (codigo >= 95 && codigo <= 99) return "Tormenta";
  return "Desconocido";
}

export function cityLabel(city: City): string {
  const parts = [city.name, city.admin1, city.country].filter(Boolean);
  return parts.join(", ");
}

export function cityKey(name: string): string {
  return name.trim().toLowerCase();
}
