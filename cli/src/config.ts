import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { ConfigError } from "./utils/errors.js";

export interface GumroadProfile {
  access_token: string;
  api_url: string;
  name?: string;
}

export interface GumroadConfig {
  current_profile: string;
  profiles: Record<string, GumroadProfile>;
  ai_provider?: "anthropic" | "openai";
  ai_api_key?: string;
}

function getConfigDir(): string {
  const xdg = process.env.XDG_CONFIG_HOME;
  const base = xdg || join(homedir(), ".config");
  return join(base, "gumroad");
}

function getConfigPath(): string {
  return join(getConfigDir(), "config.json");
}

function defaultConfig(): GumroadConfig {
  return {
    current_profile: "default",
    profiles: {},
  };
}

export function loadConfig(): GumroadConfig {
  const path = getConfigPath();
  if (!existsSync(path)) return defaultConfig();
  try {
    return JSON.parse(readFileSync(path, "utf-8")) as GumroadConfig;
  } catch {
    return defaultConfig();
  }
}

export function saveConfig(config: GumroadConfig): void {
  const dir = getConfigDir();
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(getConfigPath(), JSON.stringify(config, null, 2) + "\n");
}

export function getActiveProfile(): GumroadProfile {
  const config = loadConfig();
  const profile = config.profiles[config.current_profile];
  if (!profile) {
    throw new ConfigError(
      `No profile "${config.current_profile}" found. Run \`gumroad auth login\` first.`,
    );
  }
  return profile;
}

export function getToken(): string {
  return getActiveProfile().access_token;
}

export function getApiUrl(): string {
  return getActiveProfile().api_url;
}

export function setProfile(
  name: string,
  token: string,
  apiUrl = "https://api.gumroad.com/v2",
): void {
  const config = loadConfig();
  config.profiles[name] = { access_token: token, api_url: apiUrl, name };
  config.current_profile = name;
  saveConfig(config);
}

export function removeProfile(name: string): void {
  const config = loadConfig();
  delete config.profiles[name];
  if (config.current_profile === name) {
    const remaining = Object.keys(config.profiles);
    config.current_profile = remaining[0] || "default";
  }
  saveConfig(config);
}

export function switchProfile(name: string): void {
  const config = loadConfig();
  if (!config.profiles[name]) {
    throw new ConfigError(
      `Profile "${name}" not found. Available: ${Object.keys(config.profiles).join(", ") || "(none)"}`,
    );
  }
  config.current_profile = name;
  saveConfig(config);
}

export function listProfiles(): {
  name: string;
  active: boolean;
  apiUrl: string;
}[] {
  const config = loadConfig();
  return Object.entries(config.profiles).map(([name, p]) => ({
    name,
    active: name === config.current_profile,
    apiUrl: p.api_url,
  }));
}

export function setAIConfig(
  provider: "anthropic" | "openai",
  apiKey: string,
): void {
  const config = loadConfig();
  config.ai_provider = provider;
  config.ai_api_key = apiKey;
  saveConfig(config);
}

export function getAIConfig(): {
  provider?: string;
  apiKey?: string;
} {
  const config = loadConfig();
  return { provider: config.ai_provider, apiKey: config.ai_api_key };
}
