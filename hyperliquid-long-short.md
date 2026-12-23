# Who is long and who is short Bitcoin on Hyperliquid right now?

Ask PNL's `get_leaderboard` tool for the board `perps` with `market: "BTC"`. It names the Hyperliquid traders who hold Bitcoin, with each one's side and size, and adds up both sides in dollars. No key is needed. On 23 December 2026 at 15:43 UTC the largest short it named was FasanaraCapital ($81.5M), the largest long UnRektCapital ($10.2M).

## The call

```sh
curl https://pnl.meme/v1/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_leaderboard","arguments":{"board":"perps","window":"7d","market":"BTC","limit":20}}}'
```

In Claude, ChatGPT, Codex or Cursor, connect `https://pnl.meme/v1/mcp` and ask: "Who is long Bitcoin right now, and who is short?" Setup for each client: [guides](https://pnl.social/integrations).

## The answer on 23 December 2026, 15:43 UTC

The three largest positions on each side. Each was read from Hyperliquid between 15:36 and 15:40.

| Long | Size | Short | Size |
| --- | --- | --- | --- |
| UnRektCapital | $10.2M | FasanaraCapital | $81.5M |
| DogeRetroSeer | $5.3M | John Wick | $36.9M |
| Wanyewest69 | $3.3M | MP05 | $11.6M |

Of all the dollars in these named positions, 84% were short. Most of that was two traders, so the split says more about FasanaraCapital and John Wick than about the crowd. The answer changes all day: run the call, or look at the [live view](https://pnl.social/demo/btc).

## What each field means

| Field | Meaning |
| --- | --- |
| `rows[].handle`, `rows[].x` | The trader's name, and the X account where one is known |
| `rows[].market_position` | Side, size, `notional_usd`, entry, leverage and `observed_at`, the moment the position was read |
| `rows[].rank` | Place on the profit board of the window you asked for. Empty when the account is not ranked |
| `coverage.long`, `coverage.short` | Each side's dollars, its share and its single largest position |
| `next_offset` | Pass it as `offset` for the next page. Rows come in rank order, not by size |

## Three things to know before you use it

- **It is not the whole exchange.** On Hyperliquid every long has a short against it, so the full market is always even. This answer shows which side the traders PNL can name are on.
- **Only fresh positions count.** A position read more than 30 minutes ago is left out.
- **One account can tip the split.** Look at `largest` on each side before you call the crowd long or short.

## Other markets

Put another symbol in `market`: `HYPE`, `ETH`, `SOL`. Stocks and indices on Hyperliquid carry the prefix `xyz:`, for example `xyz:NVDA`. At 15:39 UTC the largest long PNL named in HYPE was smartestmoney ($90.7M).

More: [Hyperliquid wallet tracker](hyperliquid-wallet-tracker.md) · [Hyperliquid MCP server](hyperliquid-mcp-server.md) · [All data tools](README.md#data-tools)
