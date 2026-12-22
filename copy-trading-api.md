# Copy trading API without holding user funds

You can add copy trading to a bot, wallet or launchpad without holding user funds by splitting it in two: one service says what the leader just traded, and the user's own wallet signs the copy. PNL's `copy_feed` does the first half. It returns a trader's newest fills, and beside each fill the exact call that would copy it. PNL returns an unsigned transaction or order, your user signs it, and nobody but the user ever holds the key or the money.

## The flow

| Step | Call | Who acts |
| --- | --- | --- |
| 1. Pick a leader | `get_leaderboard` (board `perps` or `pump-traders`); keep the row's `actor_id` | Your app |
| 2. Read their newest fills | `copy_feed` with that `actor_id` as `leader`: a Solana wallet or a Hyperliquid account | Your app |
| 3. Set your own size | Fill `amount`, `usd` or `size` in the call you received | Your user, or your rules |
| 4a. Solana copy | `build_swap` returns an unsigned transaction, `send_swap` relays it once signed | The user's wallet signs |
| 4b. Hyperliquid copy | Once: `approve_builder_fee`, signed by the user's main wallet. Then `perps_order` returns each order to sign and post to Hyperliquid | The user's wallet signs |

## Example

```sh
curl https://pnl.meme/v1/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"copy_feed","arguments":{"leader":"<Solana wallet of the leader>","limit":2,"hours":24}}}'
```

One fill from a real answer on 22 December 2026, shortened, with the token left out:

```json
{
  "leader_fill": { "side": "buy", "mint": "<token>", "quote_asset": "USDC", "usd_value": 180.59, "at": "2026-12-22T01:35:56.000Z" },
  "copy": { "tool": "build_swap", "arguments": { "wallet": "<your Solana wallet>", "side": "buy", "mint": "<token>", "amount": "<lamports you spend>" } }
}
```

## Access

- A Solana wallet's swaps are open without a key.
- A Hyperliquid account's fills need the Starter plan. Prices are on [pnl.social/pricing](https://pnl.social/pricing).
- On shared capacity, `build_swap` builds one transaction a minute; a refusal says when to try again in `retry_after`.
- PNL's fee is inside each copied trade.

## What you still build yourself

- **Limits.** Largest size per trade, per day and per leader, and a stop. The feed reports what the leader did, not whether it suits your user.
- **Timing.** A copy fills after the leader and at another price. Skip a fill that is too old or a price that has moved too far.
- **Consent.** Show the trade before the signature. If a Hyperliquid API wallet signs orders for the user, it can trade but not withdraw, and it cannot sign the one-time approval in step 4b.

Copying a profitable trader can still lose money.

More: [Copy trading on pnl.social](https://pnl.social/copy) · [Hyperliquid MCP server](hyperliquid-mcp-server.md) · [All data tools](README.md#20-public-data-tools)
