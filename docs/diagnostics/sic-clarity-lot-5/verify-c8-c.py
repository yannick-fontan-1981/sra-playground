"""Validate the reviewed station decisions using the public frames. Never writes admissions."""
import argparse
import json
from pathlib import Path
import re
import runpy

c7 = runpy.run_path(str(Path(__file__).with_name("verify-c7-c.py")))
WINDOW = {*range(102, 139), *range(145, 175)}
TRANSFERS = {108, 113, 120, 122, 123, 127, 128, 131, 154, 161}
CHECKS = WINDOW - TRANSFERS
REASONS = {130, *range(132, 139), 158, 160, 162}
CONTACTS = {"shape": {129, 170, 174}, "color": {114, 116, 118, 155, 157, 159}, "charge": {138, 162, 172}}
site = c7["site"]


def inspect(row, fields):
    n, f = row["sequence"], c7["choice"](row)
    cmd = row["command"]["id"]
    choice = row["summary"]["choice"]
    rev = lambda ref: int(re.search(r":revision:(\d+):", ref)[1])
    assert choice["evidence"] and all(rev(ref) <= rev(row["decisionRef"]) for ref in choice["evidence"])
    s, i, layout = f["step"], f["index"], f["model"]["layout"]
    assert f["kind"] == "cycle" and s["budget"] == f["budget"]
    if i:
        prev = choice["continuation"]
        assert prev["matched"] and prev["action"] == n-1 and prev["observationRef"] == row["decisionRef"]
    leg = s.get("walk", [])[i] if s.get("walk") else s
    assert f["input"] == leg["action"] == f"ACTION{cmd}"
    at = s["walk"][i-1]["step"] if i else f["current"]
    to, pitch, gauge = leg["step"], layout["pitch"], layout["reserve"]
    entry = [a + pitch*d for a, d in zip(at, c7["old"]["DELTAS"][cmd])]
    assert (n in TRANSFERS) == (entry != to)
    if n in TRANSFERS:
        assert s["effect"] == "transport" and s["entry"] == entry
    else:
        assert s["effect"] == next((k for k, v in CONTACTS.items() if n in v), None)
        assert f["contact"] == (to == f["target"]) == (s["effect"] is not None)
    before, after = [], []
    for frame, (x, y), record in ((row["publicBefore"]["frame"], at, before),
                                  (row["publicAfter"]["frame"], to, after)):
        assert [v for line in frame[y:y+pitch] for v in line[x:x+pitch]] == layout["actor"], n
        bar = frame[gauge["row"]][gauge["left"]:gauge["right"]]
        assert set(bar) <= {gauge["active"], gauge["depleted"]}
        record.extend([bar.count(gauge["active"]), c7["display"](frame, layout)])
    assert (before[1]["ink"] != after[1]["ink"]) == (n in CONTACTS["color"]), n
    assert (before[1]["mask"] != after[1]["mask"]) == (n in CONTACTS["shape"]), n
    stock = f["reserve"] - i
    assert before[0] == stock * gauge["cost"]
    forecast = stock - 1
    if n in CONTACTS["charge"]:
        refill = f["budget"]["refills"][0]
        assert stock == refill["before"] and refill["at"] == to and refill["after"] > stock
        forecast = refill["after"]
    if n in (102, 145):
        # A cost learned on a preceding board is tested, then contradicted.
        assert (gauge["cost"], before[0], after[0], forecast) == ((2, 42, 41, 20) if n == 102 else (1, 42, 40, 41))
        assert f"remaining {after[0]} pixels cover {41 if n == 102 else 20} moves" in fields[2]["legacy"]
    else:
        assert after[0] == forecast * gauge["cost"], n
    if n in TRANSFERS:
        return {}
    def candidate(index):
        texts = [o["text"] for o in fields[index]["options"] if o.get("text")]
        assert len(texts) == 1 and texts[0] != fields[index]["legacy"], (n, index)
        return texts[0]
    check = candidate(1)
    assert f"Verify the position of the piece at {site(to)}." in check, n
    assert f"forecast of {forecast} remaining moves" in check, n
    assert ("color changes while the shape remains unchanged" if n in CONTACTS["color"] else
            "shape changes while the color remains unchanged" if n in CONTACTS["shape"] else
            "displayed motif remains unchanged") in check, n
    out = {1: check}
    if n in REASONS:
        why = candidate(0)
        b, cost = f["budget"], f["distance"] - i
        stop = b["refills"][0]
        assert stock < cost and b["nextSteps"] == stop["steps"] and stop["at"] == f["target"]
        assert stop["before"] == stock - (stop["steps"] - i) + 1
        assert stop["after"] >= f["distance"] - stop["steps"]
        assert f"route requires {cost} moves" in why and f"reserve covers {stock} moves" in why
        if n <= 138:
            assert b["end"] == "exit" and b["endAt"] == layout["exit"]
            assert f"reach the exit at {site(layout['exit'])}" in why
        else:
            assert b["end"] == "station_test" and "exit" not in why
            assert "test the unverified effect of the station" in why
        label = c7["old"]["LABELS"][cmd]
        if n in CONTACTS["charge"]:
            assert f"{label} should reach the refill at {site(to)}" in why
        else:
            assert f"{label} should move the piece to {site(to)}" in why
            assert f"reach the refill at {site(stop['at'])} in {stop['steps'] - i} moves" in why
        assert f"increase the reserve from {stop['before']} moves to {stop['after']} moves" in why
        out[0] = why
    return out


def review(folder, rendered):
    source = (folder/"source.sha").read_text().strip()
    table = {r["n"]: r["fields"] for r in json.loads((folder/"fields.json").read_text())
             if r["game"] == "LS20" and r["n"] in WINDOW}
    seen = {}
    with (folder/"run.jsonl.audit.jsonl").open("rb") as stream:
        for raw in stream:
            match = re.search(rb'"code":"LS20".*?"kind":"action".*?"sequence":(\d+)', raw[:512])
            if not match or int(match[1]) not in WINDOW:
                continue
            n, row = int(match[1]), json.loads(raw)
            assert row["sourceSha"] == source and n not in seen
            seen[n] = inspect(row, table[n])
    assert list(seen) == sorted(WINDOW)
    assert {n for n, v in seen.items() if 1 in v} == CHECKS
    assert {n for n, v in seen.items() if 0 in v} == REASONS
    if rendered:
        browser = c7["old"]["browser"](rendered)
        for n, changed in seen.items():
            for idx in range(3):
                if idx in changed:
                    assert browser[n][idx][1:3] == ["composed_qualified", changed[idx]], (n, idx)
                else:
                    assert browser[n][idx][1:3] == ["prewritten", "Prewritten explanation · " + table[n][idx]["legacy"]], (n, idx)
    return {"game": "LS20", "decisions": len(seen), "levels": 2, "why": len(REASONS), "check": len(CHECKS),
            "observed": 0, "preservedTransfers": len(TRANSFERS), "revisedGaugeCosts": [102, 145],
            "browser": bool(rendered), "source": source}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("reader", type=Path)
    parser.add_argument("--rendered", type=Path)
    args = parser.parse_args()
    print(json.dumps(review(args.reader, args.rendered)))
