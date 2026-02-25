# gumroad

AI-native CLI for Gumroad — sell stuff and see what sticks.

A complete command-line interface for the Gumroad API, with a built-in [MCP server](https://modelcontextprotocol.io) for AI agent integration, natural language queries, and one-command setup for every major AI coding tool.

## Install

```bash
npm install -g gumroad-cli
```

## Quick Start

```bash
# Log in (opens browser — one click)
gumroad auth login

# See how you're doing
gumroad status

# Browse your products
gumroad products list

# Watch sales roll in
gumroad watch

# Ask questions in plain English
gumroad ai "how much did I make this week?"
```

## What's Inside

### Full API Coverage
Every Gumroad API v2 endpoint, mapped to intuitive subcommands:

| Command | Operations |
|---------|-----------|
| `gumroad products` | `list` `view` `enable` `disable` `delete` |
| `gumroad sales` | `list` `view` `refund` `ship` `receipt` |
| `gumroad licenses` | `verify` `enable` `disable` `decrement` `rotate` |
| `gumroad subscribers` | `list` `view` |
| `gumroad payouts` | `list` `view` `upcoming` |
| `gumroad offers` | `list` `view` `create` `update` `delete` |
| `gumroad webhooks` | `list` `create` `delete` |
| `gumroad variants` | `categories` `list` `create` `update` `delete` |
| `gumroad fields` | `list` `create` `update` `delete` |

### Power-User Features

- **`gumroad status`** — At-a-glance dashboard: today's sales, week's revenue, upcoming payouts
- **`gumroad watch`** — Live-tail new sales in real time with a pretty terminal UI
- **`gumroad open`** — Jump to any Gumroad page (`dashboard`, `products`, `analytics`, etc.)
- **`gumroad ai`** — Natural language queries powered by Claude or GPT ("who's my biggest customer?")
- **`gumroad ping`** — Check all your webhook subscriptions at once

### Every Command Supports
- `--json` flag for machine-readable output (pipe to `jq`, parse in scripts)
- Auto-pagination (no manual page iteration)
- Multi-account profiles (`--profile work`, `gumroad auth switch personal`)

## Authentication

Login opens your browser — click "Authorize" and you're done:

```bash
gumroad auth login
```

For CI/automation, you can also pass a token directly:

```bash
gumroad auth login <access-token>
```

## MCP Server

The CLI includes a built-in Model Context Protocol server, making Gumroad a first-class data source for AI agents.

```bash
gumroad mcp
```

This exposes 24 tools covering every API operation, plus resources for product catalog and user profile. Any MCP-compatible client (Claude Desktop, Cursor, Cline, etc.) can call these directly.

**Example MCP config:**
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

### MCP Tools

| Tool | What it does |
|------|-------------|
| `gumroad_products_list` | List all products |
| `gumroad_sales_list` | Query sales with date/email/product filters |
| `gumroad_licenses_verify` | Verify a license key |
| `gumroad_status` | Revenue summary dashboard |
| `gumroad_sales_refund` | Refund a sale |
| `gumroad_offers_create` | Create discount codes |
| `gumroad_webhooks_create` | Subscribe to events |
| ...and 17 more | Full API coverage |

## AI Tool Integrations

One command to set up Gumroad in your AI coding tool of choice:

```bash
gumroad setup cursor          # MCP config + rules + skill
gumroad setup claude-code     # CLAUDE.md + rules + MCP config
gumroad setup claude-desktop  # claude_desktop_config.json
gumroad setup copilot         # AGENTS.md
gumroad setup windsurf        # .windsurfrules
gumroad setup cline           # .clinerules/gumroad.md
gumroad setup all             # Everything
```

Each integration includes:
- MCP server configuration (where applicable)
- Domain-specific rules (cents-to-dollars, pagination quirks, auth requirements)
- Available tools and their descriptions
- CLI fallback commands for when MCP isn't connected

Pre-built files are also available in `integrations/` for manual installation.

## Natural Language Mode

Ask questions about your store in plain English:

```bash
# Configure your AI provider
gumroad auth ai anthropic sk-ant-...
# or
gumroad auth ai openai sk-...

# Ask away
gumroad ai "what products sold the most this month?"
gumroad ai "any refunds today?"
gumroad ai "show me subscribers who have been with me over 6 months"
```

## Shell Completions

```bash
# Bash
gumroad completions bash >> ~/.bashrc

# Zsh
gumroad completions zsh >> ~/.zshrc

# Fish
gumroad completions fish > ~/.config/fish/completions/gumroad.fish
```

## Configuration

Credentials are stored at `~/.config/gumroad/config.json` (XDG-compliant).

```bash
# Multi-account support
gumroad auth login --profile work
gumroad auth login --profile personal
gumroad auth switch work
gumroad auth status

# AI provider
gumroad auth ai anthropic <key>
```

## Development

```bash
git clone https://github.com/brettev/gumroad-cli
cd gumroad-cli
npm install
npm run build
node dist/index.js --help
```

## License

MIT
