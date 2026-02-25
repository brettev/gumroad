import { Command } from "commander";
import chalk from "chalk";
import { createClient } from "../client.js";
import { getAIConfig } from "../config.js";
import { printJson, printError, formatCents } from "../output.js";
import { handleError } from "../utils/errors.js";

const SYSTEM_PROMPT = `You are a Gumroad data assistant. You have access to Gumroad API data and should answer questions about the user's store.

You will receive the user's question and relevant data from the Gumroad API. Analyze the data and provide a clear, concise answer.

Key facts:
- Monetary values are in cents (divide by 100 for dollars)
- Product IDs are base64-encoded strings
- Sales include buyer email, product name, price, date, refund status
- Subscriptions have statuses: alive, pending_cancellation, failed_payment, cancelled

Format numbers nicely (e.g., "$1,234.56" not "123456 cents"). Be brief and direct.`;

export function registerAICommand(program: Command): void {
  program
    .command("ai")
    .description("Ask questions about your Gumroad store in plain English")
    .argument("<question>", "Your question in natural language")
    .option("--json", "Output raw data instead of AI summary")
    .action(async (question: string, opts: { json?: boolean }) => {
      try {
        const { provider, apiKey } = getAIConfig();
        if (!provider || !apiKey) {
          printError(
            "AI not configured. Run:\n" +
              chalk.dim("  gumroad auth ai anthropic <your-api-key>\n") +
              chalk.dim("  gumroad auth ai openai <your-api-key>"),
          );
          process.exit(1);
        }

        const client = createClient();

        console.log(chalk.dim("  Gathering data from Gumroad..."));

        const context = await gatherContext(client, question);

        if (opts.json) {
          printJson(context);
          return;
        }

        console.log(chalk.dim("  Thinking...\n"));

        const answer =
          provider === "anthropic"
            ? await askAnthropic(apiKey, question, context)
            : await askOpenAI(apiKey, question, context);

        console.log(`  ${answer}\n`);
      } catch (err) {
        handleError(err);
      }
    });
}

async function gatherContext(
  client: ReturnType<typeof createClient>,
  question: string,
): Promise<Record<string, unknown>> {
  const context: Record<string, unknown> = {};
  const q = question.toLowerCase();

  // Always fetch user info
  context.user = (await client.getAny("user")).user;

  // Always fetch products for context
  context.products = (await client.getAny("products")).products;

  if (q.includes("sale") || q.includes("revenue") || q.includes("made") || q.includes("earn") || q.includes("money") || q.includes("income") || q.includes("today") || q.includes("week") || q.includes("month") || q.includes("year")) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0];
    const params: Record<string, string> = { after: thirtyDaysAgo };
    if (q.includes("year")) {
      params.after = new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0];
    }
    const allSales: unknown[] = [];
    for await (const page of client.paginate("sales", params)) {
      allSales.push(...(page.sales as unknown[] || []));
      if (allSales.length > 500) break; // Cap for token limits
    }
    context.recent_sales = allSales;
  }

  if (q.includes("payout")) {
    try {
      context.upcoming_payouts = (await client.getAny("payouts/upcoming")).payouts;
    } catch { /* scope may not be available */ }
  }

  if (q.includes("subscri")) {
    const products = context.products as { id: string; is_tiered_membership?: boolean }[];
    const membershipProducts = products.filter((p) => p.is_tiered_membership);
    if (membershipProducts.length > 0) {
      const subs: unknown[] = [];
      for (const p of membershipProducts.slice(0, 3)) {
        try {
          const data = await client.getAny(`products/${p.id}/subscribers`, { paginated: "true" });
          subs.push(...(data.subscribers as unknown[] || []));
        } catch { /* skip */ }
      }
      context.subscribers = subs;
    }
  }

  return context;
}

async function askAnthropic(
  apiKey: string,
  question: string,
  context: Record<string, unknown>,
): Promise<string> {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const client = new Anthropic({ apiKey });

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Question: ${question}\n\nGumroad data:\n${JSON.stringify(context, null, 2)}`,
      },
    ],
  });

  const block = message.content[0];
  return block.type === "text" ? block.text : "No response generated.";
}

async function askOpenAI(
  apiKey: string,
  question: string,
  context: Record<string, unknown>,
): Promise<string> {
  const { default: OpenAI } = await import("openai");
  const client = new OpenAI({ apiKey });

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    max_tokens: 1024,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Question: ${question}\n\nGumroad data:\n${JSON.stringify(context, null, 2)}`,
      },
    ],
  });

  return completion.choices[0]?.message?.content || "No response generated.";
}
