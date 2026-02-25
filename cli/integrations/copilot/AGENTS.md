# Gumroad CLI Integration

## Tools
This project uses the `gumroad` CLI for Gumroad API operations.
An MCP server is available via `gumroad mcp` for direct tool integration.

## Available Commands
| Command | Description |
|---------|-------------|
| `gumroad status` | Revenue dashboard (today/week/month) |
| `gumroad products list --json` | List all products as JSON |
| `gumroad sales list --after YYYY-MM-DD --json` | Query sales with filters |
| `gumroad sales refund <id>` | Refund a sale |
| `gumroad licenses verify <product-id> <key>` | Verify license key |
| `gumroad subscribers list <product-id> --json` | List subscribers |
| `gumroad payouts upcoming --json` | View upcoming payouts |
| `gumroad offers create <product-id> --name CODE --amount-off 500` | Create discount |
| `gumroad webhooks create --resource sale --url URL` | Subscribe to events |
| `gumroad open dashboard` | Open Gumroad in browser |

## MCP Server
Start with `gumroad mcp` (stdio transport). Provides 24 tools covering all Gumroad API operations.

## API Notes
- Monetary values are in cents (1000 = $10.00)
- Product IDs are base64-encoded strings
- License verification does not require authentication
- Sales are paginated via `page_key` cursors (auto-handled by CLI)
- All commands support `--json` for machine-readable output
