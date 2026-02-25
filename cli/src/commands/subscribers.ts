import { Command } from "commander";
import chalk from "chalk";
import { createClient, type PaginatedResponse } from "../client.js";
import {
  printJson,
  printTable,
  printHeader,
  printKeyValue,
  formatDateTime,
  truncate,
} from "../output.js";
import { handleError } from "../utils/errors.js";

interface Subscriber {
  id: string;
  product_id: string;
  product_name: string;
  user_id: string;
  user_email: string;
  purchase_ids: string[];
  created_at: string;
  charge_occurrence_count: number | null;
  recurrence: string;
  cancelled_at: string | null;
  ended_at: string | null;
  failed_at: string | null;
  free_trial_ends_at: string | null;
  license_key: string;
  status: string;
}

interface SubscribersResponse extends PaginatedResponse {
  subscribers: Subscriber[];
}

export function registerSubscribersCommand(program: Command): void {
  const subscribers = program
    .command("subscribers")
    .description("View product subscribers");

  subscribers
    .command("list")
    .description("List subscribers for a product")
    .argument("<product-id>", "Product ID")
    .option("--email <email>", "Filter by email")
    .option("--json", "Output as JSON")
    .action(
      async (
        productId: string,
        opts: { email?: string; json?: boolean },
      ) => {
        try {
          const client = createClient();
          const allSubs: Subscriber[] = [];
          for await (const page of client.paginate<SubscribersResponse>(
            `products/${productId}/subscribers`,
            { email: opts.email, paginated: "true" },
          )) {
            allSubs.push(...page.subscribers);
          }

          if (opts.json) {
            printJson(allSubs);
            return;
          }

          printHeader(`Subscribers (${allSubs.length})`);
          if (allSubs.length === 0) {
            console.log(chalk.dim("  No subscribers found."));
            return;
          }

          printTable(
            ["Email", "Status", "Recurrence", "Since", "Charges", "ID"],
            allSubs.map((s) => [
              truncate(s.user_email, 30),
              statusBadge(s.status),
              s.recurrence,
              formatDateTime(s.created_at),
              s.charge_occurrence_count ?? "—",
              s.id,
            ]),
          );
        } catch (err) {
          handleError(err);
        }
      },
    );

  subscribers
    .command("view")
    .description("View subscriber details")
    .argument("<id>", "Subscriber ID")
    .option("--json", "Output as JSON")
    .action(async (id: string, opts: { json?: boolean }) => {
      try {
        const client = createClient();
        const data = await client.get<{
          success: boolean;
          subscriber: Subscriber;
        }>(`subscribers/${id}`);

        const s = data.subscriber;
        if (opts.json) {
          printJson(s);
          return;
        }

        printHeader(`Subscriber — ${s.user_email}`);
        printKeyValue([
          ["ID", s.id],
          ["Product", s.product_name],
          ["Email", s.user_email],
          ["Status", s.status],
          ["Recurrence", s.recurrence],
          ["Since", formatDateTime(s.created_at)],
          ["Charges", String(s.charge_occurrence_count ?? "—")],
          ["License", s.license_key],
          ["Cancelled", s.cancelled_at ? formatDateTime(s.cancelled_at) : "—"],
          ["Ended", s.ended_at ? formatDateTime(s.ended_at) : "—"],
          ["Failed", s.failed_at ? formatDateTime(s.failed_at) : "—"],
          ["Free trial ends", s.free_trial_ends_at ? formatDateTime(s.free_trial_ends_at) : "—"],
        ]);
      } catch (err) {
        handleError(err);
      }
    });
}

function statusBadge(status: string): string {
  switch (status) {
    case "alive":
      return chalk.green("alive");
    case "pending_cancellation":
      return chalk.yellow("cancelling");
    case "cancelled":
      return chalk.red("cancelled");
    case "failed_payment":
      return chalk.red("failed");
    case "fixed_subscription_period_ended":
      return chalk.dim("ended");
    default:
      return status;
  }
}
