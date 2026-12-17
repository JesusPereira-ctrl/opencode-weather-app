import type { City, GeocodingResponse, ForecastResponse, Unidad } from "./types.ts";

export async function getCoordinates(ciudad: string): Promise<City | null> {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", ciudad);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "es");
  url.searchParams.set("format", "json");

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Error en geocoding: ${res.status}`);
  }
  const data = (await res.json()) as GeocodingResponse;
  const first = data.results?.[0];
  if (!first) return null;
  return {
    name: first.name,
    latitude: first.latitude,
    longitude: first.longitude,
    country: first.country,
    admin1: first.admin1,
  };
}

export async function getWeather(
  city: City,
  unidad: Unidad,
): Promise<number | null> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(city.latitude));
  url.searchParams.set("longitude", String(city.longitude));
  url.searchParams.set("current", "temperature_2m");

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Error en pronóstico: ${res.status}`);
  }
  const data = (await res.json()) as ForecastResponse;
  const temp = data.current?.temperature_2m;
  if (typeof temp !== "number") return null;
  return unidad === "F" ? toFahrenheit(temp) : temp;
}

export function toFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function formatTemp(value: number, unidad: Unidad): string {
  return `${value.toFixed(1)}°${unidad}`;
}

export function cityLabel(city: City): string {
  const parts = [city.name, city.admin1, city.country].filter(Boolean);
  return parts.join(", ");
}
