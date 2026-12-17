# PNL

Named traders, their live trades, calls and records across Solana memecoins and Hyperliquid perps, inside Claude.
Other tools show the asset; PNL shows the trader.

## What it adds

- **The PNL MCP server** at `https://pnl.meme/v1/mcp`: 18 read-only tools for who a trader is, who is winning on
  the leaderboards, what a token is doing and who called it, what X is saying, a wallet's trades, fresh pump.fun
  launches and the Hyperliquid perps market.
- **The `pnl-trader-data` skill**, which tells Claude which tool answers which question and how to report the answer:
  name the trader, give the record with its window and clock, and never turn the data into financial advice.

## Install

In Claude Code (2.1.275 or later):

```
/plugin install pnl --marketplace 0motionguy/pnl-trader-kit
```

## Use it

Ask in plain words: "who are the best perps traders this week?", "who called $BONK?", "compare these two traders",
"what is trending on Solana right now?". No key is needed: without one the server answers on its public tier
(30 requests a minute, 20 rows a call). For higher limits and the keyed tools, mint a free key at
https://pnl.meme/api and set it in your shell before you start Claude Code:

```sh
export PNL_KEY="paste your key here"
```

Plans: https://pnl.social/api. Docs: https://pnl.social/agents.

## Data

The plugin sends the tool arguments you ask about (a handle, a ticker, a Solana mint, a wallet address, a window)
to pnl.meme, and your `PNL_KEY` in the `Authorization` header when you set one. It stores nothing itself and never
moves money: every tool is read-only. Privacy policy: https://pnl.meme/privacy. Terms: https://pnl.meme/terms.
