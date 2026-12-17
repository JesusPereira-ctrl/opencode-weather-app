import { afterEach, describe, expect, test } from "bun:test";
import { pronostico7Dias } from "../../src/actions/getWeeklyForecast.ts";
import {
  forecastResponse,
  makeState,
  madrid,
  ottawa,
  sevenDayDaily,
} from "../helpers/fixtures.ts";
import {
  captureConsole,
  jsonResponse,
  stubFetch,
} from "../helpers/setup.ts";

let fetchStub: ReturnType<typeof stubFetch> | undefined;

afterEach(() => {
  fetchStub?.restore();
  fetchStub = undefined;
});

describe("pronostico7Dias", () => {
  test("sin ciudades muestra error", async () => {
    fetchStub = stubFetch([]);
    const salida = captureConsole();
    try {
      await pronostico7Dias(makeState());
      expect(salida.text()).toContain("No hay ciudades guardadas");
      expect(fetchStub.calls).toHaveLength(0);
    } finally {
      salida.restore();
    }
  });

  test("muestra el pronóstico de cada ciudad", async () => {
    fetchStub = stubFetch([
      jsonResponse(forecastResponse({ daily: sevenDayDaily() })),
    ]);
    const salida = captureConsole();
    try {
      await pronostico7Dias(makeState({ ciudades: [madrid] }));
      expect(salida.text()).toContain("Pronóstico 7 días — Madrid, Madrid, España");
      expect(salida.text()).toContain("Despejado");
      expect(fetchStub.calls).toHaveLength(1);
    } finally {
      salida.restore();
    }
  });

  test("si la api devuelve datos incompletos muestra error", async () => {
    fetchStub = stubFetch([jsonResponse({ daily: { time: ["2026-12-17"] } })]);
    const salida = captureConsole();
    try {
      await pronostico7Dias(makeState({ ciudades: [ottawa] }));
      expect(salida.text()).toContain("No se pudo obtener el pronóstico");
    } finally {
      salida.restore();
    }
  });

  test("si la api falla muestra el error", async () => {
    fetchStub = stubFetch([jsonResponse({}, 503)]);
    const salida = captureConsole();
    try {
      await pronostico7Dias(makeState({ ciudades: [madrid] }));
      expect(salida.text()).toContain("Error al consultar");
      expect(salida.text()).toContain("Error en pronóstico: 503");
    } finally {
      salida.restore();
    }
  });
});
