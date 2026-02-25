import { Command } from "commander";
import chalk from "chalk";
import { createClient, type PaginatedResponse } from "../client.js";
import {
  printJson,
  printTable,
  printHeader,
  printKeyValue,
  printSuccess,
  formatCents,
  formatDateTime,
  truncate,
} from "../output.js";
import { handleError } from "../utils/errors.js";

interface Sale {
  id: string;
  email: string;
  created_at: string;
  product_name: string;
  price: number;
  gumroad_fee: number;
  currency_symbol: string;
  formatted_display_price: string;
  formatted_total_price: string;
  product_id: string;
  order_id: number;
  refunded?: boolean;
  partially_refunded: boolean;
  disputed: boolean;
  license_key?: string;
  subscription_duration?: string;
  quantity: number;
  referrer?: string;
  purchase_email: string;
}

interface SalesResponse extends PaginatedResponse {
  sales: Sale[];
}

export function registerSalesCommand(program: Command): void {
  const sales = program.command("sales").description("Manage sales");

  sales
    .command("list")
    .description("List sales")
    .option("--after <date>", "Only sales after date (YYYY-MM-DD)")
    .option("--before <date>", "Only sales before date (YYYY-MM-DD)")
    .option("--product-id <id>", "Filter by product")
    .option("--email <email>", "Filter by buyer email")
    .option("--order-id <id>", "Filter by order ID")
    .option("--no-paginate", "Only fetch first page")
    .option("--json", "Output as JSON")
    .action(
      async (opts: {
        after?: string;
        before?: string;
        productId?: string;
        email?: string;
        orderId?: string;
        paginate?: boolean;
        json?: boolean;
      }) => {
        try {
          const client = createClient();
          const params: Record<string, string | undefined> = {
            after: opts.after,
            before: opts.before,
            product_id: opts.productId,
            email: opts.email,
            order_id: opts.orderId,
          };

          if (opts.paginate === false) {
            const data = await client.get<SalesResponse>("sales", params);
            if (opts.json) {
              printJson(data.sales);
              return;
            }
            renderSalesTable(data.sales);
            return;
          }

          const allSales: Sale[] = [];
          for await (const page of client.paginate<SalesResponse>(
            "sales",
            params,
          )) {
            allSales.push(...page.sales);
          }

          if (opts.json) {
            printJson(allSales);
            return;
          }
          renderSalesTable(allSales);
        } catch (err) {
          handleError(err);
        }
      },
    );

  sales
    .command("view")
    .description("View sale details")
    .argument("<id>", "Sale ID")
    .option("--json", "Output as JSON")
    .action(async (id: string, opts: { json?: boolean }) => {
      try {
        const client = createClient();
        const data = await client.get<{ success: boolean; sale: Sale }>(
          `sales/${id}`,
        );

        if (opts.json) {
          printJson(data.sale);
          return;
        }

        const s = data.sale;
        printHeader(`Sale — ${s.product_name}`);
        printKeyValue([
          ["ID", s.id],
          ["Date", formatDateTime(s.created_at)],
          ["Product", s.product_name],
          ["Price", s.formatted_display_price],
          ["Fee", formatCents(s.gumroad_fee)],
          ["Buyer", s.purchase_email],
          ["Order", String(s.order_id)],
          ["Quantity", String(s.quantity)],
          ["Refunded", s.refunded ? "Yes" : s.partially_refunded ? "Partial" : "No"],
          ["Disputed", s.disputed ? "Yes" : "No"],
          ["License", s.license_key || "—"],
          ["Referrer", s.referrer || "direct"],
        ]);
      } catch (err) {
        handleError(err);
      }
    });

  sales
    .command("refund")
    .description("Refund a sale")
    .argument("<id>", "Sale ID")
    .option("--amount <cents>", "Partial refund amount in cents")
    .action(async (id: string, opts: { amount?: string }) => {
      try {
        const client = createClient();
        const params: Record<string, string | undefined> = {};
        if (opts.amount) params["amount_cents"] = opts.amount;
        await client.put(`sales/${id}/refund`, params);
        printSuccess(
          opts.amount
            ? `Refunded ${formatCents(Number(opts.amount))} for sale ${id}.`
            : `Fully refunded sale ${id}.`,
        );
      } catch (err) {
        handleError(err);
      }
    });

  sales
    .command("ship")
    .description("Mark a sale as shipped")
    .argument("<id>", "Sale ID")
    .option("--tracking-url <url>", "Tracking URL")
    .action(async (id: string, opts: { trackingUrl?: string }) => {
      try {
        const client = createClient();
        await client.put(`sales/${id}/mark_as_shipped`, {
          tracking_url: opts.trackingUrl,
        });
        printSuccess(`Marked sale ${id} as shipped.`);
      } catch (err) {
        handleError(err);
      }
    });

  sales
    .command("receipt")
    .description("Resend purchase receipt")
    .argument("<id>", "Sale ID")
    .action(async (id: string) => {
      try {
        const client = createClient();
        await client.post(`sales/${id}/resend_receipt`);
        printSuccess(`Receipt resent for sale ${id}.`);
      } catch (err) {
        handleError(err);
      }
    });
}

function renderSalesTable(sales: Sale[]): void {
  printHeader(`Sales (${sales.length})`);
  if (sales.length === 0) {
    console.log(chalk.dim("  No sales found."));
    return;
  }
  printTable(
    ["Date", "Product", "Price", "Buyer", "Status", "ID"],
    sales.map((s) => [
      formatDateTime(s.created_at),
      truncate(s.product_name, 25),
      s.formatted_display_price,
      truncate(s.purchase_email, 25),
      s.refunded
        ? chalk.red("refunded")
        : s.partially_refunded
          ? chalk.yellow("partial refund")
          : s.disputed
            ? chalk.red("disputed")
            : chalk.green("completed"),
      s.id,
    ]),
  );
}
