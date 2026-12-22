# Hyperliquid MCP server for trader positions and leaderboards

Yes, there is an MCP server for Hyperliquid trader positions and leaderboards. PNL runs one at `https://pnl.meme/v1/mcp`. It ranks Hyperliquid perps traders by profit over 24 hours, 7 days or 30 days, shows the X handle behind a row where one is known, and returns an account's last read open positions with side, size, entry price, leverage and unrealised PnL. Connecting and reading need no key and no wallet.

On 22 December 2026 at 13:04 UTC the 7-day board ranked 17,498 accounts. First was [koolkrypto223](https://x.com/koolkrypto223), up $1.68M over seven days (figure read at 08:01 UTC), long HYPE and LIT and short BTC. Run the calls below for the current answer.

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

The answer's `positions` lists the open positions: market, side, size, notional, entry, mark, leverage and unrealised PnL. Beside it, `book` carries the read time and says whether the positions are `fresh`; a fresh book is at most 30 minutes old. Most accounts are read less often than that: on 22 December 2026 at 13:04 UTC, 1,871 of 14,511 had a fresh book, so check the status before you act on it. Use the row's `id`, because not every handle can be looked up by name yet.

## Which ranked traders are long or short one market?

Add `market` to the leaderboard call, for example `"market": "HYPE"`. The answer counts holders on each side and names the traders. At 13:04 UTC on 22 December 2026, 110 of the ranked accounts with a fresh book held HYPE: 86 long and 24 short. The `coverage` block says how many accounts were read, so an agent can tell a full count from a partial one.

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

More: [See what top traders buy from ChatGPT or Claude](chatgpt-claude-top-crypto-traders.md) · [Copy trading without holding user funds](copy-trading-api.md) · [All data tools](README.md#20-public-data-tools)
