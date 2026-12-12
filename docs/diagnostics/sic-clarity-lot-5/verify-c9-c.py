"""Audit the selected LS20 fields in chronological order.

python verify-c9-c.py reader_directory [--rendered chromium_directory]
No admissions are written. The C8 checks remeasure every landing, display and
gauge in the 67 decisions. C7 and its C6 witnesses run independently in CI.
"""
import argparse
import json
from pathlib import Path
import re
import runpy

c8 = runpy.run_path(str(Path(__file__).with_name("verify-c8-c.py")))
c7 = c8["c7"]
site, display = c7["site"], c7["display"]
MOVES = c8["TRANSFERS"]
STATIONS = c8["CONTACTS"]["color"] | c8["CONTACTS"]["shape"]
PRIOR_LANDING = {120: 108, 131: 127}
PRIOR_CONTACT = {116: 114, 118: 116, 157: 155, 159: 157, 174: 170}
RETAINED = {155: 118, 159: 114}
NAMES = {8: "red", 9: "blue", 12: "orange", 14: "green"}


def mapped(frame, entry, end, layout):
    """Rebuild a single landing from the initial band and maximal floor strip."""
    x, y = entry
    tx, ty = end
    dx, dy = (tx > x) - (tx < x), (ty > y) - (ty < y)
    p = layout["pitch"]
    assert abs(dx) + abs(dy) == 1 and p > 0
    left = x - 1 if dx == 1 else x + p if dx == -1 else x
    top = y - 1 if dy == 1 else y + p if dy == -1 else y
    band = {frame[top + i * abs(dx)][left + i * abs(dy)] for i in range(p)}
    assert len(band) == 1 and band.issubset(layout["bandInks"])

    def clear(a, b):
        return (0 <= b <= len(frame) - p and 0 <= a <= len(frame[0]) - p
                and all(line[a:a + p] == [layout["floor"]] * p for line in frame[b:b + p]))

    assert clear(x, y)
    while clear(x + p * dx, y + p * dy):
        x += p * dx
        y += p * dy
    assert [x, y] == end


def inspect(row, fields, maps, receipts):
    n = row["sequence"]
    chosen = c8["inspect"](row, fields)
    f = c7["choice"](row)
    m, s, b = f["model"], f["step"], f["budget"]
    layout = m["layout"]
    before, after = [row[k]["frame"] for k in ("publicBefore", "publicAfter")]
    if n in (102, 145):
        assert row["decisionRef"] == layout["evidence"]
        maps[row["decisionRef"]] = before
    if n not in MOVES | STATIONS:
        return chosen
    assert f["index"] == 0 and f["contact"] and b["nextSteps"] == 1
    start, result = [display(img, layout) for img in (before, after)]
    target = c7["glyph"](before, layout["exitBox"], layout["peerScale"])
    assert target == layout["wanted"]
    support = row["summary"]["choice"]["evidence"]
    command = c7["old"]["LABELS"][row["command"]["id"]]
    destination = site(s["step"])

    def candidate(i):
        options = [o for o in fields[i]["options"] if o.get("text")]
        assert len(options) == 1 and options[0]["text"] != fields[i]["legacy"], (n, i)
        assert re.fullmatch("[0-9a-f]{64}", options[0]["key"]), (n, i)
        return options[0]["text"]

    why = candidate(0)
    chosen[0] = why
    stock, cost = f["reserve"], f["distance"]
    amount = f"{cost} move" + ("s" if cost != 1 else "")
    assert f"projected route requires {amount} to" in why and f"reserve covers {stock} moves" in why
    if b["end"] == "exit":
        assert b["endAt"] == layout["exit"] and f"reach the exit at {site(b['endAt'])}" in why
    else:
        assert b["end"] == "station_test" and "test the unverified effect of the station" in why
    assert bool(b["refills"]) == (cost > stock)
    if b["refills"]:
        stop, = b["refills"]
        assert 1 < stop["steps"] <= stock and stop["before"] == stock - stop["steps"] + 1
        assert stop["at"] in layout["charges"] and stop["after"] >= cost - stop["steps"]
        assert f"refill at {site(stop['at'])} in {stop['steps']} moves" in why
        assert f"from {stop['before']} moves to {stop['after']} moves" in why

    if n in MOVES:
        assert start == result and s["entry"] != s["step"]
        edge, = [edge for edge in m["landings"] if edge["entry"] == s["entry"]]
        ref, = edge["evidence"]
        assert ref in support and edge["to"] == s["step"]
        if n in PRIOR_LANDING:
            earlier = receipts[PRIOR_LANDING[n]]
            assert (ref, s["entry"], s["step"]) == (earlier["ref"], earlier["entry"], earlier["landing"])
            assert "if the earlier transfer repeats" in why
        else:
            assert ref == layout["evidence"] and "if the transfer follows the earlier map" in why
            mapped(maps[ref], s["entry"], s["step"], layout)
        entry = site(s["entry"])
        assert f"{command} should bring the piece to the entry at {entry}" in why
        assert f"landing should be at {destination}" in why
        check = chosen[1] = candidate(1)
        assert f"landing at {destination} after the entry at {entry}" in check
        assert "displayed motif remains unchanged" in check and f"forecast of {stock-1} remaining moves" in check
    else:
        role = "color" if s["effect"] == "color" else "shape"
        property_ = "ink" if role == "color" else "mask"
        assert f["shown"] == start and start[property_] != target[property_]
        assert s["step"] == layout[role] and f"at {destination}" in why
        assert candidate(1) == chosen[1]
        if role == "color":
            assert f"exit requires {NAMES[target['ink']]}" in why and NAMES[start["ink"]] in why
        else:
            assert "displayed shape differs from the shape of the exit" in why
        if n in PRIOR_CONTACT:
            prior = receipts[PRIOR_CONTACT[n]]
            assert prior["ref"] in support and prior["after"] == start and prior["landing"] == s["step"]
            assert f"earlier contact changed the {role}" in why
            if role == "color":
                assert f"from {NAMES[prior['before']['ink']]} to {NAMES[start['ink']]}" in why
        if n in RETAINED:
            prior = receipts[RETAINED[n]]
            assert prior["ref"] in support and prior["before"] == start and prior["after"] == result
            assert f"{command} should change {NAMES[start['ink']]} to {NAMES[result['ink']]}" in why
            assert "if the earlier effect repeats" in why
        else:
            verb = "repeats the contact" if n in PRIOR_CONTACT else "tests the station"
            assert f"{command} {verb}" in why
    receipts[n] = dict(ref=row["receipt"]["nativeCheck"]["observationRef"], before=start,
                       after=result, entry=s["entry"], landing=s["step"])
    return chosen


def review(folder, rendered=None):
    source = (folder/"source.sha").read_text().strip()
    table = {r["n"]: r["fields"] for r in json.loads((folder/"fields.json").read_text())
             if r["game"] == "LS20" and r["n"] in c8["WINDOW"]}
    seen, maps, receipts = {}, {}, {}
    with (folder/"run.jsonl.audit.jsonl").open("rb") as stream:
        for raw in stream:
            match = re.search(rb'"code":"LS20".*?"kind":"action".*?"sequence":(\d+)', raw[:512])
            if not match or int(match[1]) not in table:
                continue
            n, row = int(match[1]), json.loads(raw)
            assert row["sourceSha"] == source and n not in seen
            seen[n] = inspect(row, table[n], maps, receipts)
    assert list(seen) == sorted(c8["WINDOW"]) and receipts.keys() == MOVES | STATIONS
    assert {n for n, fields in seen.items() if 0 in fields} == c8["REASONS"] | MOVES | STATIONS
    assert all(1 in fields and 2 not in fields for fields in seen.values())
    if rendered:
        browser = c7["old"]["browser"](rendered)
        for n, changed in seen.items():
            for idx in range(3):
                expected = (["composed_qualified", changed[idx]] if idx in changed else
                            ["prewritten", "Prewritten explanation · " + table[n][idx]["legacy"]])
                assert browser[n][idx][1:3] == expected, (n, idx)
    return dict(game="LS20", source=source, decisions=len(seen), levels=2, earlierMap=len(MOVES)-len(PRIOR_LANDING),
                measuredTransfer=len(PRIOR_LANDING), repeatedContacts=len(PRIOR_CONTACT), reusedColors=len(RETAINED),
                newWhy=len(receipts), newChecks=len(MOVES), renewedChecks=len(STATIONS), newObserved=0,
                gaugeContradictions=[102, 145], renderedFields=len(seen)*3 if rendered else 0)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("reader", type=Path)
    parser.add_argument("--rendered", type=Path)
    args = parser.parse_args()
    print(json.dumps(review(args.reader, args.rendered)))
