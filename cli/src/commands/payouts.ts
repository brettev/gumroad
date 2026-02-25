import { Command } from "commander";
import chalk from "chalk";
import { createClient, type PaginatedResponse } from "../client.js";
import {
  printJson,
  printTable,
  printHeader,
  printKeyValue,
  formatDate,
  formatDateTime,
} from "../output.js";
import { handleError } from "../utils/errors.js";

interface Payout {
  id: string | null;
  amount: string;
  currency: string;
  status: string;
  created_at: string;
  processed_at: string | null;
  payment_processor: string;
  bank_account_visual?: string | null;
  paypal_email?: string | null;
  sales?: string[];
  refunded_sales?: string[];
  disputed_sales?: string[];
  transactions?: Transaction[];
}

interface Transaction {
  type: string;
  date: string;
  purchase_id: string;
  item_name: string;
  buyer_name: string;
  buyer_email: string;
  taxes: number | string;
  shipping: number | string;
  sale_price: number;
  gumroad_fees: number | string;
  net_total: number;
}

interface PayoutsResponse extends PaginatedResponse {
  payouts: Payout[];
}

export function registerPayoutsCommand(program: Command): void {
  const payouts = program
    .command("payouts")
    .description("View payout history");

  payouts
    .command("list")
    .description("List payouts")
    .option("--after <date>", "Only payouts after date (YYYY-MM-DD)")
    .option("--before <date>", "Only payouts before date (YYYY-MM-DD)")
    .option("--json", "Output as JSON")
    .action(
      async (opts: {
        after?: string;
        before?: string;
        json?: boolean;
      }) => {
        try {
          const client = createClient();
          const allPayouts: Payout[] = [];
          for await (const page of client.paginate<PayoutsResponse>(
            "payouts",
            { after: opts.after, before: opts.before },
          )) {
            allPayouts.push(...page.payouts);
          }

          if (opts.json) {
            printJson(allPayouts);
            return;
          }

          printHeader(`Payouts (${allPayouts.length})`);
          if (allPayouts.length === 0) {
            console.log(chalk.dim("  No payouts found."));
            return;
          }

          printTable(
            ["Date", "Amount", "Status", "Processor", "ID"],
            allPayouts.map((p) => [
              formatDate(p.created_at),
              `${p.currency} ${p.amount}`,
              statusBadge(p.status),
              p.payment_processor,
              p.id || chalk.dim("upcoming"),
            ]),
          );
        } catch (err) {
          handleError(err);
        }
      },
    );

  payouts
    .command("view")
    .description("View payout details")
    .argument("<id>", "Payout ID")
    .option("--transactions", "Include transaction details")
    .option("--json", "Output as JSON")
    .action(
      async (
        id: string,
        opts: { transactions?: boolean; json?: boolean },
      ) => {
        try {
          const client = createClient();
          const data = await client.get<{
            success: boolean;
            payout: Payout;
          }>(`payouts/${id}`, {
            include_transactions: opts.transactions ? "true" : "false",
          });

          if (opts.json) {
            printJson(data.payout);
            return;
          }

          const p = data.payout;
          printHeader("Payout Details");
          printKeyValue([
            ["ID", p.id || "—"],
            ["Amount", `${p.currency} ${p.amount}`],
            ["Status", p.status],
            ["Processor", p.payment_processor],
            ["Created", formatDateTime(p.created_at)],
            ["Processed", p.processed_at ? formatDateTime(p.processed_at) : "—"],
            ["Account", p.bank_account_visual || p.paypal_email || "—"],
            ["Sales", String(p.sales?.length ?? "—")],
          ]);

          if (p.transactions && p.transactions.length > 0) {
            console.log();
            printTable(
              ["Date", "Type", "Item", "Buyer", "Net"],
              p.transactions.map((t) => [
                t.date,
                t.type,
                t.item_name || "—",
                t.buyer_email || "—",
                typeof t.net_total === "number"
                  ? `$${t.net_total.toFixed(2)}`
                  : "—",
              ]),
            );
          }
        } catch (err) {
          handleError(err);
        }
      },
    );

  payouts
    .command("upcoming")
    .description("View upcoming payouts")
    .option("--transactions", "Include transaction details")
    .option("--json", "Output as JSON")
    .action(async (opts: { transactions?: boolean; json?: boolean }) => {
      try {
        const client = createClient();
        const data = await client.get<{
          success: boolean;
          payouts: Payout[];
        }>("payouts/upcoming", {
          include_transactions: opts.transactions ? "true" : "false",
        });

        if (opts.json) {
          printJson(data.payouts);
          return;
        }

        printHeader("Upcoming Payouts");
        if (data.payouts.length === 0) {
          console.log(chalk.dim("  No upcoming payouts."));
          return;
        }

        for (const p of data.payouts) {
          printKeyValue([
            ["Amount", `${p.currency} ${p.amount}`],
            ["Status", p.status],
            ["Processor", p.payment_processor],
            ["Date", formatDate(p.created_at)],
          ]);
          console.log();
        }
      } catch (err) {
        handleError(err);
      }
    });
}

function statusBadge(status: string): string {
  switch (status) {
    case "completed":
      return chalk.green("completed");
    case "pending":
      return chalk.yellow("pending");
    case "payable":
      return chalk.blue("payable");
    case "failed":
      return chalk.red("failed");
    default:
      return status;
  }
}
