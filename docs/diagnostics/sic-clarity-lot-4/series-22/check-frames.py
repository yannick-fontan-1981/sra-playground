"""Replay-free public frame checks for the paired WA30 review.

Run with Python 3 and the absolute path of the unmodified native
WA30-review.json.gz extracted from run 48610143593.
"""
from collections import Counter
import gzip
import hashlib
import json
from pathlib import Path
import sys


def tile(board, point):
    x, y = point
    return [row[4*x:4*x+4] for row in board[4*y:4*y+4]]


def part_border(board, point):
    cells = tile(board, point)
    rim = cells[0][0]
    # A floor marking, a carrier and a part have different interiors.
    if rim != 9 and cells == [[rim]*4, [rim, 9, 9, rim], [rim, 9, 9, rim], [rim]*4]:
        return rim
    return None


def check_carrier(board, state):
    dx, dy = state["face"]
    assert abs(dx) + abs(dy) == 1
    pattern = [[0 if (x*2 - 3)*dx + (y*2 - 3)*dy == 3 else 14
                for x in range(4)] for y in range(4)]
    assert tile(board, state["pose"]) == pattern
    if state["cargo"]:
        x, y = state["pose"]
        assert state["cargo"] == [x + dx, y + dy]
        assert part_border(board, state["cargo"]) == 0


def rc(point):
    x, y = point
    return f"row {y + 1}, column {x + 1}"


def check_return(row, counts):
    decision = row["choice"]
    facts = decision["facts"]
    check = row["receipt"]["nativeCheck"]
    measurement = check["observationFacts"]
    assert measurement["schema"] == "sic.delivery-walk.return.v1"
    assert measurement["beforeRef"] == decision["capturedAt"]["observationRef"] == row["decisionRef"]
    assert measurement["afterRef"] == check["observationRef"]
    assert measurement["start"] == dict(pose=facts["pose"], face=facts["face"], cargo=facts["held"])
    assert measurement["end"] == facts["prediction"]
    assert measurement["targets"] == facts["targets"]
    assert [{"site": p["site"], "ink": p["expected"]} for p in measurement["parts"]] == facts.get("routeParts", [])
    legacy = row["legacy"]["result"]
    observed = row["composed"]["result"]
    start, end = measurement["start"], measurement["end"]
    before, after = row["publicBefore"]["frame"], row["publicAfter"]["frame"]
    check_carrier(before, start)
    check_carrier(after, end)
    assert rc(end["pose"]) in observed and rc(end["pose"]) in legacy
    if end["cargo"]:
        counts["carried"] += 1
        assert start["face"] == end["face"]
        assert rc(start["cargo"]) in observed and rc(end["cargo"]) in observed
        assert "kept its offset" in observed and "kept the same offset" in legacy
    if measurement["parts"]:
        counts["protected"] += 1
    changed = []
    for part in measurement["parts"] + measurement["extra"]:
        counts["sites"] += 1
        assert part_border(after, part["site"]) == part["observed"]
        assert rc(part["site"]) in observed
        if part["expected"] != part["observed"]:
            changed.append(part)
            assert rc(part["site"]) in legacy and "but" in observed
    assert check["matched"] == (not changed)
    if changed:
        counts["contradictions"] += 1
    for when, board in (("Before", before), ("After", after)):
        actual = [p for p in measurement["targets"] if part_border(board, p) is not None]
        assert actual == measurement["occupied" + when]
    if len(measurement["occupiedBefore"]) != len(measurement["occupiedAfter"]):
        assert "before the move" in observed and "Receiving cells occupied changed" in legacy
        counts["changedCounts"] += 1
    counts["walks"] += 1


def main(path):
    paired = json.loads(gzip.decompress(Path(__file__).with_name("WA30-review.json.gz").read_bytes()))
    source = path.read_bytes()
    assert hashlib.sha256(source).hexdigest() == paired["nativeMatrixSha256"]
    replay = json.loads(gzip.decompress(source))
    assert replay["sourceSha"] == paired["sourceSha"]
    assert len(replay["rows"]) == len(paired["rows"]) == 613
    counts = Counter()
    for n, (row, review) in enumerate(zip(replay["rows"], paired["rows"]), 1):
        assert row["sequence"] == n == review["sequence"]
        assert row["choice"]["capturedAt"]["sequence"] == n - 1
        for field in ("level", "command", "decisionRef", "beforeSha256", "afterSha256",
                      "legacy", "composed", "fieldHashes"):
            assert row[field] == review[field], (n, field)
        check = row["receipt"]["nativeCheck"]
        assert check == review["receipt"]["nativeCheck"]
        if (check.get("observationFacts", {}).get("schema") == "sic.delivery-walk.return.v1"
                and review["channels"]["Observed"]["decision"] == "eligible_white"):
            try:
                check_return(row, counts)
            except AssertionError as error:
                raise AssertionError(f"L{row['level']} A{n}") from error
    assert counts == dict(walks=282, carried=186, protected=119, sites=218,
                          changedCounts=23, contradictions=7), counts
    print(json.dumps(counts, sort_keys=True))


if __name__ == "__main__":
    if not __debug__ or len(sys.argv) != 2:
        raise SystemExit("Use python3 check-frames.py /path/to/native/WA30-review.json.gz")
    main(Path(sys.argv[1]))
