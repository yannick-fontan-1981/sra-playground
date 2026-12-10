"""Check the lot's 21 versioned matrices and Playground numbering offline.

Run with Python 3 from any directory. Never changes production admissions.
"""
from collections import Counter
import gzip
import hashlib
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent
CHANNELS = ("Why", "Check", "Observed")
KEYS = dict(zip(("reason", "expectation", "result"), CHANNELS))
PROPOSED = {"pass", "white", "eligible_white", "eligible_white_after_integration", "candidate_white"}


FALLBACK = {"orange", "keep_legacy_orange", "retain_legacy_orange", "keep_orange", "retain_orange", "retain_legacy"}


def rows(game, matrix):
    if game == "HANO":
        return next(x["rows"] for x in matrix["games"] if x["game"] == game)
    if game == "TICT":
        result = {}
        for item in matrix["examples"]:
            number = item["sequence"]
            row = result.setdefault(number, dict(sequence=number, level=item["level"], channels={}))
            channel = KEYS[item["channel"]]
            assert channel not in row["channels"] and item["level"] == row["level"]
            row["channels"][channel] = {"decision": item["editorialDecision"]}
        return list(result.values())
    return matrix.get("rows") or matrix.get("actions") or matrix["review"]


def decisions(row):
    fields = (row.get("channels") or row.get("judgments") or row.get("fieldReview")
              or row.get("judgement") or row.get("fields") or row["review"]["fieldDecisions"])
    result = {}
    for key, field in fields.items():
        value = next(field[k] for k in ("color", "candidate", "editorialStatus", "verdict", "decision") if k in field)
        result[KEYS.get(key, key)] = value
    assert set(result) == set(CHANNELS)
    return result


def check():
    index = json.loads((BASE / "review-index.json").read_text())
    guide = json.loads((BASE / "playground-actions.json").read_text())
    games = {g["game"]: g for g in guide["games"]}
    evidence, unresolved = [], []
    total = Counter()
    assert len(games) == len(index["games"]) == 21
    for g in index["games"]:
        name = g["game"]
        entry = games.pop(name)
        assert entry["sourceSha"] == g["sourceSha"] and entry["reviewFile"] == g["reviewFile"]
        path = BASE / g["reviewFile"]
        raw = path.read_bytes()
        m = json.loads(gzip.decompress(raw) if path.suffix == ".gz" else raw)
        ranks = {}
        proposals, levels = Counter(), Counter()
        records = rows(name, m)
        assert len(records) == g["reviewedActions"] == g["totalActions"] and g["completeTextReview"]
        for n, row in enumerate(records, 1):
            assert row["sequence"] == n, (name, n)
            level = row["level"]
            levels[level] += 1
            ranks[n] = (level, levels[level])
            for field, verdict in decisions(row).items():
                assert verdict in PROPOSED | FALLBACK | {"open"}
                if verdict == "open":
                    unresolved.append([name, n, field])
                proposals[field] += int(verdict in PROPOSED)
        assert len(levels) == g["levels"]
        assert [proposals[field] for field in CHANNELS] == g["eligibleWhyCheckObserved"], (name, proposals)
        assert len(records)*3 == g["reviewedFields"]
        if not g["historicalF"]:
            assert [(k,v) for k,v in levels.items()] == [(x["level"], x["actions"]) for x in g["native"]["perLevel"]]
        for anchor in entry["anchors"]:
            assert ranks[anchor["globalAction"]] == (anchor["level"], anchor["localAction"]), (name, anchor)
        total.update(proposals)
        total.update(dict(reviewedActions=len(records), reviewedFields=len(records)*3,
                          totalLevels=len(levels), playgroundAnchors=len(entry["anchors"])))
        evidence.append(dict(game=name, sha256=hashlib.sha256(raw).hexdigest(), actions=len(records),
                             proposals=proposals, anchors=len(entry["anchors"])))
    assert not games
    for key, count in total.items():
        scope = index["summary"]["editoriallyEligibleFields"] if key in CHANNELS else index["summary"]
        assert count == scope[key], key
    assert total["reviewedFields"] - sum(total[c] for c in CHANNELS) == index["summary"]["notAdmittedFields"]
    assert unresolved == [["GRIL", 72, "Why"]]
    return dict(totals=total, open=unresolved, matrices=evidence)


if __name__ == "__main__":
    print(json.dumps(check(), ensure_ascii=False, indent=2))
