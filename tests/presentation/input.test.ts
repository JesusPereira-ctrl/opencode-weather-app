import { describe, expect, test } from "bun:test";
import {
  askCityName,
  askCityNumber,
} from "../../src/presentation/input.ts";
import { fakePrompt } from "../helpers/setup.ts";

describe("askCityName", () => {
  test("pregunta el nombre de la ciudad", async () => {
    const prompt = fakePrompt(["Madrid"]);
    expect(await askCityName(prompt)).toBe("Madrid");
    expect(prompt.questions).toEqual(["  Nombre de la ciudad: "]);
  });
});

describe("askCityNumber", () => {
  test("convierte la respuesta a entero", async () => {
    const prompt = fakePrompt(["2"]);
    expect(await askCityNumber(prompt, "  Número: ")).toBe(2);
    expect(prompt.questions).toEqual(["  Número: "]);
  });

  test("devuelve NaN para entradas no numéricas", async () => {
    const prompt = fakePrompt(["abc"]);
    expect(Number.isNaN(await askCityNumber(prompt, "  Número: "))).toBe(true);
  });

  test("acepta prefijos numéricos", async () => {
    const prompt = fakePrompt(["3 - Madrid"]);
    expect(await askCityNumber(prompt, "  Número: ")).toBe(3);
  });
});
