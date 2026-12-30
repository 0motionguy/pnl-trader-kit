# PNL trader kit: Hyperliquid trader API and crypto KOL calls for AI agents

A Hyperliquid trader API and MCP server: ask who is long Bitcoin right now and who is short, see the top traders of the week, compare two of them or find out who called a Solana memecoin.
The data comes from PNL's [MCP server](https://pnl.social/agents). Its 20 read tools answer without a key or a wallet. Your agent can also trade: it sends the order, and your own wallet decides ([how](#let-your-agent-trade)).

![Claude is asked "Who is long Bitcoin, and who is short?" PNL answers with six ranked Hyperliquid traders by name and the size of each open position, read on 22 December 2026](assets/pictures/pnl-ask.jpg)

The picture shows six traders from the profit ranking. The largest positions are often held by others: [who is long and who is short, by size](hyperliquid-long-short.md).

[Open the PNL Terminal](https://terminal.pnl.social) · [What it is](https://terminal.pnl.social/about/) · [Explore the API](https://pnl.social/api) · [Preview a paid read](https://pnl.social/api#pay-per-call)

**Guides:** [Who is long and who is short Bitcoin right now?](hyperliquid-long-short.md) · [Hyperliquid wallet tracker](hyperliquid-wallet-tracker.md) · [Hyperliquid MCP server: positions and leaderboards](hyperliquid-mcp-server.md) · [Let ChatGPT or Claude see what top traders buy](chatgpt-claude-top-crypto-traders.md) · [Copy trading without holding user funds](copy-trading-api.md) · [KOL calls API](kol-calls-api.md)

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
```

**Claude app, or anywhere you only want to ask.** A second, smaller address: `https://pnl.social/mcp`. Five tools that only read, no key, nothing that prepares a trade.
[The steps in the Claude app](https://pnl.social/docs/mcp)

For keyed use in Codex, add `bearer_token_env_var = "PNL_KEY"` to the same section after setting the environment
variable. See [setup guides for other clients](https://pnl.social/integrations).

## Try it without an agent

The examples call the live server with no key and no dependencies.

```sh
python examples/leaderboard.py                    # top Hyperliquid perps traders this week
python examples/long_short.py                     # the largest named Bitcoin longs and shorts
python examples/track_trader.py koolkrypto223     # one trader's open positions, then every change
node examples/pulse.ts                            # Solana launches in the last minute, and what is trending (Node 22.18+)
```

The server takes one JSON-RPC message per POST and keeps no session:

```sh
curl https://pnl.meme/v1/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_pulse","arguments":{}}}'
```

## Let your agent trade

A PNL key never moves money. There are two ways, and in both your own wallet has the last word.

**You approve each trade with one tap, in the PNL Terminal.** Add the terminal's own MCP server, with the same free PNL key:

```sh
claude mcp add --transport http pnl-trade https://terminal.pnl.social/api/pnl/agents/mcp --header "Authorization: Bearer $PNL_KEY"
```

Open [the terminal](https://terminal.pnl.social), sign in with X or Google and paste the same key under Agents. Then tell your agent: "Long BTC for $50."
The ticket waits ten minutes for your tap, and nothing moves before it. On 25 December 2026 a real one was filled 1.3 seconds after the tap.
[How it works, step by step](https://terminal.pnl.social/agents/)

| Tool on `pnl-trade` | What it asks you for |
| --- | --- |
| `propose_perps` | A long, a short or a close on a Hyperliquid crypto market |
| `propose_trade` | The sale of a Solana token you hold |
| `propose_copy`, `propose_follow` | To copy or follow a trader; you set the size and the limits |
| `list_proposals` | Nothing: it shows what became of each ticket |

**Your agent signs with its own wallet.** The tools on `https://pnl.meme/v1/mcp` prepare the order and your agent's wallet signs it:
an entry with stop and target in one signature, a trailing stop and a TWAP that go on with your agent closed, and swaps on Solana.
[Agent instructions](https://pnl.social/.well-known/agent-skills/pnl-trading/SKILL.md)

## Data tools

The tools below only read data. On 23 December 2026 we called each one without a key, and each answered. Check
`tools/list` for your connection and allow only the reads you need.

| Tool | What it answers |
| --- | --- |
| `get_started` | Who you are to the server, how a key is minted or bought, the plans. Free. |
| `get_usage` | Your plan and today's allowance. Free. |
| `get_offer` | The data access this key can add, what each option opens and costs, and how to pay. Free. |
| `get_trader` | A trader by handle, passport ID or leaderboard row: board PnL, volume, plays, linked accounts, and a Hyperliquid trader's open positions. |
| `compare_traders` | 2 to 20 handles in one table: board row, caller score and stored PnL windows. |
| `copy_feed` | A leader's newest trades from PNL's record, each with the call that would copy it from your own wallet; you choose the size and sign. A Solana wallet answers without a key, a Hyperliquid account needs the Starter plan. |
| `get_leaderboard` | Ranked traders by board (world, traders, pump-traders, perps, ultra, clans) and window (24h, 7d, 30d). With `market`, for example BTC: who is long, who is short, and each side's size. The largest position comes first; the largest per side is also in `coverage`. |
| `get_token` | A token's cap, liquidity, calls, caller records, security, risks and mindshare, by Solana mint, EVM address or ticker. |
| `get_token_history` | The calls recorded on one token in a window, up to 200 of them, with the market readings beside them. |
| `get_coin` | Up to 25 Solana mints: price, 5m to 24h windows, flow and holders. |
| `get_pulse` | Coins launched on Solana in the last minute and graduated in the last hour, per launchpad. |
| `get_call_feed` | The newest calls recorded: token, caller, cap at the call. |
| `get_trending_tokens` | The ranked hot list across chains, with the reading behind each rank. |
| `get_mindshare` | Which tokens the crowd is calling in a window (5m to 24h). |
| `get_theses_feed` | The live feed of calls in a window. |
| `get_pump_feed` | Fresh pump.fun launches PNL is watching: score, security, cap at the watch, peak since. |
| `get_perps_market` | Hyperliquid's perps volume (main exchange only), open interest (all exchanges) and active traders per closed UTC day, and builder codes. |
| `get_market_platforms` | Trading terminals, launchpads and chains ranked over 1d, 7d or 30d. |
| `get_wallet_trades` | One Solana wallet's trade history read off the chain: every buy and sell with size and clock. |
| `get_x_mentions` | X posts PNL has read, by handle or ticker: the handle, the reading and the post URL, never the post text. |

Use the [live REST specification](https://pnl.meme/v1/tools/openapi) for current inputs and access requirements.

**Trade and plan tools.** The same server also lists tools that act, 30 tools in all on 23 December 2026. `build_swap`
and `send_swap` prepare and relay a Solana swap. `perps_order`, `perps_trailing_stop`, `perps_twap`, `perps_modify`,
`perps_leverage`, `perps_cancel` and `approve_builder_fee` prepare Hyperliquid actions. Your own wallet signs each one;
a PNL key cannot. `buy_plan` claims data access you have paid for. Leave them switched off if you only want to read.

## Keys and limits

| | Limit | How |
| --- | --- | --- |
| No key | 30 requests a minute, up to 20 rows a call. Shared by everyone without a key: when it is full, the answer says when to retry | Nothing to do |
| Free key | 500 calls a day, 30 a minute. The first 7 days run on Starter, once per internet connection every 30 days | [Get a free key](https://pnl.social/dashboard), sign in with Google |
| Pay per read | 0.01 USDC per successful x402 request on Base or Solana | [Preview the price](https://pnl.social/api#pay-per-call) |
| Starter, $29 for 30 days | 10,000 calls a day, 120 a minute, 1 live stream | [Pay by card or crypto](https://pnl.social/pricing) |
| Star, $89 for 30 days | 50,000 calls a day, 300 a minute, 5 live streams | [Pay by card or crypto](https://pnl.social/pricing) |

For a one-off API request, [open a Hyperliquid quote](https://pnl.social/x402/v1/hyperliquid/top-traders).
An unsigned request returns HTTP 402 with payment terms and costs nothing. Review the quote before paying.
Keep the original URL and query parameters when retrying. [Download the unsigned Postman examples](https://pnl.social/pnl-market-data.postman_collection.json).

The examples read an optional `PNL_KEY` environment variable. In the Claude Code plugin, use the optional
PNL key setting. Keep keys out of prompts, screenshots and source control.

If you write your own client in Python with `urllib`, set a `user-agent` header: the default one is refused with 403.
`requests`, `httpx` and the MCP SDKs work as they are.

## New in December 2026

- 25 December: in the PNL Terminal, one press at the chart opens a long or a short, and what your perps account lacks comes from your wallet by itself.
- 25 December: one press adds margin to a cross position that is close to its liquidation.
- 25 December: an agent's trade waits in the PNL Terminal for one tap from you.
- 25 December: plans by card, month by month, or by crypto for 30 days.
- 24 December: ten keys on one login, and [a smaller address](https://pnl.social/docs/mcp) for the Claude app that only reads.
- 23 December: stop and target in the same signature as the entry, trailing stop, TWAP, and stocks on Hyperliquid.
- 22 December: who is long and who is short, [the largest position first](hyperliquid-long-short.md).

The terminal shows the same traders on a live chart. It trades [318 perps on Hyperliquid](https://terminal.pnl.social/markets/), stocks and gold among them, and
coins on Solana, Base, BNB Chain, Ethereum and Robinhood Chain. One press at the chart opens a long or a short; TWAP, Scale and Swarm orders are paid from the same balance. It [copies a trader by name](https://terminal.pnl.social/copy-trading/): one trade, what they hold now, or every trade while the terminal is open.

## What is in this repo

| Path | What it is |
| --- | --- |
| `.claude-plugin/marketplace.json` | The Claude Code marketplace `pnl-trader-kit` |
| `plugins/pnl-hyperliquid/` | A small plugin for Google Antigravity: one hosted server, `https://pnl.social/mcp`, with five tools that only read |
| `plugins/pnl/` | The `pnl` plugin: the server (`.mcp.json`) and the `pnl-trader-data` skill, which tells the agent which tool answers which question |
| `gemini-extension.json` | The Gemini CLI extension |
| `server.json` | The MCP Registry entry `meme.pnl/pnl-trader-kit` |
| `openapi.json` | A snapshot of the REST specification from 17 December 2026; the [live one](https://pnl.meme/v1/tools/openapi) has more routes |
| `examples/` | `leaderboard.py`, `long_short.py`, `track_trader.py` and `pulse.ts` |

## Without code: the same data on Apify and in other agents

Free, no key. Each one runs in the browser and gives a table, JSON or CSV.

- [Hyperliquid whale tracker](https://apify.com/pnlsocial/hyperliquid-whale-tracker): who is long and who is short, by name, largest position first
- [Hyperliquid leaderboard](https://apify.com/pnlsocial/hyperliquid-top-traders): top perps traders by name over 24 hours, 7 or 30 days
- [Hyperliquid volume and open interest by day](https://apify.com/pnlsocial/hyperliquid-market-stats)
- [Pump.fun and memecoin leaderboard](https://apify.com/pnlsocial/solana-memecoin-top-traders)
- [Memecoin tracker and KOL calls](https://apify.com/pnlsocial/memecoin-trending-radar)

Plugins for Hermes Agent and Dify: [pnl-agent-plugins](https://github.com/0motionguy/pnl-agent-plugins).

## Links

- Agents and setup guides: https://pnl.social/agents
- Docs: https://pnl.social/docs/mcp
- The app for traders: https://pnl.meme
- Who runs PNL: Mirko, its founder ([about](https://pnl.social/about), [@itsmiroko](https://x.com/itsmiroko)). Write to hello@pnl.social
- Support: https://pnl.social/support · Terms: https://pnl.social/terms · Privacy: https://pnl.social/privacy

## License

The files in this repo are MIT licensed (see [LICENSE](LICENSE)). Use of the PNL server and its data is covered by
PNL's terms: https://pnl.social/terms.
