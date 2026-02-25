import chalk from "chalk";

export class GumroadAPIError extends Error {
  constructor(
    public statusCode: number,
    public apiMessage: string,
  ) {
    super(`API Error (${statusCode}): ${apiMessage}`);
    this.name = "GumroadAPIError";
  }
}

export class AuthenticationError extends Error {
  constructor(message = "Not authenticated. Run `gumroad auth login` first.") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

export function handleError(err: unknown): never {
  if (err instanceof AuthenticationError) {
    console.error(chalk.red("✗ ") + err.message);
    process.exit(1);
  }
  if (err instanceof GumroadAPIError) {
    console.error(chalk.red("✗ API Error: ") + err.apiMessage);
    if (err.statusCode === 401) {
      console.error(
        chalk.dim("  Your token may be invalid. Try `gumroad auth login`."),
      );
    }
    process.exit(1);
  }
  if (err instanceof Error) {
    console.error(chalk.red("✗ ") + err.message);
    if (process.env.DEBUG) {
      console.error(chalk.dim(err.stack));
    }
    process.exit(1);
  }
  console.error(chalk.red("✗ An unknown error occurred."));
  process.exit(1);
}
