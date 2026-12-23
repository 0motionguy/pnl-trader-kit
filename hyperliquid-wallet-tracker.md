# Hyperliquid wallet tracker: follow a trader by address or by name

Every Hyperliquid account is public. With an address, ask Hyperliquid's own `clearinghouseState` endpoint for its open positions. With only a name, ask PNL's `get_trader`: it finds the trader by the name on the leaderboard and returns the open positions with side, size, entry and read time. Neither needs a key. The script below follows one trader and prints every change.

## By name: a tracker in one file

[`examples/track_trader.py`](examples/track_trader.py) uses only Python's standard library.

```sh
git clone https://github.com/0motionguy/pnl-trader-kit
cd pnl-trader-kit
python examples/track_trader.py koolkrypto223 60
```

What it printed on 23 December 2026, shortened:

```
koolkrypto223, fresh book, read at 2026-12-23T15:40:26.497Z
  HYPE: long 242501.01
  LIT: long 1681482
  BTC: short 47.86183
  SOL: short 16139.5
```

After that it prints a line only when a position opens, closes or changes size. The number is the count of coins or contracts, not dollars.

Pick a name from the live board first: `python examples/leaderboard.py`. On 23 December 2026 we looked up the 20 top ranked names of the 7-day board, and each was found.

## By address: Hyperliquid's own endpoint

```sh
curl https://api.hyperliquid.xyz/info \
  -H 'content-type: application/json' \
  -d '{"type":"clearinghouseState","user":"<0x address>"}'
```

`assetPositions` holds the open positions and `marginSummary` the account value. This is the source, read at the moment you ask. It does not tell you whose account it is.

One call covers one group of markets. Without `dex` you get the main crypto perps only. Stocks, indices and other markets sit in separate groups (11 groups in all on 23 December 2026): list them with `{"type":"perpDexs"}` and ask again for each, for example with `"dex":"xyz"`, or a large position can be missing from your answer. The fields are in [Hyperliquid's documentation](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/info-endpoint/perpetuals).

## Which one to use

| You have | You want | Use |
| --- | --- | --- |
| An address | The positions this second | Hyperliquid's endpoint, or its WebSocket for every fill |
| A name | The positions, and how the trader did over 24 hours, 7 and 30 days | `get_trader` |
| Neither | Traders worth following | `get_leaderboard`, board `perps`, then `get_trader` |
| Several names | One table | `compare_traders`, 2 to 20 handles |

## Limits to know

- PNL reads accounts in rounds. `book.status` says `fresh` when the positions are at most 30 minutes old; the script ignores older ones, so an old reading never looks like a trade.
- Without a key you have 30 requests a minute. One trader every minute is one request, or a few when the account holds more than 20 positions. A [free key](https://pnl.social/dashboard) counts 500 calls a day.
- A fast trader can open and close between two looks. For every fill use Hyperliquid's WebSocket.
- Following a trader is not a reason to copy one: you see the position after it was taken, at another price.

More: [Who is long and who is short Bitcoin right now?](hyperliquid-long-short.md) · [Hyperliquid MCP server](hyperliquid-mcp-server.md) · [Top traders on pnl.social](https://pnl.social/traders)
