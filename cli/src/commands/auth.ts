import { Command } from "commander";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import chalk from "chalk";
import {
  setProfile,
  removeProfile,
  switchProfile,
  listProfiles,
  loadConfig,
  setAIConfig,
} from "../config.js";
import {
  printSuccess,
  printError,
  printInfo,
  printTable,
  printKeyValue,
  printHeader,
} from "../output.js";

const GUMROAD_CLIENT_ID = "mGk7mL-4Knt6SA8Ly1-xJtImHjYrxPtQl8XxvsgxfmU";
const GUMROAD_CLIENT_SECRET = "Kd0Im1H989YskV9dSgk1Dv8X7owBVzkeGD2DKdQ_GwU";
const GUMROAD_AUTH_URL = "https://gumroad.com/oauth/authorize";
const GUMROAD_TOKEN_URL = "https://api.gumroad.com/oauth/token";
const OAUTH_PORT = 4891;
const OAUTH_REDIRECT_URI = `http://localhost:${OAUTH_PORT}/callback`;
const OAUTH_SCOPES = "edit_products view_sales mark_sales_as_shipped view_profile view_payouts";

const SUCCESS_HTML = `<!DOCTYPE html>
<html>
<head><title>Gumroad CLI</title><style>
  body { font-family: -apple-system, system-ui, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #0a0a0a; color: #fff; }
  .card { text-align: center; padding: 3rem; }
  h1 { color: #FF90E8; font-size: 2rem; }
  p { color: #888; font-size: 1.1rem; }
  .check { font-size: 4rem; margin-bottom: 1rem; }
</style></head>
<body><div class="card">
  <div class="check">&#10003;</div>
  <h1>You're in!</h1>
  <p>You can close this tab and go back to your terminal.</p>
</div></body>
</html>`;

async function verifyToken(
  token: string,
  apiUrl: string,
): Promise<{ valid: boolean; name?: string; email?: string }> {
  try {
    const url = `${apiUrl}/user`;
    const params = new URLSearchParams({ access_token: token });
    const res = await fetch(`${url}?${params}`);
    const data = (await res.json()) as {
      success: boolean;
      user?: { name?: string; display_name?: string; email?: string };
    };
    if (data.success && data.user) {
      return { valid: true, name: data.user.name || data.user.display_name, email: data.user.email };
    }
    return { valid: false };
  } catch {
    return { valid: false };
  }
}

async function exchangeCodeForToken(code: string, redirectUri: string): Promise<string> {
  const res = await fetch(GUMROAD_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: GUMROAD_CLIENT_ID,
      client_secret: GUMROAD_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri,
    }),
  });
  const data = (await res.json()) as { access_token?: string; error?: string };
  if (!data.access_token) {
    throw new Error(data.error || "Failed to exchange authorization code for token");
  }
  return data.access_token;
}

function oauthBrowserFlow(profile: string, apiUrl: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
      const url = new URL(req.url || "/", `http://localhost:${OAUTH_PORT}`);

      if (url.pathname !== "/callback") {
        res.writeHead(404);
        res.end("Not found");
        return;
      }

      const code = url.searchParams.get("code");
      if (!code) {
        res.writeHead(400);
        res.end("Missing authorization code");
        server.close();
        reject(new Error("No authorization code received"));
        return;
      }

      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(SUCCESS_HTML);

      try {
        const token = await exchangeCodeForToken(code, OAUTH_REDIRECT_URI);

        const result = await verifyToken(token, apiUrl);
        if (!result.valid) {
          printError("Token verification failed after OAuth exchange.");
          server.close();
          reject(new Error("Token verification failed"));
          return;
        }

        setProfile(profile, token, apiUrl);
        console.log();
        printSuccess(
          `Logged in as ${chalk.bold(result.name || "unknown")}${result.email ? ` (${result.email})` : ""} — profile: ${chalk.cyan(profile)}`,
        );
      } catch (err) {
        printError(`OAuth exchange failed: ${err instanceof Error ? err.message : "unknown error"}`);
        server.close(() => process.exit(1));
        return;
      }

      server.close(() => process.exit(0));
    });

    server.listen(OAUTH_PORT, "127.0.0.1", async () => {
      const authUrl = `${GUMROAD_AUTH_URL}?client_id=${GUMROAD_CLIENT_ID}&redirect_uri=${encodeURIComponent(OAUTH_REDIRECT_URI)}&scope=${encodeURIComponent(OAUTH_SCOPES)}&response_type=code`;

      console.log();
      printInfo("Opening browser to authorize with Gumroad...");
      console.log(chalk.dim(`  If it doesn't open, visit: ${authUrl}\n`));

      try {
        const openModule = await import("open");
        await openModule.default(authUrl);
      } catch {
        console.log(chalk.yellow(`  Open this URL in your browser:\n  ${authUrl}\n`));
      }
    });

    server.on("error", (err: NodeJS.ErrnoException) => {
      if (err.code === "EADDRINUSE") {
        printError(`Port ${OAUTH_PORT} is in use. Close the other process and try again.`);
      } else {
        printError(`Server error: ${err.message}`);
      }
      reject(err);
    });

    setTimeout(() => {
      server.close();
      reject(new Error("OAuth timed out after 5 minutes. Try again."));
    }, 5 * 60 * 1000);
  });
}

export function registerAuthCommand(program: Command): void {
  const auth = program.command("auth").description("Manage authentication");

  auth
    .command("login")
    .description("Log in to Gumroad (opens browser)")
    .argument("[token]", "Access token (skip browser flow)")
    .option("--profile <name>", "Save under a named profile", "default")
    .option(
      "--api-url <url>",
      "Custom API base URL",
      "https://api.gumroad.com/v2",
    )
    .action(
      async (
        token: string | undefined,
        opts: { profile: string; apiUrl: string },
      ) => {
        if (token) {
          const result = await verifyToken(token, opts.apiUrl);
          if (!result.valid) {
            printError("Token verification failed. Check that your token is correct.");
            process.exit(1);
          }
          setProfile(opts.profile, token, opts.apiUrl);
          printSuccess(
            `Logged in as ${chalk.bold(result.name || "unknown")}${result.email ? ` (${result.email})` : ""} — profile: ${chalk.cyan(opts.profile)}`,
          );
          return;
        }

        await oauthBrowserFlow(opts.profile, opts.apiUrl);
      },
    );

  auth
    .command("logout")
    .description("Remove stored credentials")
    .option("--profile <name>", "Profile to remove", "default")
    .action((opts: { profile: string }) => {
      removeProfile(opts.profile);
      printSuccess(`Removed profile "${opts.profile}".`);
    });

  auth
    .command("status")
    .description("Show current authentication status")
    .action(() => {
      const config = loadConfig();
      const profiles = listProfiles();

      if (profiles.length === 0) {
        printError("Not logged in. Run `gumroad auth login`.");
        return;
      }

      printHeader("Authentication");
      printKeyValue([
        ["Active profile", config.current_profile],
        ["Profiles", String(profiles.length)],
      ]);

      if (profiles.length > 0) {
        console.log();
        printTable(
          ["Profile", "API URL", "Active"],
          profiles.map((p) => [
            p.name,
            p.apiUrl,
            p.active ? chalk.green("●") : chalk.dim("○"),
          ]),
        );
      }
    });

  auth
    .command("switch")
    .description("Switch active profile")
    .argument("<name>", "Profile name to switch to")
    .action((name: string) => {
      switchProfile(name);
      printSuccess(`Switched to profile "${name}".`);
    });

  auth
    .command("ai")
    .description("Configure AI provider for natural language mode")
    .argument("<provider>", "AI provider: anthropic or openai")
    .argument("<api-key>", "API key for the provider")
    .action((provider: string, apiKey: string) => {
      if (provider !== "anthropic" && provider !== "openai") {
        printError('Provider must be "anthropic" or "openai".');
        process.exit(1);
      }
      setAIConfig(provider, apiKey);
      printSuccess(
        `AI configured with ${chalk.bold(provider)}. Try \`gumroad ai "how much did I make today?"\``,
      );
    });
}
