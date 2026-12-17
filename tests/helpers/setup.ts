import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spyOn } from "bun:test";

/**
 * Aísla la configuración de la app en un directorio temporal.
 * configDir() lee APPDATA / XDG_CONFIG_HOME / HOME en cada llamada,
 * así que basta con sobrescribir esas variables durante el test.
 */
export async function createTempConfigDir(): Promise<{
  dir: string;
  cleanup: () => Promise<void>;
}> {
  const dir = await mkdtemp(join(tmpdir(), "weather-cli-test-"));
  const saved = {
    APPDATA: process.env.APPDATA,
    XDG_CONFIG_HOME: process.env.XDG_CONFIG_HOME,
    HOME: process.env.HOME,
  };

  process.env.APPDATA = dir;
  process.env.XDG_CONFIG_HOME = dir;
  process.env.HOME = dir;

  return {
    dir,
    async cleanup() {
      for (const [key, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
      await rm(dir, { recursive: true, force: true });
    },
  };
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

/** Sustituye fetch globalmente y devuelve las respuestas en orden. */
export function stubFetch(responses: Response[]): {
  calls: string[];
  restore: () => void;
} {
  const calls: string[] = [];
  let index = 0;
  const original = globalThis.fetch;

  globalThis.fetch = (async (input: string | URL | Request) => {
    calls.push(input instanceof Request ? input.url : String(input));
    const response = responses[index++];
    if (!response) {
      throw new Error(`fetch simulado: no hay respuesta para la llamada ${index}`);
    }
    return response;
  }) as typeof fetch;

  return {
    calls,
    restore() {
      globalThis.fetch = original;
    },
  };
}

/** Captura console.log para comprobar la salida de la app. */
export function captureConsole(): {
  logs: string[];
  text: () => string;
  restore: () => void;
} {
  const logs: string[] = [];
  const spy = spyOn(console, "log").mockImplementation((...args: unknown[]) => {
    logs.push(args.map(String).join(" "));
  });
  return {
    logs,
    text: () => logs.join("\n"),
    restore: () => spy.mockRestore(),
  };
}

/** Prompt falso con respuestas en cola; cumple la interfaz Prompt. */
export function fakePrompt(answers: string[]): {
  questions: string[];
  readonly closed: boolean;
  ask: (pregunta: string) => Promise<string>;
  close: () => void;
} {
  const questions: string[] = [];
  let index = 0;
  let closed = false;

  return {
    questions,
    get closed() {
      return closed;
    },
    async ask(pregunta: string): Promise<string> {
      questions.push(pregunta);
      return answers[index++] ?? "";
    },
    close() {
      closed = true;
    },
  };
}
