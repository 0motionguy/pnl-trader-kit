# Who is long and who is short Bitcoin on Hyperliquid right now?

Ask PNL's `get_leaderboard` tool for the board `perps` with `market: "BTC"`. It names the Hyperliquid traders who hold Bitcoin, with each one's side and size, and adds up both sides in dollars. No key is needed. On 23 December 2026 at 16:17 UTC the largest short it named was FasanaraCapital ($82.7M), the largest long UnRektCapital ($10.3M).

## The call

```sh
curl https://pnl.meme/v1/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_leaderboard","arguments":{"board":"perps","window":"7d","market":"BTC","limit":20}}}'
```

**This returns 20 rows in order of 7-day profit, not by size.** For the largest position on each side, read `coverage.long.largest` and `coverage.short.largest` in the same answer. For the largest three or ten, follow `next_offset` to the last page and sort by `market_position.notional_usd`. On 23 December 2026 at 16:15 UTC the largest Bitcoin short on page one was $2.2M; the largest of all was $82.6M and stood on the last page.

In Claude, ChatGPT, Codex or Cursor, connect `https://pnl.meme/v1/mcp` and ask: "Who is long Bitcoin right now, and who is short?" Setup for each client: [guides](https://pnl.social/integrations).

## The largest three on each side, in Python

[`examples/long_short.py`](examples/long_short.py) reads every page and sorts by size. It needs no key and no package; `call_tool` comes from [`leaderboard.py`](examples/leaderboard.py) beside it:

```python
import sys

from leaderboard import call_tool

market, rows, offset = sys.argv[1] if len(sys.argv) > 1 else "BTC", {}, 0
while offset is not None:  # rows come in profit order, 20 a page: read them all before you sort by size
    page = call_tool("get_leaderboard", {"board": "perps", "market": market, "limit": 20, "offset": offset})
    rows.update({row["id"]: row for row in page["rows"]})
    offset = page.get("next_offset")
print(f"{market}, read at {page['read_at']}")
for side in ("long", "short"):
    held = [(row["market_position"]["notional_usd"] or 0, row["handle"]) for row in rows.values() if row["market_position"]["side"] == side]
    print(f"{side:<5}", ", ".join(f"{name} ${usd:,.0f}" for usd, name in sorted(held, reverse=True)[:3]) or "nobody PNL can name")
```

`python examples/long_short.py` printed this on 23 December 2026:

```
BTC, read at 2026-12-23T16:17:27.489Z
long  UnRektCapital $10,280,160, DogeRetroSeer $5,371,201, Wanyewest69 $3,286,911
short FasanaraCapital $82,660,294, John Wick $37,224,449, MP05 $11,682,000
```

It takes about ten requests for Bitcoin, out of the 30 a minute you have without a key.

Of all the dollars in these named positions, 84% were short. Most of that was two traders, so the split says more about FasanaraCapital and John Wick than about the crowd. The answer changes all day: run the call, or look at the [live view](https://pnl.social/demo/btc).

## What each field means

| Field | Meaning |
| --- | --- |
| `rows[].handle`, `rows[].x` | The trader's name, and the X account where one is known |
| `rows[].market_position` | Side, size, `notional_usd`, entry, leverage and `observed_at`, the moment the position was read |
| `rows[].rank` | Place on the profit board of the window you asked for. Empty when the account is not ranked |
| `coverage.long`, `coverage.short` | Each side's dollars, its share and its single largest position |
| `next_offset` | Pass it as `offset` for the next page. Empty on the last one |

## Three things to know before you use it

- **It is not the whole exchange.** On Hyperliquid every long has a short against it, so the full market is always even. This answer shows which side the traders PNL can name are on.
- **Only fresh positions count.** A position read more than 30 minutes ago is left out.
- **One account can tip the split.** Look at `largest` on each side before you call the crowd long or short.

## Other markets

Put another symbol in `market`: `HYPE`, `ETH`, `SOL`. Stocks and indices on Hyperliquid carry the prefix `xyz:`, for example `xyz:NVDA`. At 15:39 UTC the largest long PNL named in HYPE was smartestmoney ($90.7M).

More: [Hyperliquid wallet tracker](hyperliquid-wallet-tracker.md) · [Hyperliquid MCP server](hyperliquid-mcp-server.md) · [All data tools](README.md#data-tools)
