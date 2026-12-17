import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cyan, green, red, yellow } from "../../src/utils/colors.ts";

const guardadas = {
  NO_COLOR: process.env.NO_COLOR,
  FORCE_COLOR: process.env.FORCE_COLOR,
};

beforeEach(() => {
  delete process.env.NO_COLOR;
  delete process.env.FORCE_COLOR;
});

afterEach(() => {
  for (const [key, value] of Object.entries(guardadas)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("colores", () => {
  test("NO_COLOR desactiva los códigos ANSI", () => {
    process.env.NO_COLOR = "1";
    expect(red("hola")).toBe("hola");
    expect(green("hola")).toBe("hola");
    expect(cyan("hola")).toBe("hola");
    expect(yellow("hola")).toBe("hola");
  });

  test("NO_COLOR tiene prioridad sobre FORCE_COLOR", () => {
    process.env.NO_COLOR = "1";
    process.env.FORCE_COLOR = "1";
    expect(red("hola")).toBe("hola");
  });

  test("FORCE_COLOR fuerza los códigos ANSI", () => {
    process.env.FORCE_COLOR = "1";
    expect(red("hola")).toBe("\u001b[31mhola\u001b[0m");
    expect(green("hola")).toBe("\u001b[32mhola\u001b[0m");
    expect(cyan("hola")).toBe("\u001b[36mhola\u001b[0m");
    expect(yellow("hola")).toBe("\u001b[33mhola\u001b[0m");
  });
});
