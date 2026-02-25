import { Command } from "commander";
import { createClient } from "../client.js";
import {
  printJson,
  printHeader,
  printKeyValue,
  printSuccess,
  formatCents,
  formatDateTime,
} from "../output.js";
import { handleError } from "../utils/errors.js";

interface LicenseResponse {
  success: boolean;
  uses: number;
  purchase: {
    seller_id: string;
    product_id: string;
    product_name: string;
    email: string;
    price: number;
    currency: string;
    quantity: number;
    sale_id: string;
    sale_timestamp: string;
    license_key: string;
    refunded: boolean;
    disputed: boolean;
    subscription_id?: string;
    recurrence?: string;
    chargebacked?: boolean;
    subscription_ended_at?: string | null;
    subscription_cancelled_at?: string | null;
    subscription_failed_at?: string | null;
  };
}

export function registerLicensesCommand(program: Command): void {
  const licenses = program
    .command("licenses")
    .description("Manage license keys");

  licenses
    .command("verify")
    .description("Verify a license key")
    .argument("<product-id>", "Product ID")
    .argument("<license-key>", "License key")
    .option("--no-increment", "Don't increment uses count")
    .option("--json", "Output as JSON")
    .action(
      async (
        productId: string,
        licenseKey: string,
        opts: { increment?: boolean; json?: boolean },
      ) => {
        try {
          const client = createClient();
          const data = await client.post<LicenseResponse>(
            "licenses/verify",
            {
              product_id: productId,
              license_key: licenseKey,
              increment_uses_count:
                opts.increment === false ? "false" : "true",
            },
          );

          if (opts.json) {
            printJson(data);
            return;
          }

          const p = data.purchase;
          printHeader("License Valid ✓");
          printKeyValue([
            ["Product", p.product_name],
            ["Key", p.license_key],
            ["Uses", String(data.uses)],
            ["Buyer", p.email],
            ["Price", formatCents(p.price)],
            ["Date", formatDateTime(p.sale_timestamp)],
            ["Refunded", p.refunded ? "Yes" : "No"],
            ["Subscription", p.recurrence || "—"],
          ]);
        } catch (err) {
          handleError(err);
        }
      },
    );

  licenses
    .command("enable")
    .description("Enable a license key")
    .argument("<product-id>", "Product ID")
    .argument("<license-key>", "License key")
    .action(async (productId: string, licenseKey: string) => {
      try {
        const client = createClient();
        await client.put("licenses/enable", {
          product_id: productId,
          license_key: licenseKey,
        });
        printSuccess("License enabled.");
      } catch (err) {
        handleError(err);
      }
    });

  licenses
    .command("disable")
    .description("Disable a license key")
    .argument("<product-id>", "Product ID")
    .argument("<license-key>", "License key")
    .action(async (productId: string, licenseKey: string) => {
      try {
        const client = createClient();
        await client.put("licenses/disable", {
          product_id: productId,
          license_key: licenseKey,
        });
        printSuccess("License disabled.");
      } catch (err) {
        handleError(err);
      }
    });

  licenses
    .command("decrement")
    .description("Decrement the uses count of a license")
    .argument("<product-id>", "Product ID")
    .argument("<license-key>", "License key")
    .action(async (productId: string, licenseKey: string) => {
      try {
        const client = createClient();
        const data = await client.put<LicenseResponse>(
          "licenses/decrement_uses_count",
          { product_id: productId, license_key: licenseKey },
        );
        printSuccess(`Uses decremented. Current uses: ${data.uses}`);
      } catch (err) {
        handleError(err);
      }
    });

  licenses
    .command("rotate")
    .description("Rotate a license key (old key becomes invalid)")
    .argument("<product-id>", "Product ID")
    .argument("<license-key>", "Current license key")
    .action(async (productId: string, licenseKey: string) => {
      try {
        const client = createClient();
        const data = await client.put<LicenseResponse>("licenses/rotate", {
          product_id: productId,
          license_key: licenseKey,
        });
        printSuccess(
          `License rotated. New key: ${data.purchase.license_key}`,
        );
      } catch (err) {
        handleError(err);
      }
    });
}
