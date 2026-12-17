import { createPrompt, mostrarMenu, pausa } from "./src/ui.ts";
import {
  loadConfig,
  saveConfig,
  defaultConfig,
  cityKey,
} from "./src/store.ts";
import {
  getCoordinates,
  getWeather,
  getWeeklyForecast,
  formatTemp,
  formatFecha,
  descripcionClima,
  cityLabel,
} from "./src/weather.ts";
import { cyan, green, red, yellow } from "./src/colors.ts";
import type { City, Config } from "./src/types.ts";

async function main(): Promise<void> {
  const prompt = createPrompt();
  let config: Config = await loadConfig();

  try {
    while (true) {
      mostrarMenu(config.ciudades.length, config.unidad);
      const opcion = await prompt.ask("  Selecciona una opción: ");
      console.log("");

      switch (opcion) {
        case "1":
          await climaDefault(config);
          break;
        case "2":
          await climaTodas(config);
          break;
        case "3":
          config = await buscarYAgregar(prompt, config);
          break;
        case "4":
          config = await eliminarCiudad(prompt, config);
          break;
        case "5":
          config = await establecerDefault(prompt, config);
          break;
        case "6":
          await pronostico7Dias(config);
          break;
        case "8":
          config = await ajustes(config);
          break;
        case "9":
          console.log(green("  ¡Hasta luego!"));
          prompt.close();
          return;
        default:
          console.log(red("  Opción no válida. Intenta de nuevo."));
      }

      pausa();
    }
  } catch (err) {
    if (isInterrupted(err)) {
      console.log(green("\n  ¡Hasta luego!"));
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

function getDefaultCity(config: Config): City | undefined {
  if (!config.defaultKey) return undefined;
  return config.ciudades.find((c) => cityKey(c.name) === config.defaultKey);
}

async function mostrarClima(city: City, config: Config): Promise<void> {
  try {
    const temp = await getWeather(city, config.unidad);
    if (temp === null) {
      console.log(red(`  No se pudo obtener el clima de ${cityLabel(city)}.`));
      return;
    }
    console.log(`  ${cityLabel(city)}: ${yellow(formatTemp(temp, config.unidad))}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "error desconocido";
    console.log(red(`  Error al consultar ${cityLabel(city)}: ${msg}`));
  }
}

async function climaDefault(config: Config): Promise<void> {
  const city = getDefaultCity(config);
  if (!city) {
    console.log(
      red(
        "  No hay una ciudad por defecto. Usa la opción 3 para agregar una.",
      ),
    );
    return;
  }
  await mostrarClima(city, config);
}

async function climaTodas(config: Config): Promise<void> {
  if (config.ciudades.length === 0) {
    console.log(
      red("  No hay ciudades guardadas. Usa la opción 3 para agregar una."),
    );
    return;
  }
  for (const city of config.ciudades) {
    await mostrarClima(city, config);
  }
}

async function pronostico7Dias(config: Config): Promise<void> {
  if (config.ciudades.length === 0) {
    console.log(
      red("  No hay ciudades guardadas. Usa la opción 3 para agregar una."),
    );
    return;
  }
  for (const city of config.ciudades) {
    await mostrarPronostico(city, config);
    console.log("");
  }
}

async function mostrarPronostico(city: City, config: Config): Promise<void> {
  try {
    const dias = await getWeeklyForecast(city, config.unidad);
    if (dias === null) {
      console.log(
        red(`  No se pudo obtener el pronóstico de ${cityLabel(city)}.`),
      );
      return;
    }
    console.log(`  Pronóstico 7 días — ${cityLabel(city)}`);
    for (const dia of dias) {
      const fecha = yellow(formatFecha(dia.fecha)).padEnd(15);
      const temp = `${formatTemp(dia.max, config.unidad)} / ${formatTemp(dia.min, config.unidad)}`.padEnd(21);
      const clima = descripcionClima(dia.codigo).padEnd(23);
      const lluvia =
        dia.probLluvia !== null ? cyan(`${dia.probLluvia}% lluvia`) : "";
      console.log(`    ${fecha}${temp}${clima}${lluvia}`);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "error desconocido";
    console.log(red(`  Error al consultar ${cityLabel(city)}: ${msg}`));
  }
}

async function buscarYAgregar(
  prompt: ReturnType<typeof createPrompt>,
  config: Config,
): Promise<Config> {
  const nombre = await prompt.ask("  Nombre de la ciudad: ");
  if (!nombre) {
    console.log(red("  No ingresaste un nombre."));
    return config;
  }

  let city: City | null;
  try {
    city = await getCoordinates(nombre);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "error desconocido";
    console.log(red(`  Error al buscar la ciudad: ${msg}`));
    return config;
  }

  if (!city) {
    console.log(red(`  No se encontró la ciudad "${nombre}".`));
    return config;
  }

  const key = cityKey(city.name);
  const existe = config.ciudades.some((c) => cityKey(c.name) === key);
  if (existe) {
    console.log(red(`  "${cityLabel(city)}" ya está en la lista.`));
    return config;
  }

  config.ciudades.push(city);
  if (!config.defaultKey) {
    config.defaultKey = key;
    console.log(
      green(
        `  Se agregó ${cityLabel(city)} y se estableció como ciudad por defecto.`,
      ),
    );
  } else {
    console.log(green(`  Se agregó ${cityLabel(city)}.`));
  }

  await saveConfig(config);
  return config;
}

async function eliminarCiudad(
  prompt: ReturnType<typeof createPrompt>,
  config: Config,
): Promise<Config> {
  if (config.ciudades.length === 0) {
    console.log(red("  No hay ciudades para eliminar."));
    return config;
  }

  listarCiudades(config);
  const entrada = await prompt.ask("  Número de la ciudad a eliminar: ");
  const indice = Number.parseInt(entrada, 10) - 1;
  const city = config.ciudades[indice];
  if (!city) {
    console.log(red("  Selección no válida."));
    return config;
  }

  const eraDefault = cityKey(city.name) === config.defaultKey;
  config.ciudades.splice(indice, 1);

  if (eraDefault) {
    const siguiente = config.ciudades[0];
    config.defaultKey = siguiente ? cityKey(siguiente.name) : null;
    if (siguiente) {
      console.log(
        green(
          `  Se eliminó ${cityLabel(city)}. Nueva ciudad por defecto: ${cityLabel(siguiente)}.`,
        ),
      );
    } else {
      console.log(
        green(`  Se eliminó ${cityLabel(city)}. Ya no hay ciudad por defecto.`),
      );
    }
  } else {
    console.log(green(`  Se eliminó ${cityLabel(city)}.`));
  }

  await saveConfig(config);
  return config;
}

async function establecerDefault(
  prompt: ReturnType<typeof createPrompt>,
  config: Config,
): Promise<Config> {
  if (config.ciudades.length === 0) {
    console.log(
      red("  No hay ciudades guardadas. Usa la opción 3 para agregar una."),
    );
    return config;
  }

  listarCiudades(config);
  const entrada = await prompt.ask("  Número de la ciudad por defecto: ");
  const indice = Number.parseInt(entrada, 10) - 1;
  const city = config.ciudades[indice];
  if (!city) {
    console.log(red("  Selección no válida."));
    return config;
  }

  config.defaultKey = cityKey(city.name);
  await saveConfig(config);
  console.log(green(`  Ciudad por defecto: ${cityLabel(city)}.`));
  return config;
}

async function ajustes(config: Config): Promise<Config> {
  config.unidad = config.unidad === "C" ? "F" : "C";
  await saveConfig(config);
  console.log(green(`  Unidad cambiada a °${config.unidad}.`));
  return config;
}

function listarCiudades(config: Config): void {
  config.ciudades.forEach((city, i) => {
    const marca = cityKey(city.name) === config.defaultKey ? " (default)" : "";
    console.log(`  ${i + 1}. ${cityLabel(city)}${marca}`);
  });
}

void main().catch((err) => {
  const msg = err instanceof Error ? err.message : String(err);
  console.error(red(`Error inesperado: ${msg}`));
  process.exit(1);
});
