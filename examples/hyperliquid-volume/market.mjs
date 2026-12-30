// Run with Node 24. Only the fixed read below is sent to PNL.
const DAY = 86_400_000;
const date = ms => new Date(ms).toISOString().slice(0, 10);
class ReadError extends Error {}

export function compare(data, now = Date.now()) {
  const at = typeof data?.as_of === "string" ? Date.parse(data.as_of) : NaN;
  if (data?.window !== "7d" || !Array.isArray(data.days) || !Number.isFinite(at) ||
      at > now || data.stale !== false || now - at > 2 * DAY)
    throw new ReadError("Reading is stale or unconfirmed. Check again after the next update.");

  const days = [date(at - 2 * DAY), date(at - DAY)];
  const volumes = days.map(day => {
    const matches = data.days.filter(row => row?.day === day);
    // the main exchange's volume, under its own name once PNL's volume_usd holds every exchange of Hyperliquid
    const row = matches[0] ?? {}, value = "volume_main_usd" in row ? row.volume_main_usd : row.volume_usd;
    if (matches.length !== 1 || !Number.isFinite(value) || value < 0)
      throw new ReadError("No comparable pair of finished days. A missing value is unknown.");
    return value;
  });
  return {
    readAt: new Date(at).toISOString(),
    days,
    volumeUSD: volumes.map(Math.round),
    changeUSD: Math.round(volumes[1] - volumes[0]),
    throughYesterday: days[1] === date(now - DAY)
  };
}

export async function read({ withKey = false, signal = AbortSignal.timeout(12000) } = {}) {
  const headers = { "Content-Type": "application/json", Accept: "application/json, text/event-stream" };
  if (withKey) {
    if (!/^pnl_\S+$/.test(process.env.PNL_KEY ?? "")) throw new ReadError("Set a personal PNL_KEY in your local secret store first.");
    headers.Authorization = "Bearer " + process.env.PNL_KEY;
  }
  const response = await fetch("https://pnl.meme/v1/mcp", {
    method: "POST", headers, signal, redirect: "error",
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call",
      params: { name: "get_perps_market", arguments: { window: "7d" } } })
  });
  if (response.status === 429) throw new ReadError("Read limit reached. Wait before retrying.");
  if (!response.ok) throw new ReadError("Read unavailable (HTTP " + response.status + ").");
  const rpc = await response.json();
  if (rpc.id !== 1 || rpc.error || rpc.result?.isError || !rpc.result?.content?.[0]?.text)
    throw new ReadError("PNL returned no usable market reading.");
  return compare(JSON.parse(rpc.result.content[0].text));
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== "--with-key")) {
    console.error("Usage: node market.mjs [--with-key]");
    process.exitCode = 1;
  } else {
    try {
      const result = await read({ withKey: args.length === 1 });
      console.log(JSON.stringify(result, null, 2));
    } catch (error) {
      console.error(error instanceof ReadError ? error.message : "No answer. Check your connection or try again later.");
      process.exitCode = 1;
    }
  }
}
