import type { City } from "../types/City.ts";
import type { GeocodingResponse } from "../types/Weather.ts";
import { GEOCODING_COUNT, GEOCODING_URL, LANGUAGE_ES } from "../utils/constants.ts";

export async function getCoordinates(ciudad: string): Promise<City | null> {
  const url = new URL(GEOCODING_URL);
  url.searchParams.set("name", ciudad);
  url.searchParams.set("count", String(GEOCODING_COUNT));
  url.searchParams.set("language", LANGUAGE_ES);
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
