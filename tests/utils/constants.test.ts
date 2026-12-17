import { expect, test } from "bun:test";
import {
  CITIES_FILE,
  CONFIG_DIR_NAME,
  FORECAST_DAYS,
  FORECAST_URL,
  GEOCODING_COUNT,
  GEOCODING_URL,
  LANGUAGE_ES,
  LEGACY_CONFIG_FILE,
  SETTINGS_FILE,
} from "../../src/utils/constants.ts";

test("urls y parámetros de OpenMeteo", () => {
  expect(GEOCODING_URL).toBe(
    "https://geocoding-api.open-meteo.com/v1/search",
  );
  expect(FORECAST_URL).toBe("https://api.open-meteo.com/v1/forecast");
  expect(GEOCODING_COUNT).toBe(1);
  expect(LANGUAGE_ES).toBe("es");
  expect(FORECAST_DAYS).toBe(7);
});

test("nombres de los archivos de configuración", () => {
  expect(CONFIG_DIR_NAME).toBe("weather-cli");
  expect(CITIES_FILE).toBe("cities.json");
  expect(SETTINGS_FILE).toBe("settings.json");
  expect(LEGACY_CONFIG_FILE).toBe("config.json");
});
