import type {
  City,
  GeocodingResponse,
  ForecastResponse,
  DailyForecast,
  Unidad,
} from "./types.ts";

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

function buildForecastUrl(city: City, params: Record<string, string>): URL {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(city.latitude));
  url.searchParams.set("longitude", String(city.longitude));
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return url;
}

export async function getWeather(
  city: City,
  unidad: Unidad,
): Promise<number | null> {
  const url = buildForecastUrl(city, { current: "temperature_2m" });

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Error en pronóstico: ${res.status}`);
  }
  const data = (await res.json()) as ForecastResponse;
  const temp = data.current?.temperature_2m;
  if (typeof temp !== "number") return null;
  return unidad === "F" ? toFahrenheit(temp) : temp;
}

export async function getWeeklyForecast(
  city: City,
  unidad: Unidad,
): Promise<DailyForecast[] | null> {
  const url = buildForecastUrl(city, {
    daily: "temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max",
    forecast_days: "7",
    timezone: "auto",
  });

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Error en pronóstico: ${res.status}`);
  }
  const data = (await res.json()) as ForecastResponse;
  const daily = data.daily;
  if (
    !daily?.time ||
    !daily.temperature_2m_max ||
    !daily.temperature_2m_min ||
    !daily.weathercode ||
    daily.time.length !== 7 ||
    daily.temperature_2m_max.length !== 7 ||
    daily.temperature_2m_min.length !== 7 ||
    daily.weathercode.length !== 7
  ) {
    return null;
  }

  const dias: DailyForecast[] = [];
  for (let i = 0; i < 7; i++) {
    const fecha = daily.time[i];
    const max = daily.temperature_2m_max[i];
    const min = daily.temperature_2m_min[i];
    const codigo = daily.weathercode[i];
    if (fecha === undefined || max === undefined || min === undefined || codigo === undefined) {
      continue;
    }
    const prob = daily.precipitation_probability_max?.[i];
    dias.push({
      fecha,
      max: unidad === "F" ? toFahrenheit(max) : max,
      min: unidad === "F" ? toFahrenheit(min) : min,
      codigo,
      probLluvia: typeof prob === "number" ? prob : null,
    });
  }
  return dias;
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

export function cityLabel(city: City): string {
  const parts = [city.name, city.admin1, city.country].filter(Boolean);
  return parts.join(", ");
}
