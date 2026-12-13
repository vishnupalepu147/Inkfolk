import type { Settings } from "@/lib/generate";
import { useState } from "react";
import { Activity, Check, Copy, LoaderCircle } from "lucide-react";
import { McpMark } from "./ui";

type Props = {
  design: Settings;
  origin: string;
  copy: (value: string, success?: string) => void;
};
function CodeBlock({ value, copy }: { value: string; copy: Props["copy"] }) {
  return (
    <div className="snippet">
      <pre>
        <code>{value}</code>
      </pre>
      <button
        className="round"
        aria-label="Copy code"
        title="Copy code"
        onClick={() => copy(value)}
      >
        <Copy size={17} />
      </button>
    </div>
  );
}
export function Connect({ origin, copy, design }: Props) {
  const [tab, setTab] = useState("Endpoint");
  const [status, setStatus] = useState("idle");
  const [toolCount, setToolCount] = useState(0);
  const url = origin + "/api/mcp";
  const examples: Record<string, string> = {
    Endpoint: url,
    Codex: `[mcp_servers.oddfolk]\nurl = "${url}"`,
    JSON: JSON.stringify({ mcpServers: { oddfolk: { url } } }, null, 2),
  };
  async function test() {
    setStatus("pending");
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/list",
          params: {},
        }),
      });
      const data = await response.json();
      if (
        !response.ok ||
        !data.result?.tools?.some(
          (t: { name: string }) => t.name === "generate_avatar",
        )
      )
        throw new Error();
      setToolCount(data.result.tools.length);
      setStatus("ok");
    } catch {
      setStatus("failed");
    }
  }
  const prompt = `Use Inkfolk's generate_avatar tool to create an SVG with these settings ${JSON.stringify(design)}`;
  return (
    <>
      <h2>
        <McpMark size={26} />
        Connect MCP
      </h2>
      <p>
        Generate Folks and Ink avatars from any name. Keep this server running
        while you use the tools.
      </p>
      <div className="segments">
        {Object.keys(examples).map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <p className="caption">
        {tab === "Endpoint"
          ? "Add this Streamable HTTP URL in your MCP client."
          : tab === "Codex"
            ? "Add this entry to your Codex config.toml."
            : "Merge this server into your client's MCP configuration."}
      </p>
      <CodeBlock value={examples[tab]} copy={copy} />
      <button
        className="button black"
        onClick={test}
        disabled={status === "pending"}
      >
        {status === "ok" ? (
          <Check />
        ) : status === "pending" ? (
          <LoaderCircle className="spin" />
        ) : (
          <Activity />
        )}
        {
          {
            idle: "Test connection",
            pending: "Connecting…",
            ok: `Connected · ${toolCount} tools`,
            failed: "Retry connection",
          }[status]
        }
      </button>
      {status === "failed" && (
        <p role="alert">
          Couldn’t reach the MCP server. Check that the app is still running.
        </p>
      )}
      <hr />
      <h3>Try your current design</h3>
      <p>
        Copy a prompt to recreate this avatar in your assistant, or make a
        team with <code>generate_avatar_set</code>.
      </p>
      <button className="button" onClick={() => copy(prompt, "Prompt copied")}>
        <Copy />
        Copy prompt
      </button>
    </>
  );
}
