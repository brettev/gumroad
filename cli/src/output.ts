import chalk from "chalk";
import Table from "cli-table3";

export interface OutputOptions {
  json?: boolean;
}

export function printJson(data: unknown): void {
  console.log(JSON.stringify(data, null, 2));
}

export function printSuccess(message: string): void {
  console.log(chalk.green("✓ ") + message);
}

export function printWarning(message: string): void {
  console.log(chalk.yellow("⚠ ") + message);
}

export function printInfo(message: string): void {
  console.log(chalk.blue("ℹ ") + message);
}

export function printError(message: string): void {
  console.error(chalk.red("✗ ") + message);
}

export function printHeader(text: string): void {
  console.log();
  console.log(chalk.bold(text));
  console.log(chalk.dim("─".repeat(Math.min(text.length + 4, 60))));
}

export function printKeyValue(
  pairs: [string, string | number | boolean | null | undefined][],
): void {
  const maxKeyLen = Math.max(...pairs.map(([k]) => k.length));
  for (const [key, value] of pairs) {
    const displayValue =
      value === null || value === undefined
        ? chalk.dim("—")
        : String(value);
    console.log(
      `  ${chalk.dim(key.padEnd(maxKeyLen + 2))}${displayValue}`,
    );
  }
}

export function printTable(
  headers: string[],
  rows: (string | number)[][],
): void {
  const table = new Table({
    head: headers.map((h) => chalk.bold(h)),
    style: { head: [], border: ["dim"] },
    chars: {
      top: "─",
      "top-mid": "┬",
      "top-left": "┌",
      "top-right": "┐",
      bottom: "─",
      "bottom-mid": "┴",
      "bottom-left": "└",
      "bottom-right": "┘",
      left: "│",
      "left-mid": "├",
      mid: "─",
      "mid-mid": "┼",
      right: "│",
      "right-mid": "┤",
      middle: "│",
    },
  });
  for (const row of rows) {
    table.push(row.map(String));
  }
  console.log(table.toString());
}

export function formatCents(cents: number, symbol = "$"): string {
  return `${symbol}${(cents / 100).toFixed(2)}`;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function truncate(str: string, len: number): string {
  if (str.length <= len) return str;
  return str.slice(0, len - 1) + "…";
}
