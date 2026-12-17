import { afterEach, describe, expect, test } from "bun:test";
import { getCoordinates } from "../../src/api/geocoding.ts";
import { geocodingResponse } from "../helpers/fixtures.ts";
import { jsonResponse, stubFetch } from "../helpers/setup.ts";

let fetchStub: ReturnType<typeof stubFetch> | undefined;

afterEach(() => {
  fetchStub?.restore();
  fetchStub = undefined;
});

describe("getCoordinates", () => {
  test("devuelve la primera ciudad y construye la query correcta", async () => {
    fetchStub = stubFetch([
      jsonResponse(
        geocodingResponse([
          {
            name: "Ottawa",
            latitude: 45.41117,
            longitude: -75.69812,
            country: "Canadá",
            admin1: "Ontario",
          },
          {
            name: "Otra",
            latitude: 1,
            longitude: 2,
          },
        ]),
      ),
    ]);

    const city = await getCoordinates("Ottawa");

    expect(city).toEqual({
      name: "Ottawa",
      latitude: 45.41117,
      longitude: -75.69812,
      country: "Canadá",
      admin1: "Ontario",
    });

    const url = new URL(fetchStub.calls[0]!);
    expect(url.origin + url.pathname).toBe(
      "https://geocoding-api.open-meteo.com/v1/search",
    );
    expect(url.searchParams.get("name")).toBe("Ottawa");
    expect(url.searchParams.get("count")).toBe("1");
    expect(url.searchParams.get("language")).toBe("es");
    expect(url.searchParams.get("format")).toBe("json");
  });

  test("sin resultados devuelve null", async () => {
    fetchStub = stubFetch([jsonResponse(geocodingResponse([]))]);
    expect(await getCoordinates("CiudadInexistente")).toBeNull();
  });

  test("sin campo results devuelve null", async () => {
    fetchStub = stubFetch([jsonResponse({})]);
    expect(await getCoordinates("CiudadInexistente")).toBeNull();
  });

  test("si la respuesta no es ok lanza un error", async () => {
    fetchStub = stubFetch([jsonResponse({}, 500)]);
    await expect(getCoordinates("Ottawa")).rejects.toThrow(
      "Error en geocoding: 500",
    );
  });
});
