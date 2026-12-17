import { afterEach, describe, expect, test } from "bun:test";
import {
  climaDefault,
  climaTodas,
} from "../../src/actions/getWeather.ts";
import { forecastResponse, makeState, madrid, ottawa } from "../helpers/fixtures.ts";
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

describe("climaDefault", () => {
  test("sin ciudad default muestra error", async () => {
    fetchStub = stubFetch([]);
    const salida = captureConsole();
    try {
      await climaDefault(makeState({ ciudades: [madrid] }));
      expect(salida.text()).toContain("No hay una ciudad por defecto");
      expect(fetchStub.calls).toHaveLength(0);
    } finally {
      salida.restore();
    }
  });

  test("muestra el clima de la ciudad default", async () => {
    fetchStub = stubFetch([jsonResponse(forecastResponse())]);
    const salida = captureConsole();
    try {
      await climaDefault(
        makeState({ ciudades: [madrid], defaultKey: "madrid" }),
      );
      expect(salida.text()).toContain("Madrid, Madrid, España");
      expect(salida.text()).toContain("21.3°C");
      expect(fetchStub.calls).toHaveLength(1);
    } finally {
      salida.restore();
    }
  });

  test("si la api no devuelve temperatura muestra error", async () => {
    fetchStub = stubFetch([jsonResponse({ current: {} })]);
    const salida = captureConsole();
    try {
      await climaDefault(
        makeState({ ciudades: [madrid], defaultKey: "madrid" }),
      );
      expect(salida.text()).toContain("No se pudo obtener el clima");
    } finally {
      salida.restore();
    }
  });

  test("si la api falla muestra el error", async () => {
    fetchStub = stubFetch([jsonResponse({}, 500)]);
    const salida = captureConsole();
    try {
      await climaDefault(
        makeState({ ciudades: [madrid], defaultKey: "madrid" }),
      );
      expect(salida.text()).toContain("Error al consultar");
      expect(salida.text()).toContain("Error en pronóstico: 500");
    } finally {
      salida.restore();
    }
  });
});

describe("climaTodas", () => {
  test("sin ciudades muestra error", async () => {
    fetchStub = stubFetch([]);
    const salida = captureConsole();
    try {
      await climaTodas(makeState());
      expect(salida.text()).toContain("No hay ciudades guardadas");
    } finally {
      salida.restore();
    }
  });

  test("consulta el clima de cada ciudad", async () => {
    fetchStub = stubFetch([
      jsonResponse(forecastResponse({ current: { temperature_2m: 10 } })),
      jsonResponse(forecastResponse({ current: { temperature_2m: -5 } })),
    ]);
    const salida = captureConsole();
    try {
      await climaTodas(makeState({ ciudades: [madrid, ottawa] }));
      expect(salida.text()).toContain("10.0°C");
      expect(salida.text()).toContain("-5.0°C");
      expect(fetchStub.calls).toHaveLength(2);
    } finally {
      salida.restore();
    }
  });
});
