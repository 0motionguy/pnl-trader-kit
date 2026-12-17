/**
 * The Solana launch pulse and what is trending, from PNL's remote MCP server.
 *
 * No dependencies. No key needed: without one the server answers on its public tier.
 * With a key (it starts with pnl_), set PNL_KEY in your shell for your plan's limits.
 *
 *   node examples/pulse.ts        (Node 22.18 or later runs TypeScript directly)
 *   npx tsx examples/pulse.ts     (older Node)
 */
const MCP_URL = "https://pnl.meme/v1/mcp";

/** One JSON-RPC message per POST; the server keeps no session. */
async function callTool(name: string, args: Record<string, unknown> = {}): Promise<any> {
  const headers: Record<string, string> = { "content-type": "application/json", accept: "application/json, text/event-stream" };
  if (process.env.PNL_KEY) headers.authorization = `Bearer ${process.env.PNL_KEY}`;
  const response = await fetch(MCP_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
  });
  const answer = await response.json();
  if (answer.error) throw new Error(answer.error.message);
  const text: string = answer.result.content[0].text;
  if (answer.result.isError) throw new Error(text);
  return JSON.parse(text);
}

const pulse = await callTool("get_pulse");
console.log(`launched in the last minute: ${pulse.launches_1m.total}`, pulse.launches_1m.by_pad);
console.log(`graduated in the last hour: ${pulse.migrations_1h.total}`, pulse.migrations_1h.by_pad);

const trending = await callTool("get_trending_tokens", { limit: 5 });
for (const token of trending.candidates) console.log(`#${token.rank} $${token.ticker} (${token.name}) on ${token.chain}`);
