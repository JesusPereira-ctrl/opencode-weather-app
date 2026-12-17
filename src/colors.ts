// ANSI colors without dependencies.
// Respects NO_COLOR and non-TTY output so the compiled binary
// and redirected output don't print escape codes.

const ANSI = {
  reset: "\u001b[0m",
  cyan: "\u001b[36m",
  yellow: "\u001b[33m",
  green: "\u001b[32m",
  red: "\u001b[31m",
} as const;

type ColorName = keyof typeof ANSI;

function colorsEnabled(): boolean {
  if (process.env["NO_COLOR"] !== undefined) return false;
  if (process.env["FORCE_COLOR"] !== undefined) return true;
  return Boolean(process.stdout.isTTY);
}

function paint(color: ColorName, text: string): string {
  if (!colorsEnabled()) return text;
  return `${ANSI[color]}${text}${ANSI.reset}`;
}

export function cyan(text: string): string {
  return paint("cyan", text);
}

export function yellow(text: string): string {
  return paint("yellow", text);
}

export function green(text: string): string {
  return paint("green", text);
}

export function red(text: string): string {
  return paint("red", text);
}
