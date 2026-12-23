# Hyperliquid MCP server for trader positions and leaderboards

Yes, there is an MCP server for Hyperliquid trader positions and leaderboards. PNL runs one at `https://pnl.meme/v1/mcp`. It ranks Hyperliquid perps traders by profit over 24 hours, 7 days or 30 days, shows the X handle behind a row where one is known, and returns an account's last read open positions with side, size, entry price, leverage and unrealised PnL. Connecting and reading need no key and no wallet.

The board moves all day, so this page prints no names or profits. Run the calls below for the current answer.

## Connect

```json
{ "mcpServers": { "hyperliquid-traders": { "url": "https://pnl.meme/v1/mcp" } } }
```

Claude Code: `claude mcp add --transport http pnl https://pnl.meme/v1/mcp`. Steps for ChatGPT, Codex, Cursor and others are in the [setup guides](https://pnl.social/integrations).

## Who leads the Hyperliquid leaderboard?

`get_leaderboard` with `board: "perps"` and `window: "24h"`, `"7d"` or `"30d"`. Each row has rank, handle, name, X handle, PnL per window, volume and the largest open positions.

```sh
curl https://pnl.meme/v1/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_leaderboard","arguments":{"board":"perps","window":"7d","limit":5}}}'
```

## What does a trader hold right now?

Take the `id` of a leaderboard row and pass it to `get_trader`:

```json
{ "name": "get_trader", "arguments": { "id": "<id from the leaderboard row>" } }
```

The answer's `positions` lists the open positions: market, side, size, notional, entry, mark, leverage and unrealised PnL. Beside it, `book` carries the read time and says whether the positions are `fresh`; a fresh book is at most 30 minutes old. Many accounts are read less often than that, so check the status before you act on it. The name works too: `{ "handle": "<name from the leaderboard>" }`. On 23 December 2026 we looked up the 20 top ranked names of the 7-day board, and each was found. Use the `id` when two traders share a name.

## Which ranked traders are long or short one market?

Add `market` to the leaderboard call, for example `"market": "HYPE"`. The answer counts holders on each side and names the traders, in order of profit and not by size: the largest position per side is in `coverage.long.largest` and `coverage.short.largest`. The `coverage` block also says how many accounts were read, so an agent can tell a full count from a partial one. A worked example with names and sizes: [Who is long and who is short Bitcoin right now?](hyperliquid-long-short.md)

## Limits

| Access | Limit |
| --- | --- |
| No key | 30 requests a minute, 20 rows a call |
| [Free key](https://pnl.social/dashboard) | 500 calls a day, 30 a minute |
| [Paid plans](https://pnl.social/pricing) | Higher limits, live streams and trade history |

## When another server fits better

- You want to manage your own account, sub-accounts or vaults: use a server built on the official Hyperliquid SDK.
- You want an on-chain copy of every order: read Hyperliquid's own [info endpoint](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/info-endpoint).
- You want to know who the traders are, how they rank and what they hold: that is what this one is for.

More: [See what top traders buy from ChatGPT or Claude](chatgpt-claude-top-crypto-traders.md) · [Hyperliquid wallet tracker](hyperliquid-wallet-tracker.md) · [Copy trading without holding user funds](copy-trading-api.md) · [All data tools](README.md#data-tools)
