"""python verify-c7-c.py reader_dir [chromium_c6_dir chromium_c7_dir]

No admission is created. Without browser snapshots the run only checks pre-command
evidence, physical observations and proposed Why. The pre-command and physical checks for
the retained campaign 6 cases run on the current source as well.
"""
import json
from pathlib import Path
import re
import runpy
import sys

old = runpy.run_path(str(Path(__file__).with_name("verify-c6-c.py")))
choice = old["checks"]["choice"]
glyph, display, site = old["glyph"], old["display"], old["site"]
REFILLS = {33, 34, *range(41, 55), *range(69, 72), *range(80, 84)}
WORKSHOP = {*range(248, 258), *range(259, 262), *range(265, 270), *range(272, 280), *range(281, 286)}
WITNESSES = {35, 55, 72, 84, 258, 262, 263, 264, 270, 271, 280, 286}
TARGET = REFILLS | WORKSHOP


def check(row, f, why):
    n, i = row["sequence"], f["index"]
    cost, stock = f["distance"] - i, f["reserve"] - i
    cmd = row["command"]["id"]
    assert f["input"] == f"ACTION{cmd}"
    if i:
        prev = row["summary"]["choice"]["continuation"]
        assert prev["matched"] and prev["action"] == n - 1 and prev["observationRef"] == row["decisionRef"]
    if n in REFILLS:
        plan, step = f["route"], f["step"]
        at, to = step["from"], step["landing"]
        assert plan["budget"] == f["budget"] and plan["meter"]["observation_ref"] in row["summary"]["choice"]["evidence"]
        budget = f["budget"]
        assert budget["end"] == "exit" and budget["nextSteps"] == budget["refills"][0]["steps"]
        refill = budget["refills"][0]
        assert stock < cost and stock - (refill["steps"] - i) + 1 == refill["before"]
        assert f"requires {cost} moves to reach the exit at {site(budget['endAt'])}" in why
        assert f"reach the refill at {site(refill['at'])} in {refill['steps']-i} moves" in why
        assert f"increase the reserve from {refill['before']} moves to {refill['after']} moves" in why
        if len(budget["refills"]) > 1:
            assert f"second refill at {site(budget['refills'][1]['at'])}" in why
    else:
        step, layout = f["step"], f["model"]["layout"]
        leg = step.get("walk", [step])[i]
        at = step["walk"][i-1]["step"] if i else f["current"]
        to = leg["step"]
        assert to == leg["entry"] and f["model"]["acquired"] == 1
        goal = layout["goals"][step["goal"]]
        assert step["goal"] == 1 and goal["at"] == f["target"] == layout["exit"]
        assert f"exit at {site(goal['at'])}" in why
        assert f"planned route requires {cost} moves" in why
        assert "remaining moves at the exit" not in why
        wanted = glyph(row["publicBefore"]["frame"], goal["box"], layout["peerScale"])
        predicted = leg["expected"]
        assert wanted == goal["glyph"]
        assert display(row["publicBefore"]["frame"], layout) == predicted == display(row["publicAfter"]["frame"], layout)
        assert (predicted["ink"] != wanted["ink"], predicted["mask"] != wanted["mask"]) == (n <= 269, n <= 261)
        assert ("change of color and arrangement" if n <= 261 else "change of color to match" if n <= 269
                else "predicted motif matches") in why
    assert f"{old['LABELS'][cmd]} should move the piece to {site(to)}" in why
    assert f"reserve covers {stock} moves" in why
    assert to == [a + 5*d for a, d in zip(at, old["DELTAS"][cmd])]
    for side, (x, y), units in (("publicBefore", at, stock), ("publicAfter", to, stock - 1)):
        frame = row[side]["frame"]
        assert [l[x:x+5] for l in frame[y:y+5]] == [[12]*5]*2 + [[9]*5]*3
        strip = frame[61][13:55]
        assert set(strip) <= {11, 3}
        assert strip.count(11) == units * (2 if n in REFILLS else 1)


def review(folder, proposed=None):
    source, _, retained = old["reader"](folder)
    assert len(retained) == 30 and not TARGET.intersection(retained)
    table = {x["n"]: x["fields"] for x in json.loads((folder / "fields.json").read_text()) if x["game"] == "LS20"}
    seen, new = set(), {}
    with (folder / "run.jsonl.audit.jsonl").open("rb") as stream:
        for raw in stream:
            match = re.search(rb'"code":"LS20".*?"kind":"action".*?"sequence":(\d+)', raw[:512])
            if not match or int(match[1]) not in TARGET | WITNESSES:
                continue
            n = int(match[1])
            assert n not in seen
            seen.add(n)
            row = json.loads(raw)
            assert row["sourceSha"] == source
            f = choice(row)
            revision = lambda ref: int(re.search(r":revision:(\d+):", ref)[1])
            assert all(revision(ref) <= revision(row["decisionRef"]) for ref in row["summary"]["choice"]["evidence"])
            if n in TARGET:
                texts = [o["text"] for o in table[n][0]["options"] if "should move the piece to pixel" in (o.get("text") or "")]
                if proposed is not None:
                    texts = [proposed[n]]
                assert len(texts) == 1, n
                check(row, f, texts[0])
                new[n] = texts[0]
                assert new[n] != table[n][0]["legacy"]
            elif n in {35, 55, 72, 84, 258}:
                units = [row[side]["frame"][61][13:55].count(11) for side in ("publicBefore", "publicAfter")]
                assert units[1] == 42 and units[0] < 42
            elif n < 280:
                layout = f["model"]["layout"]
                before, after = [display(row[side]["frame"], layout) for side in ("publicBefore", "publicAfter")]
                if n <= 264:
                    assert old["turn"](before) == after
                else:
                    assert before["mask"] == after["mask"] and before["ink"] != after["ink"]
            elif n == 280:
                assert f["step"]["effect"] == "transport" and f["step"]["entry"] != f["step"]["step"]
            elif n == 286:
                assert f["purpose"] == "exit" and f["contact"]
    assert seen == TARGET | WITNESSES and new.keys() == TARGET
    return new


if __name__ == "__main__":
    assert len(sys.argv) in (2, 4), __doc__
    texts = review(Path(sys.argv[1]))
    if len(sys.argv) == 4:
        a, b = [old["browser"](Path(p)) for p in sys.argv[2:]]
        assert a.keys() == b.keys()
        for n in a:
            if n not in texts:
                assert a[n] == b[n], n
            else:
                assert a[n][1:] == b[n][1:] and a[n][0][1] == "prewritten", n
                assert b[n][0][1:3] == ["composed_qualified", texts[n]], n
    print(json.dumps({"game": "LS20", "proposedWhy": len(texts), "witnesses": len(WITNESSES), "browser": len(sys.argv) == 4}))
