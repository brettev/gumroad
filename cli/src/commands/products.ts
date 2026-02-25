import { Command } from "commander";
import chalk from "chalk";
import { createClient } from "../client.js";
import {
  printJson,
  printTable,
  printHeader,
  printKeyValue,
  printSuccess,
  formatCents,
  truncate,
} from "../output.js";
import { handleError } from "../utils/errors.js";

interface Product {
  id: string;
  name: string;
  price: number;
  currency: string;
  published: boolean;
  deleted: boolean;
  short_url: string;
  formatted_price: string;
  sales_count?: string;
  sales_usd_cents?: string;
  description?: string;
  tags?: string[];
  is_tiered_membership?: boolean;
  require_shipping?: boolean;
  custom_permalink?: string | null;
}

export function registerProductsCommand(program: Command): void {
  const products = program
    .command("products")
    .description("Manage your products");

  products
    .command("list")
    .description("List all products")
    .option("--json", "Output as JSON")
    .action(async (opts: { json?: boolean }) => {
      try {
        const client = createClient();
        const data = await client.get<{
          success: boolean;
          products: Product[];
        }>("products");

        if (opts.json) {
          printJson(data.products);
          return;
        }

        printHeader("Products");
        if (data.products.length === 0) {
          console.log(chalk.dim("  No products found."));
          return;
        }

        printTable(
          ["Name", "Price", "Status", "Sales", "Revenue", "ID"],
          data.products.map((p) => [
            truncate(p.name, 30),
            p.formatted_price || formatCents(p.price),
            p.published ? chalk.green("published") : chalk.yellow("draft"),
            p.sales_count ?? "—",
            p.sales_usd_cents
              ? formatCents(Number(p.sales_usd_cents))
              : "—",
            p.id,
          ]),
        );
      } catch (err) {
        handleError(err);
      }
    });

  products
    .command("view")
    .description("View product details")
    .argument("<id>", "Product ID")
    .option("--json", "Output as JSON")
    .action(async (id: string, opts: { json?: boolean }) => {
      try {
        const client = createClient();
        const data = await client.get<{
          success: boolean;
          product: Product;
        }>(`products/${id}`);

        if (opts.json) {
          printJson(data.product);
          return;
        }

        const p = data.product;
        printHeader(p.name);
        printKeyValue([
          ["ID", p.id],
          ["Price", p.formatted_price || formatCents(p.price)],
          ["Currency", p.currency],
          ["Status", p.published ? "Published" : "Draft"],
          ["URL", p.short_url],
          ["Sales", p.sales_count ?? "—"],
          ["Revenue", p.sales_usd_cents ? formatCents(Number(p.sales_usd_cents)) : "—"],
          ["Membership", p.is_tiered_membership ? "Yes" : "No"],
          ["Physical", p.require_shipping ? "Yes" : "No"],
          ["Tags", p.tags?.join(", ") || "—"],
          ["Description", p.description ? truncate(p.description, 80) : "—"],
        ]);
      } catch (err) {
        handleError(err);
      }
    });

  products
    .command("enable")
    .description("Publish a product")
    .argument("<id>", "Product ID")
    .action(async (id: string) => {
      try {
        const client = createClient();
        const data = await client.put<{
          success: boolean;
          product: Product;
        }>(`products/${id}/enable`);
        printSuccess(`Published "${data.product.name}".`);
      } catch (err) {
        handleError(err);
      }
    });

  products
    .command("disable")
    .description("Unpublish a product")
    .argument("<id>", "Product ID")
    .action(async (id: string) => {
      try {
        const client = createClient();
        const data = await client.put<{
          success: boolean;
          product: Product;
        }>(`products/${id}/disable`);
        printSuccess(`Unpublished "${data.product.name}".`);
      } catch (err) {
        handleError(err);
      }
    });

  products
    .command("delete")
    .description("Permanently delete a product")
    .argument("<id>", "Product ID")
    .action(async (id: string) => {
      try {
        const client = createClient();
        await client.delete(`products/${id}`);
        printSuccess("Product deleted.");
      } catch (err) {
        handleError(err);
      }
    });
}
