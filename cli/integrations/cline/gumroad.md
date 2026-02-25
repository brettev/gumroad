# Gumroad Integration

## MCP Server
The gumroad CLI includes an MCP server. Configure in your MCP settings:
```json
{
  "gumroad": {
    "command": "npx",
    "args": ["-y", "gumroad-cli", "mcp"]
  }
}
```

## CLI Commands
All commands support `--json` for machine output:
- `gumroad status` — Revenue dashboard (today/week/month)
- `gumroad products list --json` — All products
- `gumroad sales list --after 2024-01-01 --json` — Query sales
- `gumroad licenses verify <product-id> <key>` — Verify license
- `gumroad offers create <product-id> --name CODE --amount-off 500` — Discount codes
- `gumroad webhooks create --resource sale --url URL` — Event subscriptions

## Domain Knowledge
- Monetary values in cents (1000 = $10.00)
- Product IDs are base64-encoded strings
- License verification is unauthenticated; all other endpoints require auth
- Sales pagination uses cursor-based `page_key` (auto-handled by CLI)
- Subscription statuses: alive, pending_cancellation, pending_failure, failed_payment, cancelled
