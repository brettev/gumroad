import { Command } from "commander";
import chalk from "chalk";
import { createClient } from "../client.js";
import {
  printJson,
  printTable,
  printHeader,
  printKeyValue,
  printSuccess,
} from "../output.js";
import { handleError } from "../utils/errors.js";

interface OfferCode {
  id: string;
  name: string;
  amount_cents?: number;
  percent_off?: number;
  max_purchase_count: number | null;
  universal: boolean;
  times_used: number;
}

export function registerOffersCommand(program: Command): void {
  const offers = program
    .command("offers")
    .description("Manage product offer codes");

  offers
    .command("list")
    .description("List offer codes for a product")
    .argument("<product-id>", "Product ID")
    .option("--json", "Output as JSON")
    .action(async (productId: string, opts: { json?: boolean }) => {
      try {
        const client = createClient();
        const data = await client.get<{
          success: boolean;
          offer_codes: OfferCode[];
        }>(`products/${productId}/offer_codes`);

        if (opts.json) {
          printJson(data.offer_codes);
          return;
        }

        printHeader("Offer Codes");
        if (data.offer_codes.length === 0) {
          console.log(chalk.dim("  No offer codes found."));
          return;
        }

        printTable(
          ["Code", "Discount", "Used", "Max Uses", "Universal", "ID"],
          data.offer_codes.map((o) => [
            o.name,
            o.percent_off
              ? `${o.percent_off}%`
              : `$${((o.amount_cents ?? 0) / 100).toFixed(2)}`,
            o.times_used,
            o.max_purchase_count ?? "∞",
            o.universal ? "Yes" : "No",
            o.id,
          ]),
        );
      } catch (err) {
        handleError(err);
      }
    });

  offers
    .command("view")
    .description("View offer code details")
    .argument("<product-id>", "Product ID")
    .argument("<offer-id>", "Offer code ID")
    .option("--json", "Output as JSON")
    .action(
      async (
        productId: string,
        offerId: string,
        opts: { json?: boolean },
      ) => {
        try {
          const client = createClient();
          const data = await client.get<{
            success: boolean;
            offer_code: OfferCode;
          }>(`products/${productId}/offer_codes/${offerId}`);

          if (opts.json) {
            printJson(data.offer_code);
            return;
          }

          const o = data.offer_code;
          printHeader(`Offer Code — ${o.name}`);
          printKeyValue([
            ["ID", o.id],
            ["Code", o.name],
            [
              "Discount",
              o.percent_off
                ? `${o.percent_off}%`
                : `$${((o.amount_cents ?? 0) / 100).toFixed(2)}`,
            ],
            ["Times used", String(o.times_used)],
            ["Max uses", o.max_purchase_count ? String(o.max_purchase_count) : "Unlimited"],
            ["Universal", o.universal ? "Yes" : "No"],
          ]);
        } catch (err) {
          handleError(err);
        }
      },
    );

  offers
    .command("create")
    .description("Create an offer code")
    .argument("<product-id>", "Product ID")
    .requiredOption("--name <code>", "Coupon code")
    .requiredOption("--amount-off <amount>", "Discount amount")
    .option("--type <type>", '"cents" or "percent"', "cents")
    .option("--max-purchases <count>", "Max number of uses")
    .option("--universal", "Apply to all products")
    .action(
      async (
        productId: string,
        opts: {
          name: string;
          amountOff: string;
          type: string;
          maxPurchases?: string;
          universal?: boolean;
        },
      ) => {
        try {
          const client = createClient();
          const data = await client.post<{
            success: boolean;
            offer_code: OfferCode;
          }>(`products/${productId}/offer_codes`, {
            name: opts.name,
            amount_off: opts.amountOff,
            offer_type: opts.type,
            max_purchase_count: opts.maxPurchases,
            universal: opts.universal ? "true" : "false",
          });
          printSuccess(
            `Created offer code "${data.offer_code.name}" (ID: ${data.offer_code.id}).`,
          );
        } catch (err) {
          handleError(err);
        }
      },
    );

  offers
    .command("update")
    .description("Update an offer code")
    .argument("<product-id>", "Product ID")
    .argument("<offer-id>", "Offer code ID")
    .option("--max-purchases <count>", "Max number of uses")
    .action(
      async (
        productId: string,
        offerId: string,
        opts: { maxPurchases?: string },
      ) => {
        try {
          const client = createClient();
          await client.put(
            `products/${productId}/offer_codes/${offerId}`,
            { max_purchase_count: opts.maxPurchases },
          );
          printSuccess("Offer code updated.");
        } catch (err) {
          handleError(err);
        }
      },
    );

  offers
    .command("delete")
    .description("Delete an offer code")
    .argument("<product-id>", "Product ID")
    .argument("<offer-id>", "Offer code ID")
    .action(async (productId: string, offerId: string) => {
      try {
        const client = createClient();
        await client.delete(
          `products/${productId}/offer_codes/${offerId}`,
        );
        printSuccess("Offer code deleted.");
      } catch (err) {
        handleError(err);
      }
    });
}
