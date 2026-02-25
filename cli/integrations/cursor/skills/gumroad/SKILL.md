# Gumroad CLI & MCP Integration

## What This Skill Does
Provides guidance for integrating with the Gumroad API using the `gumroad` CLI tool and its built-in MCP server.

## When To Use
- Building features that interact with Gumroad products, sales, licenses, or payouts
- Setting up webhook integrations for Gumroad events
- Managing offer codes or product variants programmatically
- Querying sales data or revenue metrics

## MCP Server
The CLI includes a built-in MCP server. Start it with `gumroad mcp` or configure it:
```json
{
  "mcpServers": {
    "gumroad": {
      "command": "npx",
      "args": ["-y", "gumroad-cli", "mcp"]
    }
  }
}
```

## Key MCP Tools
| Tool | Description |
|------|-------------|
| `gumroad_products_list` | List all products with prices, status, sales counts |
| `gumroad_products_view` | Get detailed product info by ID |
| `gumroad_sales_list` | Query sales with date/email/product filters |
| `gumroad_sales_refund` | Refund a sale (full or partial) |
| `gumroad_licenses_verify` | Verify a license key is valid |
| `gumroad_subscribers_list` | List active subscribers for a product |
| `gumroad_payouts_upcoming` | View upcoming payout amounts |
| `gumroad_offers_create` | Create discount/offer codes |
| `gumroad_webhooks_create` | Subscribe to Gumroad events |
| `gumroad_status` | Revenue summary (today/week/month) |

## Domain Rules
- Monetary values from the API are in **cents** (divide by 100 for dollars)
- Product IDs are base64-encoded strings
- Sales use cursor-based pagination (`page_key`), auto-handled by CLI and MCP tools
- License verification does NOT require authentication
- Use `--json` flag on CLI commands for machine-readable output
