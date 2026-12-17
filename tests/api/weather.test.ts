import { afterEach, describe, expect, test } from "bun:test";
import {
  getWeather,
  getWeeklyForecast,
} from "../../src/api/weather.ts";
import { toFahrenheit } from "../../src/utils/format.ts";
import {
  forecastResponse,
  madrid,
  sevenDayDaily,
} from "../helpers/fixtures.ts";
import { jsonResponse, stubFetch } from "../helpers/setup.ts";

let fetchStub: ReturnType<typeof stubFetch> | undefined;

afterEach(() => {
  fetchStub?.restore();
  fetchStub = undefined;
});

describe("getWeather", () => {
  test("en Celsius devuelve la temperatura tal cual", async () => {
    fetchStub = stubFetch([jsonResponse(forecastResponse())]);
    expect(await getWeather(madrid, "C")).toBe(21.3);
  });

  test("en Fahrenheit convierte la temperatura", async () => {
    fetchStub = stubFetch([jsonResponse(forecastResponse())]);
    expect(await getWeather(madrid, "F")).toBeCloseTo(toFahrenheit(21.3), 5);
  });

  test("construye la url con latitud, longitud y current", async () => {
    fetchStub = stubFetch([jsonResponse(forecastResponse())]);
    await getWeather(madrid, "C");

    const url = new URL(fetchStub.calls[0]!);
    expect(url.origin + url.pathname).toBe(
      "https://api.open-meteo.com/v1/forecast",
    );
    expect(url.searchParams.get("latitude")).toBe(String(madrid.latitude));
    expect(url.searchParams.get("longitude")).toBe(String(madrid.longitude));
    expect(url.searchParams.get("current")).toBe("temperature_2m");
  });

  test("sin temperatura devuelve null", async () => {
    fetchStub = stubFetch([jsonResponse({ current: {} })]);
    expect(await getWeather(madrid, "C")).toBeNull();
  });

  test("si la respuesta no es ok lanza un error", async () => {
    fetchStub = stubFetch([jsonResponse({}, 503)]);
    await expect(getWeather(madrid, "C")).rejects.toThrow(
      "Error en pronóstico: 503",
    );
  });
});

describe("getWeeklyForecast", () => {
  test("devuelve los 7 días con su probabilidad de lluvia", async () => {
    fetchStub = stubFetch([jsonResponse(forecastResponse({ daily: sevenDayDaily() }))]);

    const dias = await getWeeklyForecast(madrid, "C");

    expect(dias).toHaveLength(7);
    expect(dias?.[0]).toEqual({
      fecha: "2026-12-17",
      max: 10,
      min: 2,
      codigo: 0,
      probLluvia: 0,
    });
    expect(dias?.[3]?.probLluvia).toBeNull();
    expect(dias?.[6]?.codigo).toBe(95);
  });

  test("en Fahrenheit convierte máximas y mínimas", async () => {
    fetchStub = stubFetch([jsonResponse(forecastResponse({ daily: sevenDayDaily() }))]);

    const dias = await getWeeklyForecast(madrid, "F");

    expect(dias?.[0]?.max).toBeCloseTo(toFahrenheit(10), 5);
    expect(dias?.[0]?.min).toBeCloseTo(toFahrenheit(2), 5);
  });

  test("construye la url con daily, forecast_days y timezone", async () => {
    fetchStub = stubFetch([jsonResponse(forecastResponse({ daily: sevenDayDaily() }))]);
    await getWeeklyForecast(madrid, "C");

    const url = new URL(fetchStub.calls[0]!);
    expect(url.searchParams.get("daily")).toBe(
      "temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max",
    );
    expect(url.searchParams.get("forecast_days")).toBe("7");
    expect(url.searchParams.get("timezone")).toBe("auto");
  });

  test("con datos incompletos devuelve null", async () => {
    fetchStub = stubFetch([jsonResponse({ daily: { time: ["2026-12-17"] } })]);
    expect(await getWeeklyForecast(madrid, "C")).toBeNull();
  });

  test("con menos de 7 días devuelve null", async () => {
    const daily = sevenDayDaily();
    fetchStub = stubFetch([
      jsonResponse(forecastResponse({ daily: { ...daily, time: daily.time?.slice(0, 6) } })),
    ]);
    expect(await getWeeklyForecast(madrid, "C")).toBeNull();
  });

  test("si la respuesta no es ok lanza un error", async () => {
    fetchStub = stubFetch([jsonResponse({}, 500)]);
    await expect(getWeeklyForecast(madrid, "C")).rejects.toThrow(
      "Error en pronóstico: 500",
    );
  });
});
