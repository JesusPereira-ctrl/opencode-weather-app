import type { City } from "../../src/types/City.ts";
import type { AppState } from "../../src/types/Config.ts";
import type {
  ForecastResponse,
  GeocodingResponse,
} from "../../src/types/Weather.ts";

export const madrid: City = {
  name: "Madrid",
  latitude: 40.4168,
  longitude: -3.7038,
  country: "España",
  admin1: "Madrid",
};

export const ottawa: City = {
  name: "Ottawa",
  latitude: 45.41117,
  longitude: -75.69812,
  country: "Canadá",
  admin1: "Ontario",
};

export function makeState(overrides: Partial<AppState> = {}): AppState {
  return {
    ciudades: [],
    defaultKey: null,
    unidad: "C",
    ...overrides,
  };
}

export function geocodingResponse(
  results: GeocodingResponse["results"] = [],
): GeocodingResponse {
  return { results };
}

export function forecastResponse(
  overrides: ForecastResponse = {},
): ForecastResponse {
  return {
    current: { temperature_2m: 21.3 },
    ...overrides,
  };
}

export function sevenDayDaily(): NonNullable<ForecastResponse["daily"]> {
  return {
    time: [
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
    ],
    temperature_2m_max: [10, 11, 12, 13, 14, 15, 16],
    temperature_2m_min: [2, 3, 4, 5, 6, 7, 8],
    weathercode: [0, 1, 2, 3, 61, 80, 95],
    precipitation_probability_max: [0, 10, 20, null, 70, 50, 90],
  };
}
