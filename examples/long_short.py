"""The largest named longs and shorts in one Hyperliquid market. No key, standard library only.

    python examples/long_short.py           # Bitcoin
    python examples/long_short.py HYPE      # or ETH, SOL, xyz:NVDA
"""
import sys

from leaderboard import call_tool

STATED = {"venue_profile", "app_profile", "web3"}  # the trader's own profile or record; every other name gets a *
market, rows, offset = sys.argv[1] if len(sys.argv) > 1 else "BTC", {}, 0
while offset is not None:  # rows come in profit order, 20 a page: read them all before you sort by size
    page = call_tool("get_leaderboard", {"board": "perps", "market": market, "limit": 20, "offset": offset})
    rows.update({row["id"]: row for row in page["rows"]})
    offset = page.get("next_offset")
print(f"{market}, read at {page['read_at']}. * = the name is not from the trader")
for side in ("long", "short"):
    held = [(row["market_position"]["notional_usd"] or 0, row["handle"] + ("" if row.get("x_source") in STATED else "*"))
            for row in rows.values() if row["market_position"]["side"] == side]
    print(f"{side:<5}", ", ".join(f"{name} ${usd:,.0f}" for usd, name in sorted(held, reverse=True)[:3]) or "nobody PNL can name")
