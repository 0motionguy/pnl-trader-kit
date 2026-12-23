"""Print a Hyperliquid trader's open positions, then every change. No key, standard library only.

    python examples/track_trader.py koolkrypto223        # look again every 5 minutes
    python examples/track_trader.py koolkrypto223 60     # every 60 seconds

The name is the one PNL's perps leaderboard shows (python examples/leaderboard.py).
"""
import sys
import time

from leaderboard import call_tool


def read(name: str) -> tuple[dict, dict]:
    """The book (its status and read time) and the open positions, by market."""
    trader = call_tool("get_trader", {"handle": name, "limit": 20})
    if "positions" not in trader:
        sys.exit(f"PNL holds no Hyperliquid positions for {name}")
    found = trader["positions"]
    while trader.get("next_position_offset") is not None:  # more than 20 positions: later pages go by account id
        trader = call_tool("get_trader", {"id": trader["actor_id"], "limit": 20, "position_offset": trader["next_position_offset"]})
        found += trader["positions"]
    return trader["book"], {p["market"]: (p["side"], p["size"]) for p in found}


def changes(old: dict, new: dict) -> list[str]:
    """
    >>> changes({"BTC": ("short", 2), "HYPE": ("long", 5)}, {"BTC": ("short", 3), "SOL": ("long", 1)})
    ['BTC: short 2 -> short 3', 'HYPE: closed long 5', 'SOL: opened long 1']
    """
    lines = []
    for market in sorted(old.keys() | new.keys()):
        before, after = old.get(market), new.get(market)
        if before == after:
            continue
        if before is None:
            lines.append(f"{market}: opened {after[0]} {after[1]}")
        elif after is None:
            lines.append(f"{market}: closed {before[0]} {before[1]}")
        else:
            lines.append(f"{market}: {before[0]} {before[1]} -> {after[0]} {after[1]}")
    return lines


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    name, wait = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 300
    try:
        book, known = read(name)
    except RuntimeError as error:  # the server's own words, for example when to retry
        sys.exit(str(error))
    print(f"{name}, {book['status']} book, read at {book['observed_at']}")
    for market, (side, size) in known.items():
        print(f"  {market}: {side} {size}")
    while True:
        time.sleep(wait)
        try:
            book, now = read(name)
        except (RuntimeError, OSError) as error:  # over the limit, or the network: try again next round
            print(error)
            continue
        # A stale book is an old reading, not a trade: wait for a fresh one.
        if book["status"] == "fresh":
            for line in changes(known, now):
                print(book["observed_at"], line)
            known = now
