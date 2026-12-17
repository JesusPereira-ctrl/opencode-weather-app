import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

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
  console.log("════════════════════════════════════════");
  console.log("         WEATHER CLI");
  console.log("════════════════════════════════════════");
  console.log("  1. Clima de ciudad default");
  console.log(`  2. Clima de todas las ciudades (${ciudadCount})`);
  console.log("  3. Buscar y agregar ciudad");
  console.log("  4. Eliminar ciudad");
  console.log("  5. Establecer ciudad default");
  console.log(`  8. Ajustes (°${unidad})`);
  console.log("  9. Salir");
  console.log("════════════════════════════════════════");
}

export function pausa(): void {
  // visual separation between actions
  console.log("");
}
