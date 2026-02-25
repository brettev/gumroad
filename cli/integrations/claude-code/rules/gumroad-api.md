# Gumroad API Rules

When working with Gumroad data:
- All monetary values are in **cents** — divide by 100 to display dollars
- Product IDs are base64-encoded (may contain `+`, `/`, `=`)
- Sales use cursor-based pagination (`page_key`), not page numbers
- The `gumroad_sales_list` MCP tool auto-paginates; for the API directly use `next_page_key`
- License verification at `/licenses/verify` does NOT require authentication
- All other Gumroad API endpoints require an `access_token` parameter
- Webhook events: `sale`, `refund`, `dispute`, `dispute_won`, `cancellation`, `subscription_updated`, `subscription_ended`, `subscription_restarted`
- Subscription statuses: `alive`, `pending_cancellation`, `pending_failure`, `failed_payment`, `cancelled`, `fixed_subscription_period_ended`
