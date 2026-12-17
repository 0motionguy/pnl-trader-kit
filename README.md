# PNL trader kit

Named traders, their live trades, calls and records across Solana memecoins and Hyperliquid perps, for AI agents.
Other tools show the asset; PNL shows the trader.

This repo connects your agent to PNL's remote MCP server at `https://pnl.meme/v1/mcp`: 18 read-only tools, no key
needed for the public tier. It holds the plugin for Claude Code, the extension for Gemini CLI, the registry entry,
the OpenAPI file and two runnable examples. The server itself is hosted by PNL; its source is not in this repo.

## Connect

**Claude Code**

```sh
claude plugin marketplace add 0motionguy/pnl-trader-kit
claude plugin install pnl@pnl-trader-kit
```

**Gemini CLI**

```sh
gemini extensions install https://github.com/0motionguy/pnl-trader-kit
```

**Cursor and other MCP clients** (Streamable HTTP)

```json
{ "mcpServers": { "pnl": { "url": "https://pnl.meme/v1/mcp" } } }
```

**Codex** (in `~/.codex/config.toml`)

```toml
[mcp_servers.pnl]
url = "https://pnl.meme/v1/mcp"
bearer_token_env_var = "PNL_KEY"
```

Step-by-step setup for each client, including ChatGPT, the Claude app, Grok, Hermes Agent and OpenClaw:
https://pnl.social/integrations.

## Try it without an agent

Both examples call the live server with no key and no dependencies.

```sh
python examples/leaderboard.py    # top Hyperliquid perps traders this week
node examples/pulse.ts            # Solana launches in the last minute, and what is trending (Node 22.18+)
```

The server takes one JSON-RPC message per POST and keeps no session:

```sh
curl https://pnl.meme/v1/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_pulse","arguments":{}}}'
```

## The 18 tools

Every tool is read-only. A PNL key reads data and can never move money.

| Tool | What it answers |
| --- | --- |
| `get_started` | Who you are to the server, how a key is minted or bought, the plans. Free. |
| `get_usage` | Your plan and today's allowance. Free. |
| `get_trader` | A trader by handle, passport ID or leaderboard row: board PnL, volume, plays, linked accounts. |
| `compare_traders` | 2 to 20 handles in one table: board row, caller score and stored PnL windows. |
| `get_leaderboard` | Ranked traders by board (world, traders, pump-traders, perps, ultra, clans, callers) and window (24h, 7d, 30d). |
| `get_token` | A token's cap, liquidity, calls, caller records, security, risks and mindshare, by Solana mint, EVM address or ticker. |
| `get_token_history` | Every call recorded on one token in a window, with the market readings beside them. |
| `get_coin` | Up to 25 Solana mints: price, 5m to 24h windows, flow and holders. |
| `get_pulse` | Coins launched on Solana in the last minute and graduated in the last hour, per launchpad. |
| `get_call_feed` | The newest calls recorded: token, caller, cap at the call. |
| `get_trending_tokens` | The ranked hot list across chains, with the reading behind each rank. |
| `get_mindshare` | Which tokens the crowd is calling in a window (5m to 24h). |
| `get_theses_feed` | The live feed of calls in a window. |
| `get_pump_feed` | Fresh pump.fun launches PNL is watching: score, security, cap at the watch, peak since. |
| `get_perps_market` | Hyperliquid's perps volume, open interest and active traders per closed UTC day, and builder codes. |
| `get_market_platforms` | Trading terminals, launchpads and chains ranked over 1d, 7d or 30d. |
| `get_wallet_trades` | One Solana wallet's trade history read off the chain: every buy and sell with size and clock. |
| `get_x_mentions` | X posts PNL has read, by handle or ticker: the handle, the reading and the post URL, never the post text. |

The same reads are available over REST: see [`openapi.json`](openapi.json) (OpenAPI 3.1, served live at
https://pnl.meme/v1/tools/openapi).

## Keys and limits

| | Limit | How |
| --- | --- | --- |
| No key | Public tier: 30 requests a minute, up to 20 rows a call | Nothing to do |
| Free key | 500 calls a day, 30 a minute, no payment card | Mint one at https://pnl.meme/api |
| Paid plans | From $49 for 30 days, paid in USDC from your own wallet | https://pnl.social/#pricing |

A key starts with `pnl_` and travels as the header `Authorization: Bearer <your key>`. For Claude Code and the
examples, set it in your shell before you start:

```sh
export PNL_KEY="paste your key here"
```

If you write your own client in Python with `urllib`, set a `user-agent` header: the default one is refused with 403.
`requests`, `httpx` and the MCP SDKs work as they are.

## What is in this repo

| Path | What it is |
| --- | --- |
| `.claude-plugin/marketplace.json` | The Claude Code marketplace `pnl-trader-kit` |
| `plugins/pnl/` | The `pnl` plugin: the server (`.mcp.json`) and the `pnl-trader-data` skill, which tells the agent which tool answers which question |
| `gemini-extension.json` | The Gemini CLI extension |
| `server.json` | The MCP Registry entry `meme.pnl/pnl-trader-kit` |
| `openapi.json` | A copy of the REST twin's OpenAPI file |
| `examples/` | `leaderboard.py` and `pulse.ts` |

## Links

- Agents and setup guides: https://pnl.social/agents
- Docs: https://pnl.social/docs#mcp
- The app for traders: https://pnl.meme
- Privacy: https://pnl.meme/privacy · Terms: https://pnl.meme/terms

## License

The files in this repo are MIT licensed (see [LICENSE](LICENSE)). Use of the PNL server and its data is covered by
PNL's terms: https://pnl.meme/terms.
