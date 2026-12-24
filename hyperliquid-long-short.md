# Who is long and who is short Bitcoin on Hyperliquid right now?

Ask PNL's `get_leaderboard` tool for the board `perps` with `market: "BTC"`. It names the Hyperliquid traders who hold Bitcoin, with each one's side and size, and adds up both sides in dollars. No key is needed. On 23 December 2026 at 16:17 UTC the largest short in the answer was $82.7M, the largest long $10.3M.

## The call

```sh
curl https://pnl.meme/v1/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_leaderboard","arguments":{"board":"perps","window":"7d","market":"BTC","limit":20}}}'
```

**This returns 20 rows, the largest position first, both sides mixed** (`ordered_by: "position_size"` in the answer says so). The largest position on each side also stands in `coverage.long.largest` and `coverage.short.largest`. For more than one page, follow `next_offset`. Until 24 December 2026 the rows came in order of 7-day profit: code that read every page and sorted by itself still works, it only asks more often than it has to.

In Claude, ChatGPT, Codex or Cursor, connect `https://pnl.meme/v1/mcp` and ask: "Who is long Bitcoin right now, and who is short?" Setup for each client: [guides](https://pnl.social/integrations).

## The largest three on each side, in Python

[`examples/long_short.py`](examples/long_short.py) asks for one page after the other until it has three traders on each side. It needs no key and no package; `call_tool` comes from [`leaderboard.py`](examples/leaderboard.py) beside it:

```python
import sys

from leaderboard import call_tool

STATED = {"venue_profile", "app_profile", "web3"}  # the trader's own profile or record; every other name gets a *
market, sides, offset = sys.argv[1] if len(sys.argv) > 1 else "BTC", {"long": [], "short": []}, 0
while offset is not None and min(map(len, sides.values())) < 3:  # rows come largest position first, 20 a page
    page = call_tool("get_leaderboard", {"board": "perps", "market": market, "limit": 20, "offset": offset})
    for row in page["rows"]:
        held = row["market_position"]
        name = row["handle"] + ("" if row.get("x_source") in STATED else "*")
        sides[held["side"]].append((held["notional_usd"] or 0, name))
    offset = page.get("next_offset")
print(f"{market}, read at {page['read_at']}. * = the name is not from the trader")
for side, held in sides.items():
    print(f"{side:<5}", ", ".join(f"{name} ${usd:,.0f}" for usd, name in held[:3]) or "nobody PNL can name")
```

It prints three names a side, each with its size. On 23 December 2026 at 16:17 UTC the three largest Bitcoin longs were $10.3M, $5.4M and $3.3M, the three largest shorts $82.7M, $37.2M and $11.7M.

For Bitcoin that is one request, out of the 30 a minute you have without a key.

Of all the dollars in these positions, 84% were short. Two accounts held most of that, so the split says more about those two than about the crowd. The answer changes all day: run the call, or look at the [live view](https://pnl.social/demo/btc).

## What each field means

| Field | Meaning |
| --- | --- |
| `rows[].handle`, `rows[].x`, `rows[].x_source` | The trader's name, the X account where one is known, and where that comes from |
| `rows[].market_position` | Side, size, `notional_usd`, entry, leverage and `observed_at`, the moment the position was read |
| `rows[].rank` | Place on the profit board of the window you asked for. Empty when the account is not ranked |
| `coverage.long`, `coverage.short` | Each side's dollars, its share and its single largest position |
| `next_offset` | Pass it as `offset` for the next page. Empty on the last one |

## Where a name comes from

`rows[].x_source` says who put the name to the account. Read it before you quote anybody.

| `x_source` | Who says so |
| --- | --- |
| `venue_profile`, `app_profile`, `web3` | The trader: a profile on the exchange or in a trading app, or an on-chain name record |
| `public_list` | A public list. Not a statement by that person or company, and it can be wrong |
| `terminal`, or empty | Not from the trader either |

The largest accounts are often named by a list only. So write "an account that a public list calls X", not "X is short".

## Three things to know before you use it

- **It is not the whole exchange.** On Hyperliquid every long has a short against it, so the full market is always even. This answer shows which side the traders PNL can name are on.
- **Only fresh positions count.** A position read more than 30 minutes ago is left out.
- **One account can tip the split.** Look at `largest` on each side before you call the crowd long or short.

## Other markets

Put another symbol in `market`: `HYPE`, `ETH`, `SOL`. Stocks and indices on Hyperliquid carry the prefix `xyz:`, for example `xyz:NVDA`. At 15:39 UTC the largest long PNL named in HYPE was smartestmoney ($90.7M).

More: [Hyperliquid wallet tracker](hyperliquid-wallet-tracker.md) · [Hyperliquid MCP server](hyperliquid-mcp-server.md) · [All data tools](README.md#data-tools)
