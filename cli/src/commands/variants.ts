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

interface VariantCategory {
  id: string;
  title: string;
}

interface Variant {
  id: string;
  name: string;
  price_difference_cents: number;
  max_purchase_count: number | null;
}

export function registerVariantsCommand(program: Command): void {
  const variants = program
    .command("variants")
    .description("Manage product variant categories and variants");

  const categories = variants
    .command("categories")
    .description("Manage variant categories");

  categories
    .command("list")
    .description("List variant categories")
    .argument("<product-id>", "Product ID")
    .option("--json", "Output as JSON")
    .action(async (productId: string, opts: { json?: boolean }) => {
      try {
        const client = createClient();
        const data = await client.get<{
          success: boolean;
          variant_categories: VariantCategory[];
        }>(`products/${productId}/variant_categories`);

        if (opts.json) {
          printJson(data.variant_categories);
          return;
        }

        printHeader("Variant Categories");
        if (data.variant_categories.length === 0) {
          console.log(chalk.dim("  No variant categories found."));
          return;
        }

        printTable(
          ["Title", "ID"],
          data.variant_categories.map((c) => [c.title, c.id]),
        );
      } catch (err) {
        handleError(err);
      }
    });

  categories
    .command("create")
    .description("Create a variant category")
    .argument("<product-id>", "Product ID")
    .requiredOption("--title <title>", "Category title")
    .action(async (productId: string, opts: { title: string }) => {
      try {
        const client = createClient();
        const data = await client.post<{
          success: boolean;
          variant_category: VariantCategory;
        }>(`products/${productId}/variant_categories`, {
          title: opts.title,
        });
        printSuccess(
          `Created category "${data.variant_category.title}" (ID: ${data.variant_category.id}).`,
        );
      } catch (err) {
        handleError(err);
      }
    });

  categories
    .command("update")
    .description("Update a variant category")
    .argument("<product-id>", "Product ID")
    .argument("<category-id>", "Category ID")
    .requiredOption("--title <title>", "New title")
    .action(
      async (
        productId: string,
        categoryId: string,
        opts: { title: string },
      ) => {
        try {
          const client = createClient();
          await client.put(
            `products/${productId}/variant_categories/${categoryId}`,
            { title: opts.title },
          );
          printSuccess("Category updated.");
        } catch (err) {
          handleError(err);
        }
      },
    );

  categories
    .command("delete")
    .description("Delete a variant category")
    .argument("<product-id>", "Product ID")
    .argument("<category-id>", "Category ID")
    .action(async (productId: string, categoryId: string) => {
      try {
        const client = createClient();
        await client.delete(
          `products/${productId}/variant_categories/${categoryId}`,
        );
        printSuccess("Category deleted.");
      } catch (err) {
        handleError(err);
      }
    });

  // --- Variants within categories ---

  variants
    .command("list")
    .description("List variants in a category")
    .argument("<product-id>", "Product ID")
    .argument("<category-id>", "Category ID")
    .option("--json", "Output as JSON")
    .action(
      async (
        productId: string,
        categoryId: string,
        opts: { json?: boolean },
      ) => {
        try {
          const client = createClient();
          const data = await client.get<{
            success: boolean;
            variants: Variant[];
          }>(
            `products/${productId}/variant_categories/${categoryId}/variants`,
          );

          if (opts.json) {
            printJson(data.variants);
            return;
          }

          printHeader("Variants");
          if (data.variants.length === 0) {
            console.log(chalk.dim("  No variants found."));
            return;
          }

          printTable(
            ["Name", "Price Diff", "Max Qty", "ID"],
            data.variants.map((v) => [
              v.name,
              `${v.price_difference_cents >= 0 ? "+" : ""}$${(v.price_difference_cents / 100).toFixed(2)}`,
              v.max_purchase_count ?? "∞",
              v.id,
            ]),
          );
        } catch (err) {
          handleError(err);
        }
      },
    );

  variants
    .command("create")
    .description("Create a variant")
    .argument("<product-id>", "Product ID")
    .argument("<category-id>", "Category ID")
    .requiredOption("--name <name>", "Variant name")
    .requiredOption(
      "--price-diff <cents>",
      "Price difference in cents",
    )
    .option("--max-purchases <count>", "Max purchase count")
    .action(
      async (
        productId: string,
        categoryId: string,
        opts: { name: string; priceDiff: string; maxPurchases?: string },
      ) => {
        try {
          const client = createClient();
          const data = await client.post<{
            success: boolean;
            variant: Variant;
          }>(
            `products/${productId}/variant_categories/${categoryId}/variants`,
            {
              name: opts.name,
              price_difference_cents: opts.priceDiff,
              max_purchase_count: opts.maxPurchases,
            },
          );
          printSuccess(
            `Created variant "${data.variant.name}" (ID: ${data.variant.id}).`,
          );
        } catch (err) {
          handleError(err);
        }
      },
    );

  variants
    .command("update")
    .description("Update a variant")
    .argument("<product-id>", "Product ID")
    .argument("<category-id>", "Category ID")
    .argument("<variant-id>", "Variant ID")
    .option("--name <name>", "New name")
    .option("--price-diff <cents>", "New price difference in cents")
    .option("--max-purchases <count>", "Max purchase count")
    .action(
      async (
        productId: string,
        categoryId: string,
        variantId: string,
        opts: {
          name?: string;
          priceDiff?: string;
          maxPurchases?: string;
        },
      ) => {
        try {
          const client = createClient();
          await client.put(
            `products/${productId}/variant_categories/${categoryId}/variants/${variantId}`,
            {
              name: opts.name,
              price_difference_cents: opts.priceDiff,
              max_purchase_count: opts.maxPurchases,
            },
          );
          printSuccess("Variant updated.");
        } catch (err) {
          handleError(err);
        }
      },
    );

  variants
    .command("delete")
    .description("Delete a variant")
    .argument("<product-id>", "Product ID")
    .argument("<category-id>", "Category ID")
    .argument("<variant-id>", "Variant ID")
    .action(
      async (
        productId: string,
        categoryId: string,
        variantId: string,
      ) => {
        try {
          const client = createClient();
          await client.delete(
            `products/${productId}/variant_categories/${categoryId}/variants/${variantId}`,
          );
          printSuccess("Variant deleted.");
        } catch (err) {
          handleError(err);
        }
      },
    );
}
