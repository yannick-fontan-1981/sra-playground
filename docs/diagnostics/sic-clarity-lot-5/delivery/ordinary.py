"""Compare the fresh Chromium run with the signed C9 archives, offline."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from zipfile import ZipFile

D = Path("docs/diagnostics/sic-clarity-lot-5")
C9 = json.loads((D / "campagne-9-relecture.json").read_bytes())
SCORES = C9["scores"]
GAMES = sorted([*SCORES, "SS01", "SS05", "SS07"])
# Run 48815224516. Ignore the rejected static build and two out-of-scope groups.
ARCHIVES = {
    "route": (16540317418, "f88d53a9e90053670722d13e084b85e0031fbe9ba50e04722b97e6fe06998988"),
    "relay": (16540116872, "486e61a91fce2df716e7420d1e5316d492ab2e6f02b855341416ac3c0504077c"),
    "contacts": (16540000001, "67b8af2b42c675fdff3289679e4a4129a9b5c96e89d3828a47fadc199ff5e639"),
    "links": (16539785962, "917465c7cbd14322d92428dc1a024111ac065da9407c92bd342595f46df6574a"),
    "probes": (16539466362, "4b191ec20235a605c5346893dbad40a13be9dc956aa6588fa62f035f2a01825c"),
    "turns": (16539381143, "ff859ebd7e9e149aa7631c8d8062cc6ced5e0c62ddaeada333ae5544f64df343"),
    "gates": (16538726537, "539216f471a2637e7095ecde04e22d43e8f02dc0666eb00938fd58ad33dc5630"),
    "checks": (16538336431, "4b5c71e745c2d86fd97a758e0eccacebf346f4fa507abe95cce631a3bfc29b28"),
}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def frame_key(ref):
    # Session UUID, epoch and revision can change. Compare the content key and
    # separately check the action, target level and public RGBA bytes.
    return ref.split(":frame:")[-1] if ref and ":frame:" in ref else None


def bitmap(pixels, palette):
    rgba = [bytes.fromhex(value[1:] + "ff") for value in palette]
    return sha(b"".join(rgba[ink] for row in pixels for ink in row))


def load_archive(path, games):
    with ZipFile(path) as archive:
        for browser in archive.namelist():
            if not browser.endswith("-browser.json"):
                continue
            game = Path(browser).name.split("-")[0]
            if game not in GAMES:
                continue
            folder = str(Path(browser).parent) + "/"
            assert archive.read(folder + "renderer.sha").decode().strip() == C9["renderer"]
            assert archive.read(folder + "source.sha").decode().strip() == C9["source"]
            rows = json.loads(archive.read(browser))
            assert game not in games and [r["n"] for r in rows] == list(range(1, len(rows)+1))
            games[game] = rows
            for r in json.loads(archive.read(folder + "fields.json")):
                if r["game"] != game:
                    continue
                old = rows[r["n"]-1]
                old["level"] = r["level"]
                old["variants"] = [x["display"].get("variant") for x in r["fields"]]
            with archive.open(folder + "run.jsonl.audit.jsonl") as stream:
                for line in stream:
                    r = json.loads(line)
                    if r.get("kind") != "action" or r.get("code") != game:
                        continue
                    step = r["summary"]
                    old = rows[r["sequence"]-1]
                    assert old["level"] == r["level"]
                    boards = [(step.get("decisionBoard") or {}).get("rows")]
                    boards += [(step.get("proof") or {}).get(k) for k in ("before", "after")]
                    old["pixels"] = [bitmap(b, r["publicBefore"]["palette"]) for b in boards if b]
                    old["evidence"] = [[e.get("beforeAction") or e.get("action"), e["level"],
                                        frame_key(e.get("observationRef"))] for e in step.get("evidence", [])]
            assert all("pixels" in row for row in rows)


def extract(root):
    root.mkdir(parents=True, exist_ok=True)
    games = {}
    for name, (artifact, expected) in ARCHIVES.items():
        path = root / (name + ".zip")
        if not path.exists():
            with path.open("wb") as f:
                subprocess.run(["gh", "api", f"repos/{{owner}}/{{repo}}/actions/artifacts/{artifact}/zip"],
                               stdout=f, check=True)
        assert sha(path.read_bytes()) == expected, name
        load_archive(path, games)
        print(name, len(games), flush=True)
    assert sorted(games) == GAMES
    assert sum(len(games[g]) for g in SCORES) == 3889
    (root / "reference.json").write_text(json.dumps(games, separators=(",", ":")))


def compare(root, out):
    previous = json.loads((root / "reference.json").read_bytes())
    current = json.loads((out / "ordinary-summary.json").read_bytes())
    admissions = json.loads((D / "reader-admissions.json").read_bytes())["entries"]
    changes = json.loads((D / "campagne-9-signatures.json").read_bytes())["changes"]
    protected = {(x["game"], x["action"], x["field"]): x for x in admissions}
    changed = {(x["game"], x["action"], x["field"]): x for x in changes}
    assert len(changed) == 247 and len(protected) == 2803
    assert sum(k[0] == "SS07" for k in protected) == 219
    # Bound to the original certificate, the complete successor digest and
    # the reviewed English sentence, including the witnesses outside C9.
    registry = json.loads(Path('src/sic/exact-field-reviews.json').read_bytes())
    successors = json.loads(Path('src/sic/exact-field-lot5-revalidations.json').read_bytes())
    reviewed = {}
    for g, n, name, prior, active, english, start, finish, edit in json.loads((D/'delivery/reader-bindings.json').read_bytes()):
        assert registry[g][name][n-1] == prior and successors[prior] == active
        assert len(start) == len(finish) == 16
        reviewed[g, n, name] = ('exact-' + active, english)
    assert len(reviewed) == len(successors) == 449
    deltas, variants, exceptions, failures = [], [], [], []
    rows = []
    for summary in current["rows"]:
        g = summary["game"]
        report = json.loads((out / (g + "-ordinary.json")).read_bytes())
        prior = previous[g]
        assert len(prior) == len(report["rows"])
        before = white = lost = gained = edits = checks = tested = new = frames = citations = 0
        for row, old in zip(report["rows"], prior):
            n = row["sequence"]
            assert (n, row["level"]) == (old["n"], old["level"])
            primary = [f for f in row["fields"] if not f["recovery"]]
            assert len(primary) == len(old["fields"]) == 3
            for field, ref, variant in zip(primary, old["fields"], old["variants"]):
                name, status, text, color = ref
                assert name == field["field"]
                key = (g, n, name)
                is_white = field["status"] == "composed_qualified"
                was_white = status == "composed_qualified"
                before += was_white
                white += is_white
                if (status, text, color) != (field["status"], field["text"], field["color"]):
                    lost += was_white and not is_white
                    gained += is_white and not was_white
                    edits += is_white == was_white
                    deltas.append(dict(key=key, old=ref, current=field))
                if variant != field.get("variant"):
                    variants.append(dict(key=key, old=variant, current=field.get("variant")))
                if key in reviewed:
                    signed = (field.get('variant'), sha(field['text'].encode()))
                    if not is_white or signed != reviewed[key]:
                        failures.append([key, "unexpected successor or English text"])
                if key in protected:
                    checks += 1
                    if not is_white or (field["text"] != text and key not in reviewed):
                        failures.append([key, "admitted C9 text or status changed"])
                if key in changed:
                    tested += 1
                    new += changed[key]["previousStatus"] == "prewritten"
                    if field["text"] != changed[key]["text"] or not is_white:
                        failures.append([key, "C9 admission, edit or renewal"])
                if g == "SS01" and name == "reason" and n in (37, 376) and is_white != (n == 376):
                    failures.append([key, "SS01 witness"])
        for proof in report["proofs"]:
            n = proof["sequence"]
            pixels = [c["rgba"] for c in proof["canvases"] if c["visible"]]
            expected = prior[n-1]["pixels"]
            for p in expected:
                if p in pixels:
                    frames += 1
                else:
                    exceptions.append([g, n, "frame", p, pixels])
        for link in report["links"]:
            key = frame_key(link["title"])
            if not key:
                continue
            n = link["from"]
            ref = [link["target"], link["targetLevel"], key]
            if ref in prior[n-1]["evidence"]:
                citations += 1
            else:
                exceptions.append([g, n, "reference", ref, prior[n-1]["evidence"]])
        if g in SCORES:
            assert before == SCORES[g]["white"]
            assert 3*len(prior)-before == SCORES[g]["orange"]
        if lost:
            failures.append([g, "lost compositions", lost])
        assert white == summary["composed"] == before + gained - lost
        rows.append(dict(game=g, before=before, white=white, orange=summary["orange"], gained=gained,
                         lost=lost, edits=edits, protected=checks, changes=tested, new=new,
                         targets=summary["targets"], jumps=summary["links"], citations=citations, frames=frames))
    totals = {k: sum(x[k] for x in rows) for k in ("protected", "changes", "new", "targets", "jumps", "citations", "frames")}
    if len(rows) != 24 or [totals[k] for k in ("protected", "changes", "new")] != [2803, 247, 105]:
        failures.append(["incomplete", len(rows), totals])
    details = dict(sha=current["sha"], renderer=C9["renderer"], run=C9["renderRun"], rows=rows,
                   totals=totals, deltas=deltas, variantChanges=variants, frameAndLinkDifferences=exceptions,
                   failures=failures)
    (out / "ordinary-comparison.json").write_text(json.dumps(details, indent=2))
    print("Ordinary C9", totals, "fields changed", len(deltas), "variant changes", len(variants),
          "frames or links to review", len(exceptions), "failed", len(failures))
    for item in failures[:8]:
        print(item)
    assert not failures, "C9 comparison failed, inspect ordinary-comparison.json"


if __name__ == "__main__":
    mode, root, *args = sys.argv[1:]
    if mode == "extract":
        extract(Path(root))
    elif mode == "compare":
        compare(Path(root), Path(args[0]))
    else:
        raise SystemExit("Expected extract or compare")
