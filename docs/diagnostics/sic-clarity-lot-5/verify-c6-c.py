"""LS20. python verify-c6-c.py reader_dir [chromium_c5_dir [chromium_c6_dir]]

The reader directory contains source.sha, fields.json, run.jsonl.audit.jsonl.
The Chromium directories contain LS20-browser.json. Never writes admissions.
"""
from collections import Counter
import json
from pathlib import Path
import re
import runpy
import sys


c5 = runpy.run_path(str(Path(__file__).with_name("verify-c5-c.py")))
checks = c5["checks"]
MAPPED = {370, *range(381, 393)}
WINDOW = {295, 297, *range(346, 394)}
CYCLE = {*range(139, 145), *range(175, 192)}
WALKS = {*range(139, 144), 175, 176, 178, 179, *range(182, 190)}
LABELS = ("", "Up", "Down", "Left", "Right")
DELTAS = (None, (0, -1), (0, 1), (-1, 0), (1, 0))


def site(at):
    return f"pixel ({at[0]+1}, {at[1]+1})"


def allowance(cost, reserve):
    assert reserve >= cost > 1
    if cost == reserve:
        return "both" if cost == 2 else f"all {cost}"
    return f"{cost} of {reserve}"


def glyph(frame, box, scale):
    l, t, r, b = box
    positions = [(x, y) for x in range(l, r+1) for y in range(t, b+1) if frame[y][x] != frame[t][l]]
    inks = {frame[y][x] for x, y in positions}
    assert len(inks) == 1
    x0, y0 = map(min, zip(*positions))
    blocks = Counter(f"{(x-x0)//scale},{(y-y0)//scale}" for x, y in positions)
    assert set(blocks.values()) == {scale * scale}
    return {"mask": ";".join(sorted(blocks)), "ink": inks.pop()}


def turn(motif):
    points = [tuple(map(int, part.split(","))) for part in motif["mask"].split(";")]
    return {"mask": ";".join(sorted(f"{2-y},{x}" for x, y in points)), "ink": motif["ink"]}


def display(frame, layout):
    return glyph(frame, layout["shownBox"], layout["display"]["scale"])


def check_alignment(row, f):
    layout = f["model"]["layout"]
    before = display(row["publicBefore"]["frame"], layout)
    after = display(row["publicAfter"]["frame"], layout)
    target = layout["wanted"]
    assert before != target
    if row["sequence"] == 177:
        assert f["step"]["effect"] == "transport" and after == before
    else:
        assert f["step"]["effect"] == "rotation" and turn(before) == after
        assert (after == target) == (row["sequence"] == 181)


def cycle(row, f, why):
    layout = f["model"]["layout"]
    walk, i = f["step"]["walk"], f["index"]
    at = walk[i-1]["step"] if i else f["current"]
    to, exit_at = walk[i]["step"], layout["exit"]
    cost, reserve = f["distance"] - i, f["reserve"] - i
    pitch, gauge = layout["pitch"], layout["reserve"]
    cmd = row["command"]["id"]
    assert walk[i]["action"] == f["input"] == f"ACTION{cmd}"
    assert to == [a + pitch * d for a, d in zip(at, DELTAS[cmd])]
    assert f["target"] == exit_at and not f["step"].get("effect")
    assert f["budget"]["end"] == "exit" and not f["budget"]["refills"]
    assert f["budget"]["nextSteps"] == f["distance"]
    if i:
        prev = row["summary"]["choice"]["continuation"]
        assert prev["matched"] and prev["action"] == row["sequence"] - 1
        assert prev["observationRef"] == row["decisionRef"]
    for side, pos, units in (("publicBefore", at, reserve), ("publicAfter", to, reserve - 1)):
        image = row[side]["frame"]
        x, y = pos
        assert [v for line in image[y:y+pitch] for v in line[x:x+pitch]] == layout["actor"]
        cells = image[gauge["row"]][gauge["left"]:gauge["right"]]
        assert set(cells) <= {gauge["active"], gauge["depleted"]}
        assert cells.count(gauge["active"]) == units * gauge["cost"]
        shown = display(image, layout)
        assert shown == display(row["publicBefore"]["frame"], layout)
        if row["sequence"] in (175, 176, 178, 179):
            assert shown != layout["wanted"] and turn(turn(shown)) == layout["wanted"]
        else:
            assert shown == layout["wanted"]
        if side == "publicBefore":
            assert glyph(image, layout["exitBox"], layout["peerScale"]) == layout["wanted"]
        else:
            # On the approach the piece can cover the rim of the exit.
            # Compare every still-exposed pixel, without imputing covered ones.
            l, t, r, b = layout["exitBox"]
            for v in range(t, b + 1):
                for u in range(l, r + 1):
                    if not (x <= u < x + pitch and y <= v < y + pitch):
                        assert image[v][u] == row["publicBefore"]["frame"][v][u]
    assert f"The exit at {site(exit_at)} requires a matching motif." in why
    assert f"{LABELS[cmd]} should move the piece to {site(to)}" in why
    assert f"should use {allowance(cost, reserve)} available moves." in why


def mapped(row, f, why):
    step, model = f["step"], f["model"]
    assert not step.get("refills") and step["distance"] + step["units"] == model["units"]
    assert f"matches the remembered exit at {site(step['target'])}" in why
    cmd = LABELS[row["command"]["id"]]
    dest = site(step["to"])
    if step["effect"] == "transport":
        entry = site(step["entry"])
        assert f"earlier transfer carried the piece from {entry} to {dest}" in why
        dest = "the entry at " + entry
    assert f"{cmd} should move the piece to {dest}" in why
    assert f"mapped route should use {allowance(step['distance'], model['units'])} available moves" in why
    assert f"Expect {step['units']} remaining moves at the exit" in why


def reader(folder):
    source = (folder/"source.sha").read_text().strip()
    fields = {r["n"]: r["fields"][0] for r in json.loads((folder/"fields.json").read_text()) if r["game"] == "LS20"}
    prior, changed, seen = {}, {}, set()
    with (folder/"run.jsonl.audit.jsonl").open("rb") as stream:
        for raw in stream:
            match = re.search(rb'"code":"LS20".*?"kind":"action".*?"sequence":(\d+)', raw[:512])
            if not match:
                continue
            n = int(match[1])
            options = [o["text"] for o in fields[n]["options"] if "route should use" in o["text"] and "available moves" in o["text"]]
            if n not in WINDOW | CYCLE and not options:
                continue
            row = json.loads(raw)
            assert row["sourceSha"] == source and n not in seen
            seen.add(n)
            if n in (295, 297):
                prior[n] = row["receipt"]["nativeCheck"]["observationRef"]
                if n == 297:
                    c5["transfer_trace"](row)
                continue
            f = checks["choice"](row)
            revision = lambda ref: int(re.search(r":revision:(\d+):", ref)[1])
            assert all(revision(ref) <= revision(row["decisionRef"]) for ref in row["summary"]["choice"]["evidence"])
            if n in (177, 180, 181):
                check_alignment(row, f)
            if 346 <= n < 393:
                movement = checks["navigation"](row)
                assert movement == ("turned" if 368 <= n <= 377 else "missed" if n in (365, 366) else "steady")
                if n in c5["ROUTE"]:
                    c5["navigation"](row, f)
                    assert f["model"]["target"]["evidence"] == prior[295]
                    if n == 389:
                        assert f["step"]["transferEvidence"] == prior[297]
                        c5["transfer_trace"](row)
            if options:
                assert len(options) == 1 and n in MAPPED | CYCLE, n
                (mapped if n in MAPPED else cycle)(row, f, options[0])
                changed[n] = options[0]
    assert seen == WINDOW | CYCLE and changed.keys() == MAPPED | WALKS
    return source, fields, changed


def browser(path):
    return {r["n"]: r["fields"] for r in json.loads((path/"LS20-browser.json").read_text())}


def compare(fields, changed, old, new):
    counts = Counter()
    for n in sorted(old):
        if n in changed:
            why = old[n][0]
            counts["previous_" + why[1]] += 1
            if n in MAPPED:
                assert why[1] == "composed_qualified" and len(changed[n]) < len(why[2])
                counts["characters_saved"] += len(why[2]) - len(changed[n])
            print(json.dumps(dict(n=n, inherited=fields[n]["legacy"], previous=why[2], candidate=changed[n])))
        if new is not None:
            assert old[n][1:] == new[n][1:]
            if old[n][0] != new[n][0]:
                assert n in changed and new[n][0][1:3] == ["composed_qualified", changed[n]]
                counts["shown"] += 1
            elif n in MAPPED:
                raise AssertionError(f"missing map renewal at {n}")
    if new is not None:
        assert old.keys() == new.keys()
    return counts


if __name__ == "__main__":
    assert 2 <= len(sys.argv) <= 4, __doc__
    source, fields, changed = reader(Path(sys.argv[1]))
    result = dict(source=source, mapped=sorted(MAPPED), cycle=sorted(changed.keys() - MAPPED))
    if len(sys.argv) >= 3:
        result["comparison"] = compare(fields, changed, browser(Path(sys.argv[2])),
                                       browser(Path(sys.argv[3])) if len(sys.argv) == 4 else None)
    print(json.dumps(result))
