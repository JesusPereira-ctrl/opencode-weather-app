import { createPrompt } from "./presentation/input.ts";
import { pausa, printError, printSuccess } from "./presentation/output.ts";
import { mostrarMenu, resolveMenuOption } from "./presentation/menu.ts";
import { migrateLegacyConfig } from "./storage/migrate.ts";
import { loadCities } from "./storage/citiesStorage.ts";
import { loadSettings } from "./storage/settingsStorage.ts";
import { climaDefault, climaTodas } from "./actions/getWeather.ts";
import { pronostico7Dias } from "./actions/getWeeklyForecast.ts";
import { buscarYAgregar } from "./actions/addCity.ts";
import { eliminarCiudad } from "./actions/removeCity.ts";
import { establecerDefault } from "./actions/setDefaultCity.ts";
import { ajustes } from "./actions/toggleUnit.ts";
import { red } from "./utils/colors.ts";
import type { AppState } from "./types/Config.ts";

async function main(): Promise<void> {
  const prompt = createPrompt();

  await migrateLegacyConfig();
  const state: AppState = {
    ...(await loadCities()),
    ...(await loadSettings()),
  };

  try {
    while (true) {
      mostrarMenu(state.ciudades.length, state.unidad);
      const opcion = await prompt.ask("  Selecciona una opción: ");
      pausa();

      const option = resolveMenuOption(opcion);
      switch (option?.id) {
        case "1":
          await climaDefault(state);
          break;
        case "2":
          await climaTodas(state);
          break;
        case "3":
          await buscarYAgregar(prompt, state);
          break;
        case "4":
          await eliminarCiudad(prompt, state);
          break;
        case "5":
          await establecerDefault(prompt, state);
          break;
        case "6":
          await pronostico7Dias(state);
          break;
        case "8":
          await ajustes(state);
          break;
        case "9":
          printSuccess("  ¡Hasta luego!");
          prompt.close();
          return;
        default:
          printError("  Opción no válida. Intenta de nuevo.");
      }

      pausa();
    }
  } catch (err) {
    if (isInterrupted(err)) {
      printSuccess("\n  ¡Hasta luego!");
      prompt.close();
      return;
    }
    throw err;
  }
}

function isInterrupted(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return (
    err.name === "AbortError" ||
    (err as NodeJS.ErrnoException).code === "ERR_USE_AFTER_CLOSE" ||
    err.message.includes("readline was closed")
  );
}

void main().catch((err) => {
  const msg = err instanceof Error ? err.message : String(err);
  console.error(red(`Error inesperado: ${msg}`));
  process.exit(1);
});
