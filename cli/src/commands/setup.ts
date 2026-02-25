import { Command } from "commander";
import { writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import chalk from "chalk";
import { printSuccess, printInfo, printWarning } from "../output.js";
import { handleError } from "../utils/errors.js";

const MCP_CONFIG_SNIPPET = {
  gumroad: {
    command: "npx",
    args: ["-y", "gumroad-cli", "mcp"],
  },
};

const CLAUDE_MD = `# Gumroad Integration

This project uses the Gumroad API via the \`gumroad\` CLI and MCP server.

## MCP Tools Available
When connected via MCP, you have direct access to Gumroad operations:
- \`gumroad_products_list\` / \`gumroad_products_view\` — Browse and inspect products
- \`gumroad_sales_list\` / \`gumroad_sales_view\` — Query sales with date/email/product filters
- \`gumroad_licenses_verify\` / \`enable\` / \`disable\` / \`rotate\` — License management
- \`gumroad_subscribers_list\` — View active subscribers
- \`gumroad_payouts_list\` / \`gumroad_payouts_upcoming\` — Payout history
- \`gumroad_offers_list\` / \`gumroad_offers_create\` — Discount codes
- \`gumroad_webhooks_list\` / \`gumroad_webhooks_create\` — Webhook subscriptions
- \`gumroad_status\` — At-a-glance revenue summary

## Domain Knowledge
- Monetary values from the API are in **cents** — divide by 100 for display
- Product IDs are base64-encoded strings (e.g., "A-m3CDDC5dlrSdKZp0RFhA==")
- Sales pagination uses \`page_key\` cursors, not page numbers
- License verification (\`/licenses/verify\`) does NOT require auth; all other endpoints do
- Subscription statuses: alive, pending_cancellation, pending_failure, failed_payment, cancelled, fixed_subscription_period_ended

## CLI Fallback
If MCP isn't connected, shell out to the CLI:
\`\`\`bash
gumroad status                              # Revenue dashboard
gumroad sales list --after 2024-01-01 --json # Pipe JSON for parsing
gumroad products list --json                 # All products
gumroad licenses verify <product-id> <key>   # Verify license
\`\`\`
All commands support \`--json\` for machine-readable output.
`;

const CURSOR_MDC = `---
description: Gumroad API integration patterns and CLI/MCP usage
globs: ["**/gumroad/**", "**/*gumroad*"]
alwaysApply: false
---

When working with Gumroad integrations:
- Prefer MCP tools (gumroad_*) over shelling out to the CLI
- All monetary values from the API are in cents — divide by 100 for display
- Product IDs are base64-encoded strings (e.g., "A-m3CDDC5dlrSdKZp0RFhA==")
- Sales pagination uses \`page_key\` cursors, not page numbers
- The CLI auto-paginates by default; use \`--no-paginate\` for single pages
- License verification does not require auth; all other endpoints do
- Always use \`--json\` flag when parsing CLI output programmatically
- Subscription statuses: alive, pending_cancellation, pending_failure, failed_payment, cancelled
`;

const CURSOR_SKILL = `# Gumroad CLI & MCP Integration

## What This Skill Does
Provides guidance for integrating with the Gumroad API using the \`gumroad\` CLI tool and its built-in MCP server.

## When To Use
- Building features that interact with Gumroad products, sales, licenses, or payouts
- Setting up webhook integrations
- Managing offer codes or product variants programmatically

## MCP Server
The CLI includes a built-in MCP server. Start it with \`gumroad mcp\` or configure it in .cursor/mcp.json:
\`\`\`json
{
  "mcpServers": {
    "gumroad": {
      "command": "npx",
      "args": ["-y", "gumroad-cli", "mcp"]
    }
  }
}
\`\`\`

## Key Tools
| Tool | Description |
|------|-------------|
| gumroad_products_list | List all products |
| gumroad_sales_list | Query sales with filters |
| gumroad_licenses_verify | Verify a license key |
| gumroad_status | Revenue summary dashboard |

## Domain Rules
- Monetary values are in cents (divide by 100)
- Product IDs are base64-encoded
- \`--json\` flag on all CLI commands for machine output
`;

const AGENTS_MD = `# Gumroad CLI Integration

## Tools
This project uses the \`gumroad\` CLI for Gumroad API operations.
An MCP server is available via \`gumroad mcp\` for direct tool integration.

## Commands
- \`gumroad status\` — Revenue dashboard (today/week/month)
- \`gumroad products list --json\` — List all products
- \`gumroad sales list --after YYYY-MM-DD --json\` — Query sales
- \`gumroad licenses verify <product-id> <key>\` — Verify license key
- All commands support \`--json\` for machine-readable output

## API Notes
- Monetary values are in cents (1000 = $10.00)
- Product IDs are base64-encoded strings
- License verification does not require authentication
- Sales are paginated via \`page_key\` cursors (auto-handled by CLI)
`;

const WINDSURF_RULES = `# Gumroad Integration Rules

When working with Gumroad:
- Use the \`gumroad\` CLI or MCP server (gumroad_* tools) for API operations
- All monetary values from the Gumroad API are in cents — divide by 100 for display
- Product IDs are base64-encoded strings
- The CLI auto-paginates; use --json for machine-readable output
- License verification does not require authentication
- MCP server: configure with \`gumroad mcp\` command
`;

const CLINE_RULES = `# Gumroad Integration

## MCP Server
The gumroad CLI includes an MCP server. Configure in your MCP settings:
\`\`\`json
{ "gumroad": { "command": "npx", "args": ["-y", "gumroad-cli", "mcp"] } }
\`\`\`

## CLI Usage
All commands support \`--json\` for machine output:
- \`gumroad status\` — Dashboard
- \`gumroad products list --json\`
- \`gumroad sales list --after 2024-01-01 --json\`
- \`gumroad licenses verify <product-id> <key>\`

## Domain Knowledge
- Monetary values in cents (1000 = $10.00)
- Product IDs are base64-encoded
- License verification is unauthenticated
`;

export function registerSetupCommand(program: Command): void {
  const setup = program
    .command("setup")
    .description("Install AI tool integrations for Gumroad");

  const tools: Record<string, (cwd: string) => void> = {
    "cursor": setupCursor,
    "claude-code": setupClaudeCode,
    "claude-desktop": setupClaudeDesktop,
    "copilot": setupCopilot,
    "windsurf": setupWindsurf,
    "cline": setupCline,
  };

  for (const [tool, fn] of Object.entries(tools)) {
    setup
      .command(tool)
      .description(`Set up Gumroad integration for ${tool}`)
      .action(() => {
        try {
          fn(process.cwd());
        } catch (err) {
          handleError(err);
        }
      });
  }

  setup
    .command("all")
    .description("Install integrations for all detected AI tools")
    .action(() => {
      try {
        const cwd = process.cwd();
        for (const [name, fn] of Object.entries(tools)) {
          console.log(chalk.bold(`\n  Setting up ${name}...`));
          try {
            fn(cwd);
          } catch {
            printWarning(`Skipped ${name} (error during setup)`);
          }
        }
        console.log();
        printSuccess("All integrations installed!");
      } catch (err) {
        handleError(err);
      }
    });
}

function setupCursor(cwd: string): void {
  const mcpPath = join(cwd, ".cursor", "mcp.json");
  mergeMcpConfig(mcpPath);
  printSuccess("Added gumroad MCP server to .cursor/mcp.json");

  const rulesDir = join(cwd, ".cursor", "rules");
  ensureDir(rulesDir);
  writeFileSync(join(rulesDir, "gumroad.mdc"), CURSOR_MDC);
  printSuccess("Created .cursor/rules/gumroad.mdc");

  const skillDir = join(cwd, ".cursor", "skills", "gumroad");
  ensureDir(skillDir);
  writeFileSync(join(skillDir, "SKILL.md"), CURSOR_SKILL);
  printSuccess("Created .cursor/skills/gumroad/SKILL.md");

  printInfo('Restart Cursor to activate. Then try: "What are my top products?"');
}

function setupClaudeCode(cwd: string): void {
  const claudeDir = join(cwd, ".claude", "rules");
  ensureDir(claudeDir);
  writeFileSync(join(claudeDir, "gumroad-api.md"), CLAUDE_MD);
  printSuccess("Created .claude/rules/gumroad-api.md");

  const mcpPath = join(cwd, ".claude", "mcp.json");
  mergeMcpConfig(mcpPath);
  printSuccess("Added gumroad MCP server to .claude/mcp.json");

  printInfo('Try: "How much revenue did I make this week?"');
}

function setupClaudeDesktop(_cwd: string): void {
  const platform = process.platform;
  let configPath: string;
  if (platform === "darwin") {
    configPath = join(homedir(), "Library", "Application Support", "Claude", "claude_desktop_config.json");
  } else if (platform === "win32") {
    configPath = join(process.env.APPDATA || "", "Claude", "claude_desktop_config.json");
  } else {
    configPath = join(homedir(), ".config", "Claude", "claude_desktop_config.json");
  }

  if (existsSync(configPath)) {
    mergeMcpConfig(configPath);
    printSuccess(`Updated ${configPath}`);
  } else {
    printWarning(`Claude Desktop config not found at ${configPath}`);
    printInfo("Add this to your Claude Desktop config manually:");
    console.log(chalk.dim(JSON.stringify({ mcpServers: MCP_CONFIG_SNIPPET }, null, 2)));
  }

  printInfo("Restart Claude Desktop to activate.");
}

function setupCopilot(cwd: string): void {
  const agentsPath = join(cwd, "AGENTS.md");
  if (existsSync(agentsPath)) {
    const existing = readFileSync(agentsPath, "utf-8");
    if (existing.includes("Gumroad")) {
      printInfo("AGENTS.md already contains Gumroad section. Skipping.");
      return;
    }
    writeFileSync(agentsPath, existing + "\n\n" + AGENTS_MD);
    printSuccess("Appended Gumroad section to AGENTS.md");
  } else {
    writeFileSync(agentsPath, AGENTS_MD);
    printSuccess("Created AGENTS.md with Gumroad integration");
  }
}

function setupWindsurf(cwd: string): void {
  const rulesPath = join(cwd, ".windsurfrules");
  if (existsSync(rulesPath)) {
    const existing = readFileSync(rulesPath, "utf-8");
    if (existing.includes("Gumroad")) {
      printInfo(".windsurfrules already contains Gumroad section. Skipping.");
      return;
    }
    writeFileSync(rulesPath, existing + "\n\n" + WINDSURF_RULES);
    printSuccess("Appended Gumroad rules to .windsurfrules");
  } else {
    writeFileSync(rulesPath, WINDSURF_RULES);
    printSuccess("Created .windsurfrules with Gumroad integration");
  }
}

function setupCline(cwd: string): void {
  const rulesDir = join(cwd, ".clinerules");
  ensureDir(rulesDir);
  writeFileSync(join(rulesDir, "gumroad.md"), CLINE_RULES);
  printSuccess("Created .clinerules/gumroad.md");
}

function ensureDir(dir: string): void {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

function mergeMcpConfig(configPath: string): void {
  let existing: Record<string, unknown> = {};
  const dir = join(configPath, "..");
  ensureDir(dir);

  if (existsSync(configPath)) {
    try {
      existing = JSON.parse(readFileSync(configPath, "utf-8"));
    } catch {
      existing = {};
    }
  }

  const mcpServers = (existing.mcpServers as Record<string, unknown>) || {};
  mcpServers["gumroad"] = MCP_CONFIG_SNIPPET.gumroad;
  existing.mcpServers = mcpServers;

  writeFileSync(configPath, JSON.stringify(existing, null, 2) + "\n");
}
