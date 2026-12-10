"""Read C14 from the GLOB receipts. No simulation and no English as input to the checks."""
import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile

SCOPE = [13, 19, 31, 37, 38, 39, 59, 60, 61, 69, 70, 72, 73, 77, 78, 79]


def digest(data):
    return sha256(data).hexdigest()


def read(path, review, source, expected):
    assert digest(path.read_bytes()) == expected
    with ZipFile(path) as archive:
        assert archive.read("source.sha").decode().strip() == source
        pairs = json.loads(archive.read("series-glob.jsonl.pairs.json"))["pairs"]
        raw = archive.read("series-glob.jsonl.audit.jsonl")
    assert [p["action"] for p in pairs] == list(range(1, 80))
    rows, changed = {}, []
    for p, old in zip(pairs, review["rows"], strict=True):
        i = p["action"]
        e = p["evidence"]
        line = raw[e["offset"]:e["offset"] + e["bytes"]]
        assert line.endswith(b"\n") and digest(line) == e["sha256"]
        row = json.loads(line)
        assert (row["sourceSha"], row["game"], row["sequence"], row["kind"]) == (source, "GLOB", i, "action")
        assert row["command"] == p["command"] and row["decisionRef"] == e["beforeRef"]
        assert row["receipt"]["nativeCheck"]["observationRef"] == e["afterRef"]
        for side in ["Before", "After"]:
            frame = row["public" + side]["frame"]
            frame_hash = digest(json.dumps(frame, separators=(",", ":")).encode())[:16]
            k = side.lower() + "Ref"
            assert frame_hash == e[k].split(":")[-1] == old["evidence"][k].split(":")[-1]
        if i in SCOPE:
            assert p["choiceFacts"] == row["rawChoice"]["facts"]
            for key, field in old["fields"].items():
                for version in ["inherited", "composed"]:
                    if p[version][key] != field[version + "Text"]:
                        changed.append((i, version, key))
        rows[i] = row
    if source == review["sourceSha"]:
        assert not changed
    return rows, changed


def operation(cmd):
    return (cmd["id"], cmd.get("data", {}).get("x"), cmd.get("data", {}).get("y"))


def token(cmd):
    op, x, y = operation(cmd)
    return f"ACTION{op}" + (f":{x},{y}" if x is not None else "")


def before(row):
    return row["publicBefore"]["frame"]


def after(row):
    return row["publicAfter"]["frame"]


def ref(row):
    return row["receipt"]["nativeCheck"]["observationRef"]


def proposal(row):
    return row["availableDecision"]["proposal"]


def facts(row):
    return row["rawChoice"]["facts"]


def components(points):
    pending = set(points)
    while pending:
        part = [pending.pop()]
        for x, y in part:
            for point in ((x - 1, y), (x, y - 1), (x + 1, y), (x, y + 1)):
                if point in pending:
                    pending.remove(point)
                    part.append(point)
        yield set(part)


def bounds(points):
    xs, ys = zip(*points)
    return min(xs), min(ys), max(xs), max(ys)


def pixels(box):
    l, t, r, b = box
    return {(x, y) for y in range(t, b + 1) for x in range(l, r + 1)}


def diff(a, b):
    return {(x, y) for y, row in enumerate(a) for x, c in enumerate(row) if c != b[y][x]}


def shape_and_peers(a, b, box):
    l, t, r, bottom = box
    groups = []
    for ink in set(c for row in a for c in row):
        points = {(x, y) for y, row in enumerate(a) for x, c in enumerate(row) if c == ink}
        for part in components(points):
            x, y, xx, yy = bounds(part)
            if (xx - x, yy - y) == (r - l, bottom - t) and len(part) == len(pixels(box)):
                groups.append(part)
    selected = pixels(box)
    groups.remove(selected)
    delta = diff(a, b)
    outside = delta.difference(selected, *groups)
    return len(groups), len(selected & delta), sum(bool(delta & g) for g in groups), outside, sorted(bounds(g) for g in groups)


def check_patch(points, n):
    patches = list(components(points))
    largest = max(patches, key=len)
    assert (len(patches), len(largest), bounds(largest)) == (n, 55, (2, 40, 10, 48))
    return largest


def verify_groups(rows):
    # Coordinates are raw. The clicked pixel, rectangle center and next ranked input are distinct.
    cases = {
        19: (14, [15, 16, 17, 18], 33, 4, 7),
        37: (32, [33, 34, 35, 36], 33, 0, 0),
        38: (32, [34, 35, 36, 37], 4, 0, 0),
        39: (32, [35, 36, 37, 38], 33, 4, 12),
        60: (32, [35, 36, 37, 38], 4, 0, 0),
        61: (32, [36, 37, 38, 60], 33, 4, 12),
        70: (32, [36, 37, 38, 60], 4, 0, 0),
    }
    for i, (space, clicks, peers, changed, regions) in cases.items():
        row = rows[i]
        a, b = before(row), after(row)
        assert len(row["publicAfter"]["frames"]) == 1
        assert row["publicBefore"]["availableActionIds"] == row["publicAfter"]["availableActionIds"] == [5, 6, 7]
        assert rows[space]["command"]["id"] == 5 and all(rows[j]["command"]["id"] == 6 for j in clicks)
        for j in [space, *clicks]:
            prev = rows[j]
            assert j < i and before(prev) == after(prev) == a and ref(prev) in row["rawChoice"]["evidence"]
            assert prev["publicBefore"]["availableActionIds"] == prev["publicAfter"]["availableActionIds"] == [5, 6, 7]
        box = proposal(row)["repeatedProbe"]["target"]
        assert box == facts(row)["target"]["box"]
        assert operation(row["command"])[1:] in pixels(box)
        n, selected, others, outside, boxes = shape_and_peers(a, b, box)
        if "rectangle" in facts(row):
            group = facts(row)["rectangle"]
            assert sorted(map(tuple, group["peers"])) == boxes
            assert [item["evidence"] for item in [group["key"], *group["clicks"]]] == [
                ref(rows[j]) for j in [space, *clicks]]
            for item, j in zip([group["key"], *group["clicks"]], [space, *clicks], strict=True):
                assert item["action"] == token(rows[j]["command"])
                assert item["destination"] == group["source"]
        assert (n, selected, others) == (peers, changed, 0)
        if regions:
            check_patch(outside, regions)
            assert {(a[y][x], b[y][x]) for x, y in pixels(box)} == {(5, 6)}
        else:
            assert a == b
        # Removing a changed pixel must invalidate the full replacement of the selected square.
        altered = [line[:] for line in b]
        x, y = next(iter(pixels(box)))
        altered[y][x] = a[y][x]
        if changed:
            assert shape_and_peers(a, altered, box)[1] == changed - 1


def verify_counts(rows):
    expected = {
        19: ("ACTION6:31,15", 31), 37: ("ACTION6:31,15", 31), 38: ("ACTION6:34,17", 30),
        39: ("ACTION6:28,10", 29), 60: ("ACTION6:31,12", 28), 61: ("ACTION6:28,24", 27),
        69: ("ACTION6:31,50", 5), 70: ("ACTION6:22,44", 26), 72: ("ACTION6:31,37", 4),
        73: ("ACTION6:2,44", 3),
    }
    for i, (alternative, total) in expected.items():
        f = facts(rows[i])
        c = f["comparison"]
        assert f["depth"] == 0 and c["probe"] == token(rows[i]["command"])
        assert (c["alternative"], c["otherInputs"]) == (alternative, total)
        # Direct probes only. Reconstruct one edge per state and input in this exploration family.
        def state(item):
            return item["decisionRef"].split(":")[-1], tuple(sorted(item["publicBefore"]["availableActionIds"]))
        row = rows[i]
        graph = {(state(item), token(item["command"])) for j, item in rows.items()
                 if j < i and item["level"] == row["level"] and item["family"] == row["family"]}
        attempts = Counter(op for _, op in graph)
        offered = [op for op in proposal(row)["candidates"] if (state(row), op) not in graph]
        assert all(op == "ACTION5" or op.startswith("ACTION6:") for op in offered)
        assert all(not alt["deferred"] for alt in c["nearestAlternatives"])
        ranked = sorted(offered, key=lambda op: attempts[op])
        assert ranked[:2] == [c["probe"], alternative] and len(ranked) == total + 1
        assert (attempts[ranked[0]], attempts[ranked[1]]) == (c["witnessedReturns"], c["alternativeReturns"])
        prior = {ref(rows[j]): token(rows[j]["command"]) for j in range(1, i)}
        counts = Counter(prior[r] for r in c["evidence"])
        assert (counts[c["probe"]], counts[alternative]) == (c["witnessedReturns"], c["alternativeReturns"])
        assert (c["witnessedReturns"], c["alternativeReturns"]) == (
            (0, 1) if i == 70 else (1, 1) if i in (69, 72, 73) else (0, 0))
        assert c["criterion"] == ("fewer_returns" if i == 70 else "encounter_order")
        if i in (72, 73):
            assert (f["target"]["shape"]["area"], f["peer"]["shape"]["area"]) == (
                (674, 64) if i == 72 else (64, 32))
            assert before(rows[i]) == after(rows[i]) and rows[i]["publicAfter"]["frames"] == [after(rows[i])]
            assert rows[i]["publicBefore"]["availableActionIds"] == rows[i]["publicAfter"]["availableActionIds"] == [5, 6, 7]
    for i in (59, 69):
        a, b = before(rows[i]), after(rows[i])
        delta = diff(a, b)
        assert len(delta) == 312
        largest = check_patch(delta, 13)
        assert sum((a[y][x], b[y][x]) == (14, 3) for x, y in largest) == 23
        assert (a[17][34], b[17][34]) == (6, 5)


def cursor(row):
    f = facts(row)["cursor"]
    assert f["stage"] == "select" and token(row["command"]) == f["command"] == "ACTION6:2,44"
    assert f["source"]["box"] == [2, 52, 10, 60] and f["target"]["box"] == [2, 40, 10, 48]
    assert f["offsets"] == [[0, 9], [1, 9], [2, 9]]
    for frame in [before(row), after(row)]:
        for key, expected in (("source", 14), ("target", 5)):
            l, t, _, b = f[key]["box"]
            assert all(t + y > b and frame[t + y][l + x] == expected for x, y in f["offsets"])
    assert before(row) == after(row) and row["receipt"]["nativeCheck"]["experimentVerdict"] == "undecided"


def verify_previews(rows):
    roles = []
    for i, old, point, peers, ink in [(77, 63, "subject", 25, 5), (78, 77, "indicator", 0, 6)]:
        row = rows[i]
        p = proposal(row)["experiment"]["witnessedPreview"]
        roles.append((p["actor"], p["indicator"]))
        w = p["witness"]
        assert w == facts(row)["preview"]["witness"]
        assert (w["before"], w["after"]) == (rows[old]["decisionRef"], ref(rows[old]))
        assert {w["before"], w["after"]} <= set(row["rawChoice"]["evidence"])
        assert w["command"] == token(rows[old]["command"]) != token(row["command"]) == p["command"]
        assert w["from"] == [69, 35] and w["indicated"] == w["arrived"] == [63, 25]
        assert p["gesture"]["point"] == point and p["from"] == [63, 25]
        assert p["indicated"] == ([69, 35] if i == 77 else [45, 11])
        aim = p["from"] if point == "subject" else p["indicated"]
        assert tuple(v // 2 for v in aim) == operation(row["command"])[1:]
        f = row["receipt"]["nativeCheck"]["observationFacts"]
        assert (f["beforeRef"], f["afterRef"]) == (row["decisionRef"], ref(row))
        assert f["status"] == "realized" and f["actual"] == f["indicated"] == p["indicated"]
        assert f["peers"] == len(p["peers"]) == peers
        for prior, offer in [(rows[old], w), (row, p)]:
            x, y = (v // 2 for v in offer["from"])
            a, b = (v // 2 for v in offer["indicated"])
            assert before(prior)[y][x] == after(prior)[b][a] == ink
            assert before(prior)[b][a] != ink and after(prior)[y][x] != ink
        for x, y in p["peers"]:
            assert before(row)[y // 2][x // 2] == after(row)[y // 2][x // 2] == ink
    assert roles[0] == roles[1][::-1] and roles[0][0] != roles[0][1]


def verify_sequence(history, choice):
    # Rebuild the observed suffix scores independently from the commands, never from their prose.
    symbols = [op[0] for op in history]
    assert Counter(zip(symbols, symbols[1:])) == {(6, 6): 41, (6, 5): 2, (5, 6): 3}
    assert symbols[-1] == 6
    depth = min(len(history), (len(history) + 1).bit_length())
    assert depth == choice["depth"] == 6
    for owner, op in (("chosen", 5), ("alternative", 6)):
        selected = choice[owner]
        cmd = selected["command"]
        assert cmd["action_ref"] == f"ACTION{op}"
        suffix = [sum(symbols[j-n:j] == symbols[-n:] and symbols[j] == op for j in range(n, len(history)))
                  for n in range(1, depth + 1)]
        key = op, cmd["data"].get("x"), cmd["data"].get("y")
        assert selected["score"][2:-1] == [*suffix, symbols.count(op), history.count(key)]
    left, right = choice["chosen"]["score"], choice["alternative"]["score"]
    assert next(i for i, (a, b) in enumerate(zip(left, right)) if a != b) == choice["difference"] == 2
    assert left[:3] == [0, 0, 2] and right[:3] == [0, 0, 41]
    assert choice["alternative"]["command"]["data"] == {"x": 43, "y": 27} and right[-2] == 0


def verify_completion(row, index, origin, destination, border):
    old = before(row)
    frame = row["publicAfter"]["frames"][index - 1]
    assert row["publicAfter"]["levelsCompleted"] == row["publicBefore"]["levelsCompleted"] + 1
    # On the last level an animation frame can be identical to the final WIN board.
    assert (frame == after(row)) == (row["publicAfter"]["state"] == "WIN")
    for ink, size, start, end in [(6, 2, origin, destination), (0, 9, (2, 40), border)]:
        def footprint(point):
            x, y = point
            return {(x + a, y + b) for a in range(size) for b in range(size)
                    if a in (0, size - 1) or b in (0, size - 1)}
        positions = [{(x, y) for y, line in enumerate(image) for x, c in enumerate(line) if c == ink}
                     for image in (old, frame)]
        assert positions[0] - positions[1] == footprint(start)
        assert positions[1] - positions[0] == footprint(end)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("zip", type=Path)
    parser.add_argument("--source", help="optional new native commit, supplied together with --digest")
    parser.add_argument("--digest", help="SHA-256 of the new ZIP")
    parser.add_argument("--review", type=Path, default=Path(__file__).with_name("glob-cadbd207-field-review.json"))
    parser.add_argument("--require-groups", action="store_true")
    args = parser.parse_args()
    if bool(args.source) != bool(args.digest):
        parser.error("new source and digest must be supplied together")
    if not __debug__:
        parser.error("verification requires assertions")
    review = json.loads(args.review.read_text())
    rows, changed = read(args.zip, review, args.source or review["sourceSha"], args.digest or review["artifact"]["sha256"])
    cursor(rows[13])
    if args.require_groups:
        assert all("rectangle" in facts(rows[i]) for i in (19, 37, 38, 39, 60, 61, 70))
        assert rows[69]["receipt"]["nativeCheck"]["observationFacts"]["recheck"]["sample"]["changes"] == [
            [9, 4], [62, 12], [66, 4], [70, 12], [74, 4]]
    verify_groups(rows)
    verify_counts(rows)
    verify_previews(rows)
    history = [operation(rows[i]["command"]) for i in range(32, 79)]
    assert all(rows[i]["level"] == 6 for i in range(32, 80)) and rows[31]["level"] == 5
    assert token(rows[79]["command"]) == "ACTION5"
    verify_sequence(history, facts(rows[79]))
    # Same command classes, but one exact click at the alternative must invalidate its zero.
    try:
        verify_sequence(history[:-1] + [(6, 43, 27)], facts(rows[79]))
    except AssertionError:
        pass
    else:
        raise AssertionError("the alternative was tested at this exact point")
    verify_completion(rows[31], 32, (28, 17), (31, 2), (2, 52))
    verify_completion(rows[79], 56, (22, 5), (28, 17), (52, 52))
    print("Verified GLOB C14 on", len(SCOPE), "actions. Text changes against the supplied review for separate review:", changed)


if __name__ == "__main__":
    main()
