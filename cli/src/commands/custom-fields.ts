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

interface CustomField {
  name: string;
  required: string;
}

export function registerCustomFieldsCommand(program: Command): void {
  const fields = program
    .command("fields")
    .description("Manage product custom fields");

  fields
    .command("list")
    .description("List custom fields for a product")
    .argument("<product-id>", "Product ID")
    .option("--json", "Output as JSON")
    .action(async (productId: string, opts: { json?: boolean }) => {
      try {
        const client = createClient();
        const data = await client.get<{
          success: boolean;
          custom_fields: CustomField[];
        }>(`products/${productId}/custom_fields`);

        if (opts.json) {
          printJson(data.custom_fields);
          return;
        }

        printHeader("Custom Fields");
        if (data.custom_fields.length === 0) {
          console.log(chalk.dim("  No custom fields found."));
          return;
        }

        printTable(
          ["Name", "Required"],
          data.custom_fields.map((f) => [
            f.name,
            f.required === "true" ? chalk.green("Yes") : "No",
          ]),
        );
      } catch (err) {
        handleError(err);
      }
    });

  fields
    .command("create")
    .description("Create a custom field")
    .argument("<product-id>", "Product ID")
    .requiredOption("--name <name>", "Field name")
    .option("--required", "Make field required")
    .action(
      async (
        productId: string,
        opts: { name: string; required?: boolean },
      ) => {
        try {
          const client = createClient();
          await client.post(`products/${productId}/custom_fields`, {
            name: opts.name,
            required: opts.required ? "true" : "false",
          });
          printSuccess(`Created custom field "${opts.name}".`);
        } catch (err) {
          handleError(err);
        }
      },
    );

  fields
    .command("update")
    .description("Update a custom field")
    .argument("<product-id>", "Product ID")
    .requiredOption("--name <name>", "Field name")
    .option("--required", "Make field required")
    .option("--no-required", "Make field optional")
    .action(
      async (
        productId: string,
        opts: { name: string; required?: boolean },
      ) => {
        try {
          const client = createClient();
          await client.put(
            `products/${productId}/custom_fields/${encodeURIComponent(opts.name)}`,
            {
              name: opts.name,
              required: opts.required ? "true" : "false",
            },
          );
          printSuccess(`Updated custom field "${opts.name}".`);
        } catch (err) {
          handleError(err);
        }
      },
    );

  fields
    .command("delete")
    .description("Delete a custom field")
    .argument("<product-id>", "Product ID")
    .requiredOption("--name <name>", "Field name to delete")
    .action(async (productId: string, opts: { name: string }) => {
      try {
        const client = createClient();
        await client.delete(
          `products/${productId}/custom_fields/${encodeURIComponent(opts.name)}`,
        );
        printSuccess(`Deleted custom field "${opts.name}".`);
      } catch (err) {
        handleError(err);
      }
    });
}
