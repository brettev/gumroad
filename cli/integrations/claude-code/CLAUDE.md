# Gumroad Integration

This project uses the Gumroad API via the `gumroad` CLI and MCP server.

## MCP Tools Available
When connected via MCP, you have direct access to these Gumroad operations:

### Products
- `gumroad_products_list` — List all products with prices, status, and sales counts
- `gumroad_products_view` — Get detailed info for a specific product
- `gumroad_products_enable` / `gumroad_products_disable` — Publish/unpublish
- `gumroad_products_delete` — Permanently delete a product

### Sales
- `gumroad_sales_list` — Query sales with date/email/product filters (auto-paginates)
- `gumroad_sales_view` — Get full details on a single sale
- `gumroad_sales_refund` — Full or partial refund
- `gumroad_sales_ship` — Mark as shipped with optional tracking URL
- `gumroad_sales_receipt` — Resend purchase receipt

### Licenses
- `gumroad_licenses_verify` — Verify a license key (no auth required)
- `gumroad_licenses_enable` / `gumroad_licenses_disable` — Toggle license
- `gumroad_licenses_rotate` — Generate a new key, invalidate old one

### Subscriptions & Payouts
- `gumroad_subscribers_list` / `gumroad_subscribers_view` — View subscribers
- `gumroad_payouts_list` / `gumroad_payouts_upcoming` — Payout history

### Offers & Webhooks
- `gumroad_offers_list` / `gumroad_offers_create` — Discount codes
- `gumroad_webhooks_list` / `gumroad_webhooks_create` — Webhook subscriptions

### Dashboard
- `gumroad_status` — At-a-glance summary: products, today's/week's/month's revenue, upcoming payouts

## Domain Knowledge
- Monetary values from the API are in **cents** — divide by 100 for display
- Product IDs are base64-encoded strings (e.g., `A-m3CDDC5dlrSdKZp0RFhA==`)
- Sales pagination uses `page_key` cursors, not page numbers
- License verification (`/licenses/verify`) does NOT require auth; all other endpoints do
- Subscription statuses: `alive`, `pending_cancellation`, `pending_failure`, `failed_payment`, `cancelled`, `fixed_subscription_period_ended`

## CLI Fallback
If MCP isn't connected, shell out to the CLI:
```bash
gumroad status                              # Revenue dashboard
gumroad sales list --after 2024-01-01 --json # Sales as JSON
gumroad products list --json                 # All products
gumroad licenses verify <product-id> <key>   # Verify license
```
All commands support `--json` for machine-readable output.
