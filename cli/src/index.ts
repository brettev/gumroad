#!/usr/bin/env node

import { Command } from "commander";
import chalk from "chalk";
import { registerAuthCommand } from "./commands/auth.js";
import { registerUserCommand } from "./commands/user.js";
import { registerProductsCommand } from "./commands/products.js";
import { registerSalesCommand } from "./commands/sales.js";
import { registerLicensesCommand } from "./commands/licenses.js";
import { registerSubscribersCommand } from "./commands/subscribers.js";
import { registerPayoutsCommand } from "./commands/payouts.js";
import { registerOffersCommand } from "./commands/offers.js";
import { registerWebhooksCommand } from "./commands/webhooks.js";
import { registerVariantsCommand } from "./commands/variants.js";
import { registerCustomFieldsCommand } from "./commands/custom-fields.js";
import { registerStatusCommand } from "./commands/status.js";
import { registerWatchCommand } from "./commands/watch.js";
import { registerOpenCommand } from "./commands/open.js";
import { registerAICommand } from "./commands/ai.js";
import { registerSetupCommand } from "./commands/setup.js";
import { registerCompletionsCommand } from "./commands/completions.js";
import { registerPingCommand } from "./commands/ping.js";
import { startMcpServer } from "./mcp/server.js";

const LOGO = `
   ${chalk.hex("#FF90E8")("___")}                                ${chalk.hex("#FF90E8")("_")}
  ${chalk.hex("#FF90E8")("/ _ \\\\_")}   ${chalk.hex("#FF90E8")("_ _ __ ___  _ __ ___")}   ${chalk.hex("#FF90E8")("__ _  __| |")}
 ${chalk.hex("#FF90E8")("/ /_\\\\/ | | | '_ \` _ \\\\| '__/ _ \\\\ / _\` |/ _\` |")}
${chalk.hex("#FF90E8")("/ /_\\\\\\\\| |_| | | | | | | | | (_) | (_| | (_| |")}
${chalk.hex("#FF90E8")("\\\\____/ \\\\__,_|_| |_| |_|_|  \\\\___/ \\\\__,_|\\\\__,_|")}
`;

const program = new Command();

program
  .name("gumroad")
  .description("AI-native CLI for Gumroad — sell stuff and see what sticks")
  .version("1.0.0", "-v, --version")
  .addHelpText("beforeAll", LOGO);

// Core API commands
registerAuthCommand(program);
registerUserCommand(program);
registerProductsCommand(program);
registerSalesCommand(program);
registerLicensesCommand(program);
registerSubscribersCommand(program);
registerPayoutsCommand(program);
registerOffersCommand(program);
registerWebhooksCommand(program);
registerVariantsCommand(program);
registerCustomFieldsCommand(program);

// Power-user commands
registerStatusCommand(program);
registerWatchCommand(program);
registerOpenCommand(program);
registerAICommand(program);
registerSetupCommand(program);
registerCompletionsCommand(program);

// Easter eggs
registerPingCommand(program);

// MCP server
program
  .command("mcp")
  .description("Start MCP server for AI agent integration (stdio transport)")
  .action(async () => {
    await startMcpServer();
  });

program.parse();
