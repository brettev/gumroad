import { Command } from "commander";
import chalk from "chalk";
import { createClient } from "../client.js";
import { printHeader, printTable } from "../output.js";
import { handleError } from "../utils/errors.js";

const RESOURCE_NAMES = [
  "sale",
  "refund",
  "dispute",
  "dispute_won",
  "cancellation",
  "subscription_updated",
  "subscription_ended",
  "subscription_restarted",
];

export function registerPingCommand(program: Command): void {
  program
    .command("ping")
    .description("Check your webhook status — are you listening?")
    .action(async () => {
      try {
        console.log();
        console.log(chalk.cyan("  🏓 Pinging your webhooks...\n"));

        // Animate
        const frames = ["  ·", "  · ·", "  · · ·", "  · · · ·"];
        for (const frame of frames) {
          process.stdout.write(chalk.dim(frame) + "\r");
          await sleep(200);
        }
        process.stdout.write("                    \r");

        const client = createClient();
        const results: [string, string, string][] = [];

        for (const resource of RESOURCE_NAMES) {
          try {
            const data = await client.get<{
              success: boolean;
              resource_subscriptions: { id: string; post_url: string }[];
            }>("resource_subscriptions", { resource_name: resource });

            if (data.resource_subscriptions.length > 0) {
              for (const sub of data.resource_subscriptions) {
                results.push([resource, sub.post_url, chalk.green("● active")]);
              }
            }
          } catch {
            // Skip silently
          }
        }

        if (results.length === 0) {
          console.log(chalk.dim("  No active webhooks. Your store is quiet.\n"));
          console.log(
            chalk.dim("  Set one up: ") +
              chalk.cyan("gumroad webhooks create --resource sale --url https://...") +
              "\n",
          );
          return;
        }

        printHeader("Webhook Status");
        printTable(["Resource", "URL", "Status"], results);
        console.log(
          chalk.dim(`\n  ${results.length} webhook(s) listening. Pong! 🏓\n`),
        );
      } catch (err) {
        handleError(err);
      }
    });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
