import { Command } from "commander";
import { handleError } from "../utils/errors.js";
import { printSuccess } from "../output.js";

const URLS: Record<string, string> = {
  dashboard: "https://gumroad.com/dashboard",
  products: "https://gumroad.com/products",
  sales: "https://gumroad.com/customers/sales",
  customers: "https://gumroad.com/customers",
  analytics: "https://gumroad.com/analytics",
  payouts: "https://gumroad.com/payouts",
  emails: "https://gumroad.com/emails",
  workflows: "https://gumroad.com/workflows",
  settings: "https://gumroad.com/settings",
  api: "https://app.gumroad.com/api",
  discover: "https://gumroad.com/discover",
};

export function registerOpenCommand(program: Command): void {
  program
    .command("open")
    .description("Open Gumroad pages in your browser")
    .argument(
      "[page]",
      `Page to open: ${Object.keys(URLS).join(", ")}`,
      "dashboard",
    )
    .argument("[id]", "Optional ID (for product/sale pages)")
    .action(async (page: string, id?: string) => {
      try {
        const openModule = await import("open");
        const openFn = openModule.default;

        let url: string;

        if (page === "product" && id) {
          url = `https://gumroad.com/products/${id}/edit`;
        } else if (page === "sale" && id) {
          url = `https://gumroad.com/customers/sales/${id}`;
        } else {
          url = URLS[page] || URLS["dashboard"];
        }

        await openFn(url);
        printSuccess(`Opened ${url}`);
      } catch (err) {
        handleError(err);
      }
    });
}
