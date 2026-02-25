import { Command } from "commander";
import { handleError } from "../utils/errors.js";

const BASH_COMPLETIONS = `#!/usr/bin/env bash
_gumroad_completions() {
  local cur prev commands
  cur="\${COMP_WORDS[COMP_CWORD]}"
  prev="\${COMP_WORDS[COMP_CWORD-1]}"

  commands="auth user products sales licenses subscribers payouts offers webhooks variants fields status watch open ai setup mcp completions ping"

  case "\${prev}" in
    gumroad)
      COMPREPLY=( $(compgen -W "\${commands}" -- "\${cur}") )
      return 0
      ;;
    auth)
      COMPREPLY=( $(compgen -W "login logout status switch ai" -- "\${cur}") )
      return 0
      ;;
    products)
      COMPREPLY=( $(compgen -W "list view enable disable delete" -- "\${cur}") )
      return 0
      ;;
    sales)
      COMPREPLY=( $(compgen -W "list view refund ship receipt" -- "\${cur}") )
      return 0
      ;;
    licenses)
      COMPREPLY=( $(compgen -W "verify enable disable decrement rotate" -- "\${cur}") )
      return 0
      ;;
    subscribers)
      COMPREPLY=( $(compgen -W "list view" -- "\${cur}") )
      return 0
      ;;
    payouts)
      COMPREPLY=( $(compgen -W "list view upcoming" -- "\${cur}") )
      return 0
      ;;
    offers)
      COMPREPLY=( $(compgen -W "list view create update delete" -- "\${cur}") )
      return 0
      ;;
    webhooks)
      COMPREPLY=( $(compgen -W "list create delete" -- "\${cur}") )
      return 0
      ;;
    variants)
      COMPREPLY=( $(compgen -W "categories list create update delete" -- "\${cur}") )
      return 0
      ;;
    fields)
      COMPREPLY=( $(compgen -W "list create update delete" -- "\${cur}") )
      return 0
      ;;
    setup)
      COMPREPLY=( $(compgen -W "cursor claude-code claude-desktop copilot windsurf cline all" -- "\${cur}") )
      return 0
      ;;
    completions)
      COMPREPLY=( $(compgen -W "bash zsh fish" -- "\${cur}") )
      return 0
      ;;
  esac
}
complete -F _gumroad_completions gumroad
`;

const ZSH_COMPLETIONS = `#compdef gumroad

_gumroad() {
  local -a commands
  commands=(
    'auth:Manage authentication'
    'user:Show your Gumroad profile'
    'products:Manage your products'
    'sales:Manage sales'
    'licenses:Manage license keys'
    'subscribers:View product subscribers'
    'payouts:View payout history'
    'offers:Manage product offer codes'
    'webhooks:Manage webhook subscriptions'
    'variants:Manage product variants'
    'fields:Manage custom fields'
    'status:At-a-glance dashboard'
    'watch:Live-tail new sales'
    'open:Open Gumroad pages in browser'
    'ai:Natural language queries'
    'setup:Install AI tool integrations'
    'mcp:Start MCP server for AI agents'
    'completions:Generate shell completions'
    'ping:Check webhook status'
  )

  _arguments -C \\
    '--json[Output as JSON]' \\
    '--help[Show help]' \\
    '--version[Show version]' \\
    '1:command:->command' \\
    '*::arg:->args'

  case $state in
    command)
      _describe 'command' commands
      ;;
  esac
}

_gumroad
`;

const FISH_COMPLETIONS = `# gumroad fish completions
set -l commands auth user products sales licenses subscribers payouts offers webhooks variants fields status watch open ai setup mcp completions ping

complete -c gumroad -f
complete -c gumroad -n "not __fish_seen_subcommand_from $commands" -a "$commands"

complete -c gumroad -n "__fish_seen_subcommand_from auth" -a "login logout status switch ai"
complete -c gumroad -n "__fish_seen_subcommand_from products" -a "list view enable disable delete"
complete -c gumroad -n "__fish_seen_subcommand_from sales" -a "list view refund ship receipt"
complete -c gumroad -n "__fish_seen_subcommand_from licenses" -a "verify enable disable decrement rotate"
complete -c gumroad -n "__fish_seen_subcommand_from subscribers" -a "list view"
complete -c gumroad -n "__fish_seen_subcommand_from payouts" -a "list view upcoming"
complete -c gumroad -n "__fish_seen_subcommand_from offers" -a "list view create update delete"
complete -c gumroad -n "__fish_seen_subcommand_from webhooks" -a "list create delete"
complete -c gumroad -n "__fish_seen_subcommand_from variants" -a "categories list create update delete"
complete -c gumroad -n "__fish_seen_subcommand_from fields" -a "list create update delete"
complete -c gumroad -n "__fish_seen_subcommand_from setup" -a "cursor claude-code claude-desktop copilot windsurf cline all"
complete -c gumroad -n "__fish_seen_subcommand_from completions" -a "bash zsh fish"

complete -c gumroad -l json -d "Output as JSON"
complete -c gumroad -l help -d "Show help"
complete -c gumroad -l version -d "Show version"
`;

export function registerCompletionsCommand(program: Command): void {
  program
    .command("completions")
    .description("Generate shell completions")
    .argument("<shell>", "Shell: bash, zsh, or fish")
    .action((shell: string) => {
      try {
        switch (shell) {
          case "bash":
            process.stdout.write(BASH_COMPLETIONS);
            break;
          case "zsh":
            process.stdout.write(ZSH_COMPLETIONS);
            break;
          case "fish":
            process.stdout.write(FISH_COMPLETIONS);
            break;
          default:
            console.error(
              `Unknown shell "${shell}". Supported: bash, zsh, fish`,
            );
            process.exit(1);
        }
      } catch (err) {
        handleError(err);
      }
    });
}
