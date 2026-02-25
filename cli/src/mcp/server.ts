import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { createClient, type GumroadClient } from "../client.js";
import { getMcpTools, executeTool } from "./tools.js";
import { getMcpResources, readResource } from "./resources.js";

export async function startMcpServer(): Promise<void> {
  let client: GumroadClient;
  try {
    client = createClient();
  } catch {
    console.error(
      "Error: Not authenticated. Run `gumroad auth login <token>` first.",
    );
    process.exit(1);
  }

  const server = new Server(
    {
      name: "gumroad",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
        resources: {},
      },
    },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: getMcpTools(),
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    return executeTool(client, name, (args ?? {}) as Record<string, string>);
  });

  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: getMcpResources(),
  }));

  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    return readResource(client, request.params.uri);
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
}
