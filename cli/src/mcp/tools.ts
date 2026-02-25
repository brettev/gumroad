import type { GumroadClient } from "../client.js";

interface McpTool {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, { type: string; description: string }>;
    required?: string[];
  };
}

export function getMcpTools(): McpTool[] {
  return [
    {
      name: "gumroad_user",
      description: "Get the authenticated Gumroad user's profile information",
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "gumroad_products_list",
      description: "List all products for the authenticated user. Returns product names, prices, sales counts, and IDs.",
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "gumroad_products_view",
      description: "Get detailed information about a specific product",
      inputSchema: {
        type: "object",
        properties: {
          product_id: { type: "string", description: "The product ID (base64-encoded string)" },
        },
        required: ["product_id"],
      },
    },
    {
      name: "gumroad_products_enable",
      description: "Publish/enable a product so it's visible to buyers",
      inputSchema: {
        type: "object",
        properties: {
          product_id: { type: "string", description: "The product ID" },
        },
        required: ["product_id"],
      },
    },
    {
      name: "gumroad_products_disable",
      description: "Unpublish/disable a product so it's hidden from buyers",
      inputSchema: {
        type: "object",
        properties: {
          product_id: { type: "string", description: "The product ID" },
        },
        required: ["product_id"],
      },
    },
    {
      name: "gumroad_products_delete",
      description: "Permanently delete a product. This cannot be undone.",
      inputSchema: {
        type: "object",
        properties: {
          product_id: { type: "string", description: "The product ID" },
        },
        required: ["product_id"],
      },
    },
    {
      name: "gumroad_sales_list",
      description: "List sales with optional date, product, and email filters. Monetary values are in cents. Auto-paginates to return all results.",
      inputSchema: {
        type: "object",
        properties: {
          after: { type: "string", description: "Only return sales after this date (YYYY-MM-DD)" },
          before: { type: "string", description: "Only return sales before this date (YYYY-MM-DD)" },
          product_id: { type: "string", description: "Filter by product ID" },
          email: { type: "string", description: "Filter by buyer email" },
        },
      },
    },
    {
      name: "gumroad_sales_view",
      description: "Get detailed information about a specific sale",
      inputSchema: {
        type: "object",
        properties: {
          sale_id: { type: "string", description: "The sale ID" },
        },
        required: ["sale_id"],
      },
    },
    {
      name: "gumroad_sales_refund",
      description: "Refund a sale. Optionally specify amount_cents for partial refund.",
      inputSchema: {
        type: "object",
        properties: {
          sale_id: { type: "string", description: "The sale ID" },
          amount_cents: { type: "string", description: "Partial refund amount in cents (omit for full refund)" },
        },
        required: ["sale_id"],
      },
    },
    {
      name: "gumroad_sales_ship",
      description: "Mark a physical product sale as shipped",
      inputSchema: {
        type: "object",
        properties: {
          sale_id: { type: "string", description: "The sale ID" },
          tracking_url: { type: "string", description: "Optional tracking URL" },
        },
        required: ["sale_id"],
      },
    },
    {
      name: "gumroad_sales_receipt",
      description: "Resend the purchase receipt email to the buyer",
      inputSchema: {
        type: "object",
        properties: {
          sale_id: { type: "string", description: "The sale ID" },
        },
        required: ["sale_id"],
      },
    },
    {
      name: "gumroad_subscribers_list",
      description: "List all active subscribers for a product",
      inputSchema: {
        type: "object",
        properties: {
          product_id: { type: "string", description: "The product ID" },
          email: { type: "string", description: "Filter by subscriber email" },
        },
        required: ["product_id"],
      },
    },
    {
      name: "gumroad_subscribers_view",
      description: "Get detailed information about a subscriber",
      inputSchema: {
        type: "object",
        properties: {
          subscriber_id: { type: "string", description: "The subscriber ID" },
        },
        required: ["subscriber_id"],
      },
    },
    {
      name: "gumroad_licenses_verify",
      description: "Verify a license key is valid for a product. Returns purchase details.",
      inputSchema: {
        type: "object",
        properties: {
          product_id: { type: "string", description: "The product ID" },
          license_key: { type: "string", description: "The license key to verify" },
          increment_uses_count: { type: "string", description: "Set to 'false' to not increment uses count" },
        },
        required: ["product_id", "license_key"],
      },
    },
    {
      name: "gumroad_licenses_enable",
      description: "Enable a previously disabled license key",
      inputSchema: {
        type: "object",
        properties: {
          product_id: { type: "string", description: "The product ID" },
          license_key: { type: "string", description: "The license key" },
        },
        required: ["product_id", "license_key"],
      },
    },
    {
      name: "gumroad_licenses_disable",
      description: "Disable a license key so it no longer validates",
      inputSchema: {
        type: "object",
        properties: {
          product_id: { type: "string", description: "The product ID" },
          license_key: { type: "string", description: "The license key" },
        },
        required: ["product_id", "license_key"],
      },
    },
    {
      name: "gumroad_licenses_rotate",
      description: "Rotate a license key. Generates a new key; the old one becomes invalid.",
      inputSchema: {
        type: "object",
        properties: {
          product_id: { type: "string", description: "The product ID" },
          license_key: { type: "string", description: "The current license key" },
        },
        required: ["product_id", "license_key"],
      },
    },
    {
      name: "gumroad_payouts_list",
      description: "List payout history with optional date filters",
      inputSchema: {
        type: "object",
        properties: {
          after: { type: "string", description: "Only payouts after this date (YYYY-MM-DD)" },
          before: { type: "string", description: "Only payouts before this date (YYYY-MM-DD)" },
        },
      },
    },
    {
      name: "gumroad_payouts_upcoming",
      description: "View upcoming payouts (up to 2 at a time)",
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "gumroad_offers_list",
      description: "List offer/discount codes for a product",
      inputSchema: {
        type: "object",
        properties: {
          product_id: { type: "string", description: "The product ID" },
        },
        required: ["product_id"],
      },
    },
    {
      name: "gumroad_offers_create",
      description: "Create a discount/offer code for a product",
      inputSchema: {
        type: "object",
        properties: {
          product_id: { type: "string", description: "The product ID" },
          name: { type: "string", description: "Coupon code (e.g., SUMMER25)" },
          amount_off: { type: "string", description: "Discount amount" },
          offer_type: { type: "string", description: "'cents' or 'percent' (default: cents)" },
          max_purchase_count: { type: "string", description: "Max uses (optional)" },
        },
        required: ["product_id", "name", "amount_off"],
      },
    },
    {
      name: "gumroad_webhooks_list",
      description: "List active webhook subscriptions for a resource type",
      inputSchema: {
        type: "object",
        properties: {
          resource_name: { type: "string", description: "Resource: sale, refund, dispute, dispute_won, cancellation, subscription_updated, subscription_ended, subscription_restarted" },
        },
        required: ["resource_name"],
      },
    },
    {
      name: "gumroad_webhooks_create",
      description: "Subscribe to webhook events for a resource type",
      inputSchema: {
        type: "object",
        properties: {
          resource_name: { type: "string", description: "Resource type to subscribe to" },
          post_url: { type: "string", description: "URL to receive webhook POST requests" },
        },
        required: ["resource_name", "post_url"],
      },
    },
    {
      name: "gumroad_status",
      description: "Get an at-a-glance summary: user info, product count, recent sales, revenue for today/week/month, and upcoming payouts",
      inputSchema: { type: "object", properties: {} },
    },
  ];
}

export async function executeTool(
  client: GumroadClient,
  name: string,
  args: Record<string, string>,
): Promise<{ content: { type: "text"; text: string }[] }> {
  try {
    const result = await executeToolInner(client, name, args);
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return {
      content: [{ type: "text", text: JSON.stringify({ error: message }) }],
    };
  }
}

async function executeToolInner(
  client: GumroadClient,
  name: string,
  args: Record<string, string>,
): Promise<unknown> {
  switch (name) {
    case "gumroad_user":
      return (await client.getAny("user")).user;

    case "gumroad_products_list":
      return (await client.getAny("products")).products;

    case "gumroad_products_view":
      return (await client.getAny(`products/${args.product_id}`)).product;

    case "gumroad_products_enable":
      return (await client.putAny(`products/${args.product_id}/enable`)).product;

    case "gumroad_products_disable":
      return (await client.putAny(`products/${args.product_id}/disable`)).product;

    case "gumroad_products_delete":
      return await client.deleteAny(`products/${args.product_id}`);

    case "gumroad_sales_list": {
      const allSales: unknown[] = [];
      for await (const page of client.paginate("sales", {
        after: args.after,
        before: args.before,
        product_id: args.product_id,
        email: args.email,
      })) {
        allSales.push(...(page.sales as unknown[] || []));
      }
      return allSales;
    }

    case "gumroad_sales_view":
      return (await client.getAny(`sales/${args.sale_id}`)).sale;

    case "gumroad_sales_refund":
      return await client.putAny(`sales/${args.sale_id}/refund`, {
        amount_cents: args.amount_cents,
      });

    case "gumroad_sales_ship":
      return await client.putAny(`sales/${args.sale_id}/mark_as_shipped`, {
        tracking_url: args.tracking_url,
      });

    case "gumroad_sales_receipt":
      return await client.postAny(`sales/${args.sale_id}/resend_receipt`);

    case "gumroad_subscribers_list": {
      const allSubs: unknown[] = [];
      for await (const page of client.paginate(
        `products/${args.product_id}/subscribers`,
        { email: args.email, paginated: "true" },
      )) {
        allSubs.push(...(page.subscribers as unknown[] || []));
      }
      return allSubs;
    }

    case "gumroad_subscribers_view":
      return (await client.getAny(`subscribers/${args.subscriber_id}`)).subscriber;

    case "gumroad_licenses_verify":
      return await client.postAny("licenses/verify", {
        product_id: args.product_id,
        license_key: args.license_key,
        increment_uses_count: args.increment_uses_count,
      });

    case "gumroad_licenses_enable":
      return await client.putAny("licenses/enable", {
        product_id: args.product_id,
        license_key: args.license_key,
      });

    case "gumroad_licenses_disable":
      return await client.putAny("licenses/disable", {
        product_id: args.product_id,
        license_key: args.license_key,
      });

    case "gumroad_licenses_rotate":
      return await client.putAny("licenses/rotate", {
        product_id: args.product_id,
        license_key: args.license_key,
      });

    case "gumroad_payouts_list": {
      const allPayouts: unknown[] = [];
      for await (const page of client.paginate("payouts", {
        after: args.after,
        before: args.before,
      })) {
        allPayouts.push(...(page.payouts as unknown[] || []));
      }
      return allPayouts;
    }

    case "gumroad_payouts_upcoming":
      return (await client.getAny("payouts/upcoming")).payouts;

    case "gumroad_offers_list":
      return (await client.getAny(`products/${args.product_id}/offer_codes`)).offer_codes;

    case "gumroad_offers_create":
      return await client.postAny(`products/${args.product_id}/offer_codes`, {
        name: args.name,
        amount_off: args.amount_off,
        offer_type: args.offer_type,
        max_purchase_count: args.max_purchase_count,
      });

    case "gumroad_webhooks_list":
      return (await client.getAny("resource_subscriptions", { resource_name: args.resource_name })).resource_subscriptions;

    case "gumroad_webhooks_create":
      return await client.putAny("resource_subscriptions", {
        resource_name: args.resource_name,
        post_url: args.post_url,
      });

    case "gumroad_status": {
      const today = new Date().toISOString().split("T")[0];
      const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0];
      const [user, products, sales, payouts] = await Promise.all([
        client.getAny("user"),
        client.getAny("products"),
        client.getAny("sales", { after: thirtyDaysAgo }),
        client.getAny("payouts/upcoming").catch(() => ({ payouts: [] })),
      ]);
      const salesArr = (sales.sales as { created_at: string; price: number }[]) || [];
      const todaySales = salesArr.filter((s) => s.created_at.startsWith(today));
      const productArr = (products.products as { published: boolean }[]) || [];
      return {
        user: user.user,
        products: {
          total: productArr.length,
          published: productArr.filter((p) => p.published).length,
        },
        today: {
          sales: todaySales.length,
          revenue_cents: todaySales.reduce((s, x) => s + x.price, 0),
        },
        month: {
          sales: salesArr.length,
          revenue_cents: salesArr.reduce((s, x) => s + x.price, 0),
        },
        upcoming_payouts: payouts.payouts,
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
