import type { GumroadClient } from "../client.js";

interface McpResource {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
}

export function getMcpResources(): McpResource[] {
  return [
    {
      uri: "gumroad://user/profile",
      name: "Gumroad User Profile",
      description:
        "The authenticated user's profile: name, email, bio, and URL",
      mimeType: "application/json",
    },
    {
      uri: "gumroad://products",
      name: "Product Catalog",
      description:
        "All products with IDs, names, prices, status, and sales counts",
      mimeType: "application/json",
    },
    {
      uri: "gumroad://payouts/upcoming",
      name: "Upcoming Payouts",
      description: "Upcoming payout amounts, dates, and processors",
      mimeType: "application/json",
    },
  ];
}

export async function readResource(
  client: GumroadClient,
  uri: string,
): Promise<{ contents: { uri: string; mimeType: string; text: string }[] }> {
  let data: unknown;

  switch (uri) {
    case "gumroad://user/profile":
      data = (await client.getAny("user")).user;
      break;

    case "gumroad://products":
      data = (await client.getAny("products")).products;
      break;

    case "gumroad://payouts/upcoming":
      data = (await client.getAny("payouts/upcoming")).payouts;
      break;

    default:
      throw new Error(`Unknown resource: ${uri}`);
  }

  return {
    contents: [
      {
        uri,
        mimeType: "application/json",
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}
