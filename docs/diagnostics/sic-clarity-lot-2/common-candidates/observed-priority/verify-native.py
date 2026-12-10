"""Read-only check of the priority receipts against their public pixels.

python3 verify-native.py <extracted 046 archive> <extracted series 17> [<extracted series 18>]
The masks, palette indices and calibration below belong to these witnesses.
No producer, parser of English or game engine is imported.
"""
import gzip
import json
import sys
from collections import Counter
from hashlib import sha256
from pathlib import Path


BASE = "046ec049d8e29055889336e6fa86f8b0a376edd1"
GAMES = {"R11L": 97, "UPST": 72, "CATR": 121}


def board_id(board):
    wire = json.dumps(board, separators=(",", ":")).encode()
    return sha256(wire).hexdigest()[:16]


def actions(root, game):
    with gzip.open(root / game / "native.jsonl.audit.jsonl.gz") as journal:
        for line in journal:
            row = json.loads(line)
            if row["kind"] == "action":
                yield row


def body(grid, p):
    # A linked piece covers 21 cells. Four corner cells can contain connecting lines.
    x, y = p
    return tuple(grid[y+j][x+i] for j in range(-2, 3) for i in range(-2, 3)
                 if abs(i)+abs(j) < 4)


def rim(grid, p, ink):
    x, y = p
    return sum(grid[y+j][x+i] == ink for j in range(-2, 3) for i in range(-2, 3)
               if 0 < abs(i)+abs(j) <= 2)


def mean(points):
    return [sum(axis)//len(points) for axis in zip(*points)]


def sealed(r):
    return next(y for x in r["acquiredState"]["trace"] for y in x.get("recorded_returns", [])
                if y["action"] == r["sequence"])


def linked(a, b, f, o, r):
    selecting = f["selecting"]
    prior = f["anchors"]
    changed = [f["move"] if p == f["anchor"] else p for p in prior]
    assert mean(prior) == o["from"] == f["center"]
    assert mean(changed) == f["nextCenter"]
    assert o["predicted"] == (mean(prior) if selecting else mean(changed))
    assert o["marker"] == f["anchor"] and o["plannedPlacement"] == f["move"]
    assert r["receipt"]["clickPosition"] == (f["anchor"] if selecting else f["move"])
    original = body(a, o["from"])
    assert original == body(b, o["actual"])
    if not r["receipt"]["nativeCheck"]["matched"]:
        assert r["sequence"] == 42 and not selecting and o["kind"] == "refused_pattern"
        assert o["excluded"] is True and o["testedCenter"] == o["predicted"] == [32, 55]
        assert o["actual"] == o["from"] == [46, 44] and body(b, o["testedCenter"]) != original
        assert rim(a, f["anchor"], 0) == rim(b, f["anchor"], 3) == 12
        return o["kind"]
    assert o["kind"] == ("selected" if selecting else "moved")
    assert o["actual"] == o["predicted"]
    active = o["activeMarker"]
    assert active == r["receipt"]["clickPosition"]
    assert rim(a, o["marker"], 3 if selecting else 0) >= 11 and rim(b, active, 0) >= 11
    assert b[active[1]][active[0]] == a[f["anchor"][1]][f["anchor"][0]]
    if not selecting:
        assert body(b, o["from"]) != original and body(a, o["actual"]) != original
    # Cross-check the complete list, even when an earlier contact is already held.
    ret = sealed(r)
    labels = {"Other linked piece", "Earlier contact"}
    if selecting:
        labels.add("Linked piece before this click")
    fixed = [mean([w["box"][:2], w["box"][2:]]) for w in ret["animation"]["focus"] if w["label"] in labels]
    assert sorted(fixed) == sorted(o["stationaryCenters"]) and len(fixed) == f["otherGroups"] + selecting
    assert all(body(a, p) == body(b, p) for p in fixed)
    return o["kind"]


def accessible(grid):
    # Direct floor connectivity. This includes the passage opened at A24,
    # which the A25 calibration excluded. Only the difference is claimed.
    seen, queue = set(), [(31, 34)]
    while queue:
        x, y = queue.pop()
        if (x, y) in seen or grid[y][x] in (1, 2, 5, 7, 13):
            continue
        seen.add((x, y))
        queue.extend(((x+1, y), (x-1, y), (x, y+1), (x, y-1)))
    return {4*j+i for j, y in enumerate((13, 31, 48)) for i, x in enumerate((10, 28, 42, 56))
            if (x, y) in seen}


def passage(a, b, f, o, r):
    assert r["sequence"] == 28 and o["kind"] == "joined_compartments"
    assert f["gate"] == o["gate"] == r["receipt"]["clickPosition"] == [49, 34]
    assert o["opened"] is True and [a[y][49] for y in range(32, 37)] == [13, 13, 7, 13, 13]
    assert [b[y][49] for y in range(32, 37)] == [4]*5
    assert (o["turnsBefore"], o["turnsAfter"]) == (9, 8)
    assert o["tracked"]["color"] == 8
    for grid, turns, field, x in ((a, 9, "from", 31), (b, 8, "to", 45)):
        assert grid[1][2:28:2] == [1]*turns + [2]*(13-turns)
        red = {(i, j) for j, line in enumerate(grid) for i, ink in enumerate(line) if ink == 8}
        assert red == {(x, 34), (x-1, 34), (x+1, 34), (x, 33), (x, 35)}
        assert o["tracked"][field] == [x-1, 33, x+1, 35]
    assert set(o["targetRooms"]) == accessible(b) - accessible(a) == {7}
    assert set(o["priorRooms"]) == accessible(a) - {3}
    assert set(o["reachableRooms"]) == accessible(b) - {3}
    assert o["targetsBefore"] == [{"room": 7, "box": [59, y, 59, y], "color": 11} for y in (27, 34)]
    assert all((a[y][59], b[y][59]) == (11, 12) for y in (27, 34))
    assert r["publicAfter"]["frames"][0][34][45] != 8
    return o["kind"]


def solid(grid, box, ink):
    x, y, r, b = box
    assert 0 <= x <= r < 64 and 0 <= y <= b < 64
    return all(grid[j][i] == ink for j in range(y, b+1) for i in range(x, r+1))


def framed(grid, center, occupied):
    x, y = center
    ring = [grid[y+j][x+i] for j in range(-2, 3) for i in range(-2, 3) if max(abs(i), abs(j)) == 2]
    # An adjacent piece can hide at most three pixels of an unoccupied frame.
    return ring.count(14) == 16 if occupied else ring.count(0) >= 13 and grid[y][x] == 4


def panel(a, b, f, o, r):
    setting = f["settings"][f["selected"]]
    assert o["kind"] == "measured_panel_change"
    assert o["control"] == r["receipt"]["clickPosition"] == setting["point"]
    assert o["previousSign"] == setting["sign"] == -o["currentSign"]
    axis = int(setting["switchBox"][0] != setting["switchBox"][2])
    left, right = o["samplesBefore"]
    assert left["ink"] != right["ink"]
    assert [left["box"], right["box"]] == setting["samples"]
    for prev, now in zip(o["samplesBefore"], o["samplesAfter"], strict=True):
        old, new = prev["box"], now["box"]
        assert prev["ink"] == now["ink"]
        assert old[2:] == [old[0]+1, old[1]+1] and new[2:] == [new[0]+1, new[1]+1]
        assert solid(a, old, prev["ink"]) and solid(b, new, now["ink"])
        assert not solid(a, new, now["ink"]) and not solid(b, old, prev["ink"])
        assert old[1-axis] == new[1-axis] and abs(old[axis] - new[axis]) == 3
        assert (old[axis]-o["control"][axis]) * (new[axis]-o["control"][axis]) > 0
    gaps = [abs(u["box"][axis]-v["box"][axis]) for u, v in (o["samplesBefore"], o["samplesAfter"])]
    assert gaps == ([5, 11] if o["previousSign"] == 1 else [11, 5])
    known = {x["room"]: x["point"] for x in f["context"]["frames"]}
    moves = seats = 0
    assert len(o["positions"]) == len(f["positions"]) == len(f["expected"])
    for i, pos in enumerate(o["positions"]):
        start, end, ink = pos["from"], pos["to"], pos["ink"]
        assert start == f["positions"][i] and end == f["expected"][i]
        for grid, point in ((a, start), (b, end)):
            x, y = point
            assert solid(grid, [x-1, y-1, x+1, y+1], ink)
            if i in known:
                assert framed(grid, known[i], point == known[i])
        if start != end:
            assert a[end[1]][end[0]] != ink and b[start[1]][start[0]] != ink
            moves += 1
        seats += known.get(i) == end
    assert (moves, seats, len(known)) == (o["moved"], o["seated"], o["targets"])
    if r["sequence"] == 111:
        assert (moves, seats, len(known)) == (2, 5, 7)
        assert sum(p == known.get(i) for i, p in enumerate(f["positions"])) == 4
    return "apart" if gaps[1] > gaps[0] else "closer"

FAMILIES = {
    "R11L": ("compare_both_linked_groups_after_click", "sic.linked-group-return.v1", linked),
    "UPST": ("door_changed_and_turn_spent", "sic.growth-access-return.v1", passage),
    "CATR": ("shared_relation_effect_confirmed", "sic.shared-relation-return.v1", panel),
}


def check_board(old, new, game, n, source):
    assert old["sourceSha"] == BASE and new["sourceSha"] == source
    assert old["sequence"] == n == new["sequence"]
    old_rec, rec = old["receipt"], new["receipt"]
    for key in ("sequence", "command", "clickPosition", "fromLevel", "toLevel", "frameCount"):
        assert old_rec[key] == rec[key]
    check = rec["nativeCheck"]
    for key in ("family", "matched", "reason"):
        assert old_rec["nativeCheck"][key] == check[key]
    for side in ("publicBefore", "publicAfter"):
        for key in ("frame", "level", "levelsCompleted", "state"):
            assert old[side][key] == new[side][key]
    assert old["publicAfter"]["frames"] == new["publicAfter"]["frames"]
    reason, schema, validate = FAMILIES[game]
    choice = new["summary"].get("choice") or {}
    facts = choice.get("facts", {})
    expected = check["reason"] == reason and (game != "UPST" or facts.get("phase") == "join_candidates")
    obs = check.get("observationFacts") or {}
    if not expected:
        assert obs.get("schema") == (old_rec["nativeCheck"].get("observationFacts") or {}).get("schema")
        return None
    assert not old_rec["nativeCheck"].get("observationFacts") and obs["schema"] == schema
    assert choice == new["decision"]["resolutionEvidence"]["choice"]
    a, b = new["publicBefore"]["frame"], new["publicAfter"]["frame"]
    prefix = f'{rec["sessionId"]}:epoch:{new["level"]}:revision:'
    assert choice["capturedAt"]["sequence"] == n-1
    assert choice["capturedAt"]["observationRef"] == new["decisionRef"] == obs["beforeObservationRef"]
    assert obs["beforeObservationRef"] == f"{prefix}{n}:frame:{board_id(a)}"
    assert obs["afterObservationRef"] == check["observationRef"] == f"{prefix}{n+1}:frame:{board_id(b)}"
    ret = sealed(new)
    events = [e for e in new["acquiredState"]["trace"] if e["kind"] == "sic_resolution_observation"
              and e["observation_ref"] == check["observationRef"]]
    assert len(events) == 1 and events[0]["facts"] == obs and events[0]["family"] == check["family"]
    assert events[0]["index"] == choice["capturedAt"]["stepIndex"]
    assert ret["before"] == obs["beforeObservationRef"] and ret["after"] == obs["afterObservationRef"]
    assert check["boardFingerprint"] == board_id(b)
    assert 0 <= ret["animation"]["frameIndex"] < len(new["publicAfter"]["frames"])
    assert new["publicAfter"]["levelsCompleted"] == new["publicBefore"]["levelsCompleted"]
    return validate(a, b, facts, obs, new)


def compare_targets(row, old_field):
    obs = row["receipt"]["nativeCheck"]["observationFacts"]
    facts = row["decision"]["resolutionEvidence"]["choice"]["facts"]
    known = {fr["room"]: fr["point"] for fr in facts["context"]["frames"]}
    incoming = []
    for i, pos in enumerate(obs["positions"]):
        if old_field:
            if pos["target"] != known.get(i):
                assert i not in known and pos["target"] == pos["to"]
                assert framed(row["publicAfter"]["frame"], pos["to"], True)
                incoming.append([i, pos["to"]])
        else:
            assert pos["targetBefore"] == known.get(i) and "target" not in pos
    return incoming


def reviews(root, source, games):
    # Keep Why, Check and each alternative of Observed separate. The native
    # measurement by itself must not change a sentence or its admission.
    result = {}
    for record in json.loads((root / "review-rows.json").read_text()):
        if record["game"] in games:
            key = record["game"], record["sequence"]
            recorded_source = record.pop("sourceSha")
            assert key not in result and recorded_source == source
            result[key] = record
    assert len(result) == sum(games.values())
    return result


def verify(old_root, new_root, old_field=True):
    assert (old_root / "source.sha").read_text().strip() == BASE
    source = (new_root / "source.sha").read_text().strip()
    report = json.loads((new_root / "report.json").read_text())
    assert source == report["sourceSha"] != BASE
    games = GAMES if old_field else {"CATR": GAMES["CATR"]}
    assert report["startLevel"] == 1 and not report["admissionChanged"]
    for root in (old_root, new_root):
        runs = json.loads((root / "report.json").read_text())["results"]
        assert set(games) <= {r["code"] for r in runs if r["status"] == "verified" and r["sameFTrace"]}
    assert reviews(old_root, BASE, games) == reviews(new_root, source, games)
    counts = Counter()
    incoming = {}
    pieces = moves = 0
    for game, total in games.items():
        previous = None
        for n, (a, b) in enumerate(zip(actions(old_root, game), actions(new_root, game), strict=True), 1):
            try:
                if previous is None:
                    assert b["publicBefore"]["level"] == 1
                else:
                    assert previous == b["publicBefore"]["frame"]
                previous = b["publicAfter"]["frame"]
                result = check_board(a, b, game, n, source)
                if result:
                    counts[result] += 1
                    if game == "CATR":
                        obs = b["receipt"]["nativeCheck"]["observationFacts"]
                        pieces += len(obs["positions"])
                        moves += obs["moved"]
                        differences = compare_targets(b, old_field)
                        if differences:
                            incoming[n] = differences
            except (KeyError, AssertionError) as exc:
                raise AssertionError(f"{game} A{n}") from exc
        assert n == total and b["publicAfter"]["state"] == "WIN"
    expected = {"apart": 20, "closer": 16}
    if old_field:
        expected.update(selected=41, moved=31, refused_pattern=1, joined_compartments=1)
        assert incoming == {44: [[1, [25, 5]]], 45: [[6, [34, 17]]], 49: [[5, [22, 23]]]}
    else:
        assert not incoming
    assert counts == expected and (pieces, moves) == (429, 101)
    return {"source": source, "run": report["runId"], "sameBoardsAndAnimations": games,
            "newMeasurements": dict(counts), "panelPieces": pieces, "panelMoves": moves,
            "targetsOutsideDecision": incoming}


if __name__ == "__main__":
    if not __debug__:
        sys.exit("Enable Python assertions.")
    prior, first, *rerun = map(Path, sys.argv[1:])
    assert len(rerun) <= 1
    result = {"base": BASE, "series17": verify(prior, first)}
    if rerun:
        result["series18"] = verify(prior, rerun[0], False)
    print(json.dumps(result, indent=2))
