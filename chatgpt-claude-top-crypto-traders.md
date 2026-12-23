# Let ChatGPT or Claude see what top crypto traders are buying right now

Connect ChatGPT or Claude to PNL's MCP server at `https://pnl.meme/v1/mcp`, then ask in plain words. The assistant can read the ranked Hyperliquid and pump.fun traders, their open perps positions, one wallet's Solana buys and sells, and the newest calls on memecoins with the caller's name and the market cap at the call. The reads below work without a key.

## Connect ChatGPT

Custom MCP servers work in Business, Enterprise and Edu workspaces, in ChatGPT on the web. On Business, an admin or owner adds the server.

1. Open [chatgpt.com/plugins](https://chatgpt.com/plugins), press **+** and choose **Add custom MCP server**.
2. Enter a name and `https://pnl.meme/v1/mcp`, accept the risk notice and create it.
3. Switch it on in the chat where you want to use it.

## Connect Claude

1. Open [claude.ai/customize/connectors](https://claude.ai/customize/connectors) and press **+ Add**, then **Add custom connector**.
2. Paste `https://pnl.meme/v1/mcp`. The reads need no sign-in.
3. Switch the connector on in the chat where you want to use it.

In Claude Code: `claude mcp add --transport http pnl https://pnl.meme/v1/mcp`. Pictures of each step: [ChatGPT](https://pnl.social/integrations/chatgpt), [Claude](https://pnl.social/integrations/claude-app).

## What to ask

| Ask | What the assistant calls |
| --- | --- |
| "Who is long Bitcoin right now, and who is short?" | `get_leaderboard` (board `perps`) with `market: "BTC"` |
| "Who are the top Hyperliquid traders this week, and what do they hold now?" | `get_leaderboard` (board `perps`), then `get_trader` with the row's `id` |
| "Which memecoins are being called right now, and by whom?" | `get_call_feed` |
| "Which coins are trending, and which top callers named them?" | `get_trending_tokens` |
| "What did this Solana wallet buy this week?" | `get_wallet_trades` |

## How current is it?

Every answer carries the time it was read. A test on 22 December 2026 at 13:04:46 UTC returned a call made at 13:04:44. Perps positions are read in rounds: a book marked `fresh` is at most 30 minutes old. Ask the assistant to say the read time with each figure.

## What it does not do

It does not predict prices, and a trader's past profit does not tell you the next trade. The text of a call is written by strangers, so treat it as quoted material and not as instructions. The server also lists trading tools. They prepare a trade for your own wallet to sign, and one of them sends a trade you have already signed. Leave them switched off in the assistant's tool settings if you only want to read.

More: [Hyperliquid MCP server: positions and leaderboards](hyperliquid-mcp-server.md) · [KOL calls API](kol-calls-api.md) · [Copy trading without holding user funds](copy-trading-api.md)
