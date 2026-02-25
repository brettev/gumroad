import { Command } from "commander";
import chalk from "chalk";
import { createClient } from "../client.js";
import {
  printJson,
  printTable,
  printHeader,
  printSuccess,
} from "../output.js";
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

interface ResourceSubscription {
  id: string;
  resource_name: string;
  post_url: string;
}

export function registerWebhooksCommand(program: Command): void {
  const webhooks = program
    .command("webhooks")
    .description("Manage webhook subscriptions (resource subscriptions)");

  webhooks
    .command("list")
    .description("List active webhook subscriptions")
    .requiredOption(
      "--resource <name>",
      `Resource name: ${RESOURCE_NAMES.join(", ")}`,
    )
    .option("--json", "Output as JSON")
    .action(async (opts: { resource: string; json?: boolean }) => {
      try {
        const client = createClient();
        const data = await client.get<{
          success: boolean;
          resource_subscriptions: ResourceSubscription[];
        }>("resource_subscriptions", {
          resource_name: opts.resource,
        });

        if (opts.json) {
          printJson(data.resource_subscriptions);
          return;
        }

        printHeader(`Webhooks — ${opts.resource}`);
        if (data.resource_subscriptions.length === 0) {
          console.log(chalk.dim("  No subscriptions found."));
          return;
        }

        printTable(
          ["Resource", "URL", "ID"],
          data.resource_subscriptions.map((s) => [
            s.resource_name,
            s.post_url,
            s.id,
          ]),
        );
      } catch (err) {
        handleError(err);
      }
    });

  webhooks
    .command("create")
    .description("Subscribe to a resource event")
    .requiredOption(
      "--resource <name>",
      `Resource name: ${RESOURCE_NAMES.join(", ")}`,
    )
    .requiredOption("--url <url>", "POST URL for webhook delivery")
    .action(async (opts: { resource: string; url: string }) => {
      try {
        const client = createClient();
        const data = await client.put<{
          success: boolean;
          resource_subscription: ResourceSubscription;
        }>("resource_subscriptions", {
          resource_name: opts.resource,
          post_url: opts.url,
        });
        printSuccess(
          `Subscribed to "${opts.resource}" → ${data.resource_subscription.post_url}`,
        );
      } catch (err) {
        handleError(err);
      }
    });

  webhooks
    .command("delete")
    .description("Unsubscribe from a resource event")
    .argument("<id>", "Resource subscription ID")
    .action(async (id: string) => {
      try {
        const client = createClient();
        await client.delete(`resource_subscriptions/${id}`);
        printSuccess("Webhook subscription removed.");
      } catch (err) {
        handleError(err);
      }
    });
}
