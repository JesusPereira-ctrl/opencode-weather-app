import type { City } from "../types/City.ts";
import type { DailyForecast, ForecastResponse, Unidad } from "../types/Weather.ts";
import { FORECAST_DAYS, FORECAST_URL } from "../utils/constants.ts";
import { toFahrenheit } from "../utils/format.ts";

function buildForecastUrl(city: City, params: Record<string, string>): URL {
  const url = new URL(FORECAST_URL);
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
    daily:
      "temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max",
    forecast_days: String(FORECAST_DAYS),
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
    daily.time.length !== FORECAST_DAYS ||
    daily.temperature_2m_max.length !== FORECAST_DAYS ||
    daily.temperature_2m_min.length !== FORECAST_DAYS ||
    daily.weathercode.length !== FORECAST_DAYS
  ) {
    return null;
  }

  const dias: DailyForecast[] = [];
  for (let i = 0; i < FORECAST_DAYS; i++) {
    const fecha = daily.time[i];
    const max = daily.temperature_2m_max[i];
    const min = daily.temperature_2m_min[i];
    const codigo = daily.weathercode[i];
    if (
      fecha === undefined ||
      max === undefined ||
      min === undefined ||
      codigo === undefined
    ) {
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
