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

export async function askCityName(prompt: Prompt): Promise<string> {
  return prompt.ask("  Nombre de la ciudad: ");
}

export async function askCityNumber(
  prompt: Prompt,
  question: string,
): Promise<number> {
  const entrada = await prompt.ask(question);
  return Number.parseInt(entrada, 10);
}
