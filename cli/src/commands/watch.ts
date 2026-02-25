import { Command } from "commander";
import chalk from "chalk";
import { createClient } from "../client.js";
import { formatCents, truncate, printJson } from "../output.js";
import { handleError } from "../utils/errors.js";

interface Sale {
  id: string;
  created_at: string;
  product_name: string;
  price: number;
  formatted_display_price: string;
  purchase_email: string;
  currency_symbol: string;
}

export function registerWatchCommand(program: Command): void {
  program
    .command("watch")
    .description("Live-tail new sales in real time")
    .option("--interval <seconds>", "Poll interval in seconds", "15")
    .option("--json", "Output each sale as JSON")
    .action(async (opts: { interval: string; json?: boolean }) => {
      try {
        const client = createClient();
        const intervalMs = Number(opts.interval) * 1000;
        const seenIds = new Set<string>();
        let totalToday = 0;
        let revenueToday = 0;

        // Seed with today's existing sales to avoid replaying them
        const today = new Date().toISOString().split("T")[0];
        const initial = await client.get<{
          success: boolean;
          sales: Sale[];
        }>("sales", { after: today });
        for (const s of initial.sales) {
          seenIds.add(s.id);
          totalToday++;
          revenueToday += s.price;
        }

        if (!opts.json) {
          console.log();
          console.log(
            chalk.cyan("  👀 Watching for sales...") +
              chalk.dim(" (Ctrl+C to stop)"),
          );
          console.log(
            chalk.dim(
              `  Today so far: ${formatCents(revenueToday)} (${totalToday} sales)`,
            ),
          );
          console.log();
        }

        const poll = async () => {
          try {
            const data = await client.get<{
              success: boolean;
              sales: Sale[];
            }>("sales", { after: today });

            for (const sale of data.sales) {
              if (seenIds.has(sale.id)) continue;
              seenIds.add(sale.id);
              totalToday++;
              revenueToday += sale.price;

              if (opts.json) {
                printJson(sale);
                continue;
              }

              const time = new Date(sale.created_at).toLocaleTimeString(
                "en-US",
                { hour: "numeric", minute: "2-digit" },
              );

              console.log(
                chalk.green("  ┌──────────────────────────────────────────────────────┐"),
              );
              console.log(
                chalk.green("  │") +
                  chalk.bold(" 💰 New sale!") +
                  chalk.dim(`  ${time}`).padEnd(43) +
                  chalk.green("│"),
              );
              console.log(
                chalk.green("  │") +
                  ` "${truncate(sale.product_name, 30)}" — ${sale.formatted_display_price}`.padEnd(55) +
                  chalk.green("│"),
              );
              console.log(
                chalk.green("  │") +
                  chalk.dim(` buyer: ${truncate(sale.purchase_email, 35)}`).padEnd(55) +
                  chalk.green("│"),
              );
              console.log(
                chalk.green("  │") +
                  chalk.dim(
                    ` Today: ${formatCents(revenueToday)} (${totalToday} sales)`,
                  ).padEnd(55) +
                  chalk.green("│"),
              );
              console.log(
                chalk.green("  └──────────────────────────────────────────────────────┘"),
              );
              console.log();
            }
          } catch {
            // Silently retry on transient errors
          }
        };

        setInterval(poll, intervalMs);

        // Keep process alive
        await new Promise(() => {});
      } catch (err) {
        handleError(err);
      }
    });
}
