"""Top Hyperliquid perps traders this week, from PNL's remote MCP server.

Standard library only. No key needed: without one the server answers on its public tier.
With a key (it starts with pnl_), set PNL_KEY in your shell for your plan's limits.

    python examples/leaderboard.py
"""
import json
import os
import sys
import urllib.request

MCP_URL = "https://pnl.meme/v1/mcp"

sys.stdout.reconfigure(encoding="utf-8")  # some names are Chinese; a Windows pipe would stop at them


def call_tool(name: str, arguments: dict) -> dict:
    """One JSON-RPC message per POST; the server keeps no session."""
    headers = {
        "content-type": "application/json",
        "accept": "application/json, text/event-stream",
        # Name your client: the default "Python-urllib" user agent is refused with 403.
        "user-agent": "pnl-trader-kit-example/1.0",
    }
    key = os.environ.get("PNL_KEY")
    if key:
        headers["authorization"] = f"Bearer {key}"
    body = json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": arguments}})
    request = urllib.request.Request(MCP_URL, data=body.encode(), headers=headers)
    with urllib.request.urlopen(request, timeout=30) as response:
        answer = json.load(response)
    if "error" in answer:
        raise RuntimeError(answer["error"]["message"])
    result = answer["result"]
    text = result["content"][0]["text"]
    if result.get("isError"):
        raise RuntimeError(text)
    return json.loads(text)


if __name__ == "__main__":
    board = call_tool("get_leaderboard", {"board": "perps", "window": "7d", "limit": 5})
    print(f"Hyperliquid perps, {board['window']}, read at {board['read_at']}")
    for row in board["rows"]:
        # "BTC S" is a short, "HYPE L" a long
        held = [f"{market} {'short' if side == 'S' else 'long'}" for market, side in (h.rsplit(" ", 1) for h in row["holdings"])]
        # A row has more: PnL for 24h and 30d, volume, X handle. Print sorted(row) to see every field.
        print(f"{row['rank']:>3}  {row['handle']:<20} ${row['pnl_usd']:>12,.0f} perps PnL   open: {', '.join(held) or 'nothing'}")
