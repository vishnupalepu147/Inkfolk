import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { makeServer } from "./tools.ts";

await makeServer(process.env.ODDFOLK_ORIGIN || "").connect(
  new StdioServerTransport(),
);
