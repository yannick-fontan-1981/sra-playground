"""Verify the raw decision and acquired receipt at each recorded offset.

Run from the repository root with the directory containing the four original
ZIP artifacts, named by the first eight characters of the source SHA.
No replay, no extraction of logs, no changes to editorial decisions.
"""
import gzip
import hashlib
import json
from pathlib import Path
import sys
from zipfile import ZipFile

root = Path("docs/diagnostics/sic-clarity-lot-1")


def read_event(stream, location):
    stream.seek(location["offset"])
    raw = stream.read(location["bytes"])
    assert hashlib.sha256(raw).hexdigest() == location["sha256"]
    return json.loads(raw)


def verify(short, directory):
    folder = root / ("native-" + short)
    index = json.loads((folder / "artifact-index.json").read_bytes())
    source = index["sourceSha"]
    assert source.startswith(short)
    archive = directory / (short + ".zip")
    with archive.open("rb") as file:
        assert hashlib.file_digest(file, "sha256").hexdigest() == index["archiveSha256"]
    games = {}
    with ZipFile(archive) as z, z.open("native/native.jsonl.audit-events.jsonl") as stream:
        manifest = json.loads(z.read("manifest.json"))
        assert manifest["sourceSha"] == source
        for game in manifest["request"]["games"]:
            blob = z.read("native/" + game + "-source-proof.json.gz")
            assert blob == (folder / (game + "-source-proof.json.gz")).read_bytes()
            proof = json.loads(gzip.decompress(blob))
            assert proof["sourceSha"] == source
            refs = continuations = 0
            for n, action in enumerate(proof["examples"], 1):
                key = (game, n)
                locations = action["locations"]
                before = read_event(stream, locations["executed"])
                after = read_event(stream, locations["acquired"])
                for event, kind in [(before, "executed"), (after, "acquired")]:
                    assert event["kind"] == kind and event["sourceSha"] == source, key
                    assert (event["code"], event["sequence"]) == key, key
                    assert event["level"] == action["level"], key
                decision = before["availableDecision"]
                choice = action["choice"]
                captured = choice["capturedAt"]
                assert decision["phase"] == "authorised_not_executed", key
                assert decision["sequence"] == captured["sequence"] == n - 1, key
                assert decision["level"] == captured["level"] == action["level"], key
                assert before["command"] == action["command"], key
                assert before["before"] == action["publicBefore"], key
                assert before["after"] == action["publicAfter"], key
                # The host adds the action reference and continuation when binding
                # the clause. Compare the original unrendered decision facts.
                for name in ("schema", "criterion", "facts", "evidence"):
                    assert choice[name] == before["rawChoice"][name], (key, name)
                citations = set(choice["evidence"])
                if "continuation" in choice:
                    link = choice["continuation"]
                    assert n > 1 and link["action"] == n - 1, key
                    previous = proof["examples"][n - 2]["receipt"]["nativeCheck"]
                    for name in ("observationRef", "matched", "reason"):
                        assert link[name] == previous[name], (key, name)
                    citations.add(link["observationRef"])
                    continuations += 1
                assert citations <= set(before["knownEvidence"]), key
                refs += len(citations)
                assert after["receipt"] == action["receipt"], key
            games[game] = {"actions": len(proof["examples"]), "knownEvidence": refs,
                           "continuations": continuations}
    return {"sourceSha": source, "archiveSha256": index["archiveSha256"], "games": games}


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run with Python assertions enabled")
    series = [verify(short, Path(sys.argv[1])) for short in ["42e7cd34", "17ead5ea", "1cbf184b", "73aa8ed0"]]
    print(json.dumps(series, indent=2))
