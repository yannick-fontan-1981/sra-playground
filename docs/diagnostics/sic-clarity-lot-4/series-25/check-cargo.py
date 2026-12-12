"""Compare the editorial matrix with consecutive public frames. No replay required."""
from collections import Counter
import gzip
import hashlib
import json
from pathlib import Path
import sys
from zipfile import ZipFile


def ink(rows, grid, point):
    pitch = grid["pitch"]
    left, top = [p + pitch*x for p, x in zip(grid["origin"], point)]
    mid = pitch // 2
    border = rows[top][left]
    assert border != grid["core"]
    for dy in range(pitch):
        for dx in range(pitch):
            expected = grid["core"] if dx == dy == mid else border
            assert rows[top + dy][left + dx] == expected
    return border


def read_frame(forecast, stage, rows, receipt):
    actor = forecast["actor"][stage]
    grid = forecast["grid"]
    assert ink(rows, grid, actor) == forecast["actor"]["ink"]
    cells = {tuple(actor)}
    colors = []
    for group in forecast["groups"]:
        group_colors = []
        for point in group[stage]:
            assert tuple(point) not in cells
            cells.add(tuple(point))
            group_colors.append(ink(rows, grid, point))
        colors.append(group_colors)
    if receipt is not None:
        assert receipt[stage] == {"actor": forecast["actor"]["ink"], "groups": colors}
    return colors


def inspect(row, counts):
    choice = row["choice"]
    check = row["receipt"]["nativeCheck"]
    assert choice["capturedAt"]["sequence"] == row["sequence"] - 1
    assert choice["capturedAt"]["observationRef"] == row["decisionRef"]
    if row["family"] != "sic_pivot_cargo":
        counts["separateProducer"] += 1
        return
    assert check["matched"]
    f = choice["facts"]["forecast"]
    assert f["input"] == "ACTION" + str(row["command"]["id"])
    before = row["publicBefore"]["frame"]
    if check["reason"] == "official_boundary":
        assert f["intent"] == "drop"
        # Only the measured animation frame can corroborate a final release.
        after = row["publicAfter"]["frames"][0]
        metadata = None
        counts["completionFrames"] += 1
    else:
        after = row["publicAfter"]["frame"]
        metadata = check["observationFacts"]
        assert metadata["schema"] == "sic.pivot-cargo.return.v1"
        assert metadata["beforeRef"] == row["decisionRef"]
        assert metadata["afterRef"] == check["observationRef"]
        counts["measured"] += 1
    start = read_frame(f, "before", before, metadata)
    end = read_frame(f, "after", after, metadata)
    origin, target = f["actor"]["before"], f["actor"]["after"]
    delta = [b-a for a, b in zip(origin, target)]
    if f["intent"] == "move":
        assert delta == [[0, -1], [0, 1], [-1, 0], [1, 0]][row["command"]["id"] - 1]
    else:
        assert origin == target
    for i, group in enumerate(f["groups"]):
        source, result, free = group["before"], group["after"], group["freeInk"]
        if f["subject"] != i:
            assert source == result and start[i] == end[i] == [free]*len(source)
            continue
        if f["intent"] == "attach":
            assert source == result and start[i] == [free]*len(source)
            revision = metadata.get("revision")
            if revision:
                assert check["reason"] == "attachment_distinguishes_touching_loads"
                assert revision["changed"] == [p for p, c in zip(source, end[i]) if c != free]
                assert revision["resting"] == [p for p, c in zip(source, end[i]) if c == free]
                assert revision["changed"] and revision["resting"]
                assert revision["commands"] > 0 and revision["groups"] > 1
                counts["split"] += 1
            else:
                assert len(set(end[i])) == 1 and end[i][0] != free
        elif f["intent"] == "drop":
            assert source == result and end[i] == [free]*len(source)
            assert all(p in f["receivingCells"] for p in result)
            assert len(set(start[i])) == 1 and start[i][0] != free
        else:
            assert start[i] == end[i] and len(set(end[i])) == 1 and free not in end[i]
            if f["intent"] == "move":
                assert result == [[x + delta[0], y + delta[1]] for x, y in source]
            else:
                x, y = origin
                assert f["intent"] == "turn" and result == [[x+y-b, y+a-x] for a, b in source]
    counts[f["intent"]] += 1


def main(path):
    paired = json.loads(gzip.decompress(Path(__file__).with_name("GABA-review.json.gz").read_bytes()))
    assert hashlib.sha256(path.read_bytes()).hexdigest() == paired["archiveSha256"]
    with ZipFile(path) as archive:
        replay = json.loads(archive.read("GABA-review.json"))
    assert replay["sourceSha"] == paired["review"]["source"]
    assert len(replay["rows"]) == len(paired["rows"]) == 447
    counts = Counter()
    seen, pending, prior = set(), None, None
    for n, (row, review) in enumerate(zip(replay["rows"], paired["rows"]), 1):
        assert row["sequence"] == n == review["sequence"]
        for key in ("command", "level", "beforeSha256", "afterSha256"):
            assert row[key] == review[key], (n, key)
        assert row["decisionRef"] == review["before"]
        check = row["receipt"]["nativeCheck"]
        assert check["observationRef"] == review["after"]
        if prior is not None:
            assert prior == row["decisionRef"], n
        seen.add(row["decisionRef"])
        assert set(row["choice"]["evidence"]) <= seen
        facts = row["choice"]["facts"]
        if pending:
            split = facts["recentSplit"]
            assert split["afterRef"] == prior == pending["afterRef"]
            assert split["beforeRef"] == pending["beforeRef"]
            assert split["changed"] == pending["revision"]["changed"]
            assert split["resting"] == pending["revision"]["resting"]
            assert facts["plan"]["length"] == pending["revision"]["commands"]
            assert facts["at"]["cargo"][split["subject"]] == split["changed"]
        else:
            assert "recentSplit" not in facts
        observed = check.get("observationFacts") or {}
        pending = observed if observed.get("revision") else None
        prior = check["observationRef"]
        for key, field in review["fields"].items():
            assert row["fieldHashes"][key] == field["hashes"]
            assert row["legacy"][key] == field["legacy"] and row["composed"][key] == field["composed"]
        try:
            inspect(row, counts)
        except AssertionError as error:
            raise AssertionError(f"L{row['level']} A{n}") from error
    assert pending is None
    assert counts == dict(measured=439, separateProducer=2, completionFrames=6,
                          move=375, attach=22, turn=26, drop=22, split=1), counts
    print(json.dumps(counts, sort_keys=True))


if __name__ == "__main__":
    if not __debug__ or len(sys.argv) != 2:
        raise SystemExit("Use python3 check-cargo.py /path/to/replay.zip")
    main(Path(sys.argv[1]))
