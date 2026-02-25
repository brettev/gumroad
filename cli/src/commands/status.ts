import { Command } from "commander";
import chalk from "chalk";
import { createClient } from "../client.js";
import { printJson, printHeader, printKeyValue, printTable, formatCents, formatDateTime, truncate } from "../output.js";
import { handleError } from "../utils/errors.js";

export function registerStatusCommand(program: Command): void {
  program
    .command("status")
    .description("At-a-glance dashboard: products, sales, revenue, next payout")
    .option("--json", "Output as JSON")
    .action(async (opts: { json?: boolean }) => {
      try {
        const client = createClient();

        const [userData, productsData, salesData, payoutsData] =
          await Promise.all([
            client.get<{ success: boolean; user: { name: string | null; display_name?: string; email?: string; url?: string } }>("user"),
            client.get<{ success: boolean; products: { id: string; name: string; published: boolean; sales_count?: string; sales_usd_cents?: string; formatted_price?: string }[] }>("products"),
            client.get<{ success: boolean; sales: { id: string; created_at: string; product_name: string; price: number; formatted_display_price: string; purchase_email: string; currency_symbol: string }[] }>("sales", {
              after: todayMinus(30),
            }),
            client.get<{ success: boolean; payouts: { amount: string; currency: string; status: string; created_at: string; payment_processor: string }[] }>("payouts/upcoming").catch(() => ({ success: true, payouts: [] as { amount: string; currency: string; status: string; created_at: string; payment_processor: string }[] })),
          ]);

        const products = productsData.products;
        const published = products.filter((p) => p.published);
        const drafts = products.filter((p) => !p.published);
        const sales = salesData.sales;

        const todaySales = sales.filter((s) => isToday(s.created_at));
        const weekSales = sales.filter((s) => isThisWeek(s.created_at));

        const todayRevenue = todaySales.reduce((sum, s) => sum + s.price, 0);
        const weekRevenue = weekSales.reduce((sum, s) => sum + s.price, 0);
        const monthRevenue = sales.reduce((sum, s) => sum + s.price, 0);

        if (opts.json) {
          printJson({
            user: userData.user,
            products: { published: published.length, drafts: drafts.length },
            today: { sales: todaySales.length, revenue: todayRevenue },
            week: { sales: weekSales.length, revenue: weekRevenue },
            month: { sales: sales.length, revenue: monthRevenue },
            upcoming_payouts: payoutsData.payouts,
          });
          return;
        }

        console.log();
        const userName = userData.user.name || userData.user.display_name || "Gumroad Creator";
        console.log(
          `  ${chalk.bold(userName)}${userData.user.url ? chalk.dim(` — ${userData.user.url}`) : ""}`,
        );
        console.log(chalk.dim("  " + "─".repeat(50)));

        printKeyValue([
          ["Products", `${published.length} published, ${drafts.length} drafts`],
          ["Today", `${formatCents(todayRevenue)} (${todaySales.length} sales)`],
          ["This week", `${formatCents(weekRevenue)} (${weekSales.length} sales)`],
          ["This month", `${formatCents(monthRevenue)} (${sales.length} sales)`],
        ]);

        if (payoutsData.payouts.length > 0) {
          const p = payoutsData.payouts[0];
          console.log();
          printKeyValue([
            ["Next payout", `${p.currency} ${p.amount} on ${p.created_at.split("T")[0]} (${p.payment_processor})`],
          ]);
        }

        if (todaySales.length > 0) {
          console.log();
          console.log(chalk.bold("  Recent sales"));
          printTable(
            ["Time", "Product", "Price", "Buyer"],
            todaySales.slice(0, 5).map((s) => [
              new Date(s.created_at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
              truncate(s.product_name, 25),
              s.formatted_display_price,
              truncate(s.purchase_email, 25),
            ]),
          );
        }

        console.log();
      } catch (err) {
        handleError(err);
      }
    });
}

function todayMinus(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split("T")[0];
}

function isToday(dateStr: string): boolean {
  const d = new Date(dateStr);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

function isThisWeek(dateStr: string): boolean {
  const d = new Date(dateStr);
  const now = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(now.getDate() - 7);
  return d >= weekAgo;
}
