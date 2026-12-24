"""The largest named longs and shorts in one Hyperliquid market. No key, standard library only.

    python examples/long_short.py           # Bitcoin
    python examples/long_short.py HYPE      # or ETH, SOL, xyz:NVDA
"""
import sys

from leaderboard import call_tool

STATED = {"venue_profile", "app_profile", "web3"}  # the trader's own profile or record; every other name gets a *
market, sides, offset = sys.argv[1] if len(sys.argv) > 1 else "BTC", {"long": [], "short": []}, 0
while offset is not None and min(map(len, sides.values())) < 3:  # rows come largest position first, 20 a page
    page = call_tool("get_leaderboard", {"board": "perps", "market": market, "limit": 20, "offset": offset})
    for row in page["rows"]:
        held = row["market_position"]
        name = row["handle"] + ("" if row.get("x_source") in STATED else "*")
        sides[held["side"]].append((held["notional_usd"] or 0, name))
    offset = page.get("next_offset")
print(f"{market}, read at {page['read_at']}. * = the name is not from the trader")
for side, held in sides.items():
    print(f"{side:<5}", ", ".join(f"{name} ${usd:,.0f}" for usd, name in held[:3]) or "nobody PNL can name")
