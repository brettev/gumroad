import { Command } from "commander";
import { createClient } from "../client.js";
import { printJson, printHeader, printKeyValue } from "../output.js";
import { handleError } from "../utils/errors.js";

interface UserResponse {
  success: boolean;
  user: {
    bio: string | null;
    name: string | null;
    display_name?: string;
    twitter_handle: string | null;
    user_id: string;
    email?: string;
    url?: string;
  };
}

export function registerUserCommand(program: Command): void {
  program
    .command("user")
    .description("Show your Gumroad profile")
    .option("--json", "Output as JSON")
    .action(async (opts: { json?: boolean }) => {
      try {
        const client = createClient();
        const data = await client.get<UserResponse>("user");

        if (opts.json) {
          printJson(data.user);
          return;
        }

        printHeader(data.user.name || data.user.display_name || "Gumroad User");
        printKeyValue([
          ["ID", data.user.user_id],
          ["Email", data.user.email ?? null],
          ["Bio", data.user.bio],
          ["Twitter", data.user.twitter_handle],
          ["URL", data.user.url ?? null],
        ]);
      } catch (err) {
        handleError(err);
      }
    });
}
