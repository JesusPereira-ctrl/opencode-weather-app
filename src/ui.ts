import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { cyan } from "./colors.ts";

export function createPrompt() {
  const rl = createInterface({ input: stdin, output: stdout });
  return {
    async ask(pregunta: string): Promise<string> {
      const respuesta = await rl.question(pregunta);
      return respuesta.trim();
    },
    close() {
      rl.close();
    },
  };
}

export type Prompt = ReturnType<typeof createPrompt>;

export function mostrarMenu(ciudadCount: number, unidad: "C" | "F"): void {
  const lineas = [
    "════════════════════════════════════════",
    "         WEATHER CLI",
    "════════════════════════════════════════",
    "  1. Clima de ciudad default",
    `  2. Clima de todas las ciudades (${ciudadCount})`,
    "  3. Buscar y agregar ciudad",
    "  4. Eliminar ciudad",
    "  5. Establecer ciudad default",
    "  6. Pronóstico 7 días (todas las ciudades)",
    `  8. Ajustes (°${unidad})`,
    "  9. Salir",
    "════════════════════════════════════════",
  ];
  console.log(cyan(lineas.join("\n")));
}

export function pausa(): void {
  // visual separation between actions
  console.log("");
}
