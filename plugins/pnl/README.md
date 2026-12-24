# PNL

Ask Claude who is long Bitcoin on Hyperliquid and who is short, compare traders or find the first recorded calls on a Solana token.

## What it adds

- **The PNL MCP server** at `https://pnl.meme/v1/mcp`: read-only tools for who a trader is and what they hold, who
  ranks on the leaderboards, what a token is doing and who called it, what X is saying, a wallet's trades, fresh
  Solana launches and the Hyperliquid perps market.
- **The `pnl-trader-data` skill**, which tells Claude which tool answers which question and how to report the
  answer: name the trader, give the record with its window and clock, and never turn the data into financial advice.

## Install

In Claude Code:

```
/plugin marketplace add 0motionguy/pnl-trader-kit
/plugin install pnl@pnl-trader-kit
```

## Use it

Ask in plain words: "who is long Bitcoin right now, and who is short?", "who are the top perps traders this week?",
"who called $BONK?", "compare these two traders", "what is trending on Solana right now?". Nothing to set up: leave
the optional PNL key field empty.

## Data tools

These reads work without a key. The connected server also offers trading and plan tools.
For research, allow only the data tools below. A PNL key cannot sign a wallet transaction.

| Tool | What it answers | Main arguments |
| --- | --- | --- |
| `get_trader` | One trader's record: P&L by window, volume and trades; for a perps account, open positions and recent fills | `handle`, or `id` from a leaderboard row |
| `compare_traders` | 2 to 20 traders side by side: board row, caller score and P&L windows | `handles` |
| `get_leaderboard` | Ranked traders by board and window, a page at a time; with a market, who is long and who is short it, the largest position first, and the largest per side in `coverage` | `board` (world, traders, pump-traders, perps, ultra, clans), `window` (24h, 7d, 30d), `market` (BTC, HYPE, xyz:NVDA), `offset` |
| `get_token` | One token: market cap, liquidity, calls, the callers' records, security, risks and mindshare | `token`: Solana mint, EVM address or ticker |
| `get_token_history` | The calls recorded on a token in a window, up to 200, with the market readings beside them | `ticker` or `contract`, `window` (1h, 24h, 7d) |
| `get_coin` | Up to 25 Solana coins at once: price, volume windows, trade flow, holders, safety, supply, all-time high, fees | `mints` |
| `get_pulse` | Coins launched on Solana in the last minute and graduated in the last hour, per launchpad | none |
| `get_call_feed` | The newest calls recorded, newest first: token, caller, market cap at the call | `limit` |
| `get_trending_tokens` | The radar: ranked hot tokens with the day's callers, smart money and risks | `chain` (any, sol, rh), `limit` |
| `get_mindshare` | Which tokens the crowd is calling in a window, by share of distinct callers | `window` (5m to 24h), `limit` |
| `get_theses_feed` | The live feed of calls in a window: arrivals, call rate, and tokens ranked by share of callers with the reasons given | `window`, `limit` |
| `get_x_mentions` | X posts PNL has read for a handle or ticker: the handle, PNL's reading and the post link, never the post text | `handle` or `ticker` |
| `get_pump_feed` | Fresh pump.fun launches being watched: score, security, cap when watched, peak since | `limit` |
| `get_wallet_trades` | One Solana wallet's on-chain buys and sells with size and time | `wallet`, `days`, `limit` |
| `get_perps_market` | Hyperliquid perps volume, open interest and active traders by day, with builder-code totals | `window` (7d, 30d, 90d, 365d) |
| `get_market_platforms` | Trading terminals, launchpads or chains ranked by volume | `kind`, `window` (1d, 7d, 30d), `limit` |
| `get_started` | How to connect, what this connection can read, and three calls to start with | none |
| `get_usage` | What this connection has used today | none |

## Data

The plugin sends the tool arguments you ask about (a handle, a ticker, a Solana mint, a wallet address, a window)
to pnl.meme and includes a PNL key in the `Authorization` header if you enter one.
See [the API reference](https://pnl.social/docs/mcp), [privacy policy](https://pnl.meme/privacy) and [terms](https://pnl.social/terms).
Help: https://pnl.social/support or hello@pnl.social.
