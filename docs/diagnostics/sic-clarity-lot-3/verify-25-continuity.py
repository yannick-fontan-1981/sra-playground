"""Verify the 26 archived cohorts and two actor controls without replaying games."""
import argparse
import hashlib
import json
import re
import subprocess
import tempfile
import zipfile
from io import BytesIO
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
BASE = Path(__file__).with_name("series-24-continuity.json")
BASE_HASH = "52ef82e4e49e3fdc05ba08e9b57aa5a5cea95461645f2a9296989ea567862945"


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def jsonl(raw):
    return [json.loads(line) for line in raw.splitlines()]


def validate_actor(archive, code, source):
    require(sorted(archive.namelist()) == ["result.jsonl", "result.jsonl.levels"], code + " files")
    r = json.loads(archive.read("result.jsonl"))
    rows = r["levelStats"]
    require(r["code"] == code and r["target"] == r["levels"] == 8
            and r["parallelWorkers"] == 1 and r["mode"] == "sic"
            and r["reason"] == "target_levels_completed"
            and r["actions"] == r["authority"] == sum(row["actions"] for row in rows), code + " campaign")
    require([row["level"] for row in rows] == list(range(1, 9)), code + " levels")
    require(jsonl(archive.read("result.jsonl.levels")) == [{"code": code, "level": row} for row in rows],
            code + " retained level statistics")
    for row in rows:
        budget = row["budget"]
        require(row["won"] is True and 0 < row["actions"] <= budget["actions"]
                and 0 <= row["activeMs"] <= budget["activeTimeMs"], f"{code} L{row['level']} budget")
    witness = {key: r[key] for key in ("levels", "actions", "trace")}
    require(witness == source["actors"][code], code + " changed actor trace, levels or actions")
    return witness, [row["budget"] for row in rows]


def evaluate(files, actor_budgets):
    # Passing the validated paths is essential. An empty CLI would perform a new campaign.
    require(len(files) == 26, "incomplete continuity input")
    subprocess.run(["npm", "run", "test:sic-continuity", "--", *files],
                   cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    js = r"""
        import assert from 'node:assert/strict';
        import { readFileSync } from 'node:fs';
        import { checkRun } from './scripts/verify-sic-continuity.mjs';
        import { historicalReplayReferences, replayCampaignBudgets } from './scripts/sic-replay-budgets.mjs';
        const read = path => JSON.parse(readFileSync(path, 'utf8'));
        const history = historicalReplayReferences(read('docs/architecture/sic-v8-level6-campaign-7bb9f152.json'));
        const supplied = read('docs/architecture/sic-replay-reference-levels-20261126.json');
        for (const [code, budgets] of Object.entries(read(0))) {
          assert.deepEqual(budgets, replayCampaignBudgets(code, 8, history, supplied), code + ' reference budgets');
        }
        const rows = process.argv.slice(1).flatMap(path =>
          readFileSync(path, 'utf8').trim().split(/\r?\n/).map(JSON.parse));
        rows.sort((a, b) => a.code.localeCompare(b.code, 'en'));
        process.stdout.write(JSON.stringify(rows.flatMap(checkRun)));
    """
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js, *files],
                                             cwd=ROOT, input=json.dumps(actor_budgets).encode()))


def verify(directory, sha, run):
    raw = BASE.read_bytes()
    require(digest(raw) == BASE_HASH, "series 24 reference changed")
    ref = json.loads(raw)
    require(re.fullmatch(r"[0-9a-f]{40}", sha) and run > 0, "invalid expected SHA or run")
    workflow = (ROOT / ".github/workflows/sic-continuity.yml").read_text()
    matrix = {name: (cohort, int(end), int(cap)) for name, cohort, end, cap in re.findall(
        r"- \{ name: ([\w-]+), cohort: '?([^' ]+)'?, end: (\d+), cap: (\d+) \}", workflow)}
    require(set(matrix) == {m["name"] for m in ref["manifests"]}, "continuity cohort list changed")
    index = json.loads((directory / "artifacts.json").read_bytes())
    selected = [a for a in index if a["name"].startswith(("sic-continuity-", "observed-actor-"))]
    cohorts = {f"sic-continuity-{sha}-{key}": key for key in matrix}
    controls = {f"observed-actor-{sha}-{code}": code for code in ref["actors"]}
    require(len(selected) == len({a["id"] for a in selected}) == 28
            and {a["name"] for a in selected} == set(cohorts) | set(controls), "missing, mixed or duplicate artifacts")
    actors, games, budgets, manifests, artifacts = {}, {}, {}, [], []
    with tempfile.TemporaryDirectory() as tmp:
        files = []
        for item in sorted(selected, key=lambda a: a["name"]):
            full, identity, origin = item["name"], item["id"], item["workflow_run"]
            require(origin["id"] == run and origin["head_sha"] == sha
                    and origin["head_branch"] == "codex/sic-clarity-lot-3"
                    and origin["repository_id"] == origin["head_repository_id"] == 1431480970,
                    full + " wrong GitHub source")
            require(type(identity) is int and identity > 0, full + " invalid artifact ID")
            data = (directory / f"{identity}.zip").read_bytes()
            h = digest(data)
            require(len(data) == item["size_in_bytes"] and "sha256:" + h == item["digest"], full + " archive hash")
            record = {"id": identity, "name": full, "sha256": h, "size": len(data)}
            if sha == ref["source"] and run == ref["run"]:
                require(record in ref["artifacts"], full + " series 24 archive identity")
            artifacts.append(record)
            with zipfile.ZipFile(BytesIO(data)) as z:
                if full in controls:
                    code = controls[full]
                    actors[code], budgets[code] = validate_actor(z, code, ref)
                    continue
                name = cohorts[full]
                cohort, end, cap = matrix[name]
                codes = sorted(cohort.removeprefix("source:").split(","))
                file, manifest = name + ".jsonl", name + ".manifest.json"
                require(sorted(z.namelist()) == [file, manifest], name + " file list")
                raw = z.read(file)
                binding = {"name": name, "file": file, "sha256": digest(raw)}
                expected = {**binding, "schema": "sic.continuity-ci.v1", "sha": sha, "runId": str(run),
                            "cohort": cohort, "codes": codes, "start": 1, "end": end, "cap": cap,
                            "solver": "sic", "parallelWorkers": 1}
                require(json.loads(z.read(manifest)) == expected, name + " manifest mismatch")
                manifests.append(binding)
                rows = jsonl(raw)
                require(sorted(row["code"] for row in rows) == codes, name + " games")
                for row in rows:
                    code = row["code"]
                    levels = row["levels"]
                    require(code not in games and row["start"] == row["parallelWorkers"] == 1
                            and row["initialCompleted"] == 0 and row["solver"] == "sic"
                            and row["finish"] == len(levels) == end and row["cap"] == cap
                            and all(0 < v["actions"] <= cap for v in levels), code + " campaign or budget")
                    games[code] = {"levels": end, "actions": sum(v["actions"] for v in levels), "cap": cap}
                target = Path(tmp) / file
                target.write_bytes(raw)
                files.append(target)
        require(games == ref["games"], "changed game coverage, action count or cap")
        measures = evaluate(files, budgets)
    changed = [f"{a['game']} L{a['level']}" for a, b in zip(ref["measures"], measures) if a != b]
    fingerprint = digest(json.dumps(measures, separators=(",", ":")).encode())
    require(len(measures) == 175 and not changed and fingerprint == ref["measuresSha256"],
            f"continuity drift {changed}, {len(measures)} measurements, digest {fingerprint}")
    totals = {"cohorts": len(manifests), "games": len(games), "levels": len(measures),
              "actions": sum(v["commands"] for v in measures), "continued": sum(v["continued"] for v in measures),
              "series": sum(v["series"] for v in measures), "changedLevels": changed}
    require(totals == ref["totals"], "changed continuity totals")
    return {"source": sha, "run": run, "artifacts": artifacts,
            "reference": {**{k: ref[k] for k in ("source", "run", "measuresSha256")}, "fileSha256": BASE_HASH},
            "verified": True,
            "validation": {"archiveHashes": len(artifacts), "manifestHashes": len(manifests),
                           "allCohortsFromLevelOne": True, "parallelWorkers": 1,
                           "unchangedLevelMeasures": len(measures), "unchangedActorTraces": sorted(actors),
                           "actorBudgetsChecked": sum(map(len, budgets.values())), "nativeReplayPerformed": False},
            "totals": totals, "games": dict(sorted(games.items())), "actors": actors,
            "manifests": manifests, "measures": measures, "measuresSha256": fingerprint}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="artifacts.json and GitHub archives named <id>.zip")
    parser.add_argument("--sha", required=True)
    parser.add_argument("--run", type=int, required=True)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    result = verify(args.directory, args.sha, args.run)
    if args.output:
        require(args.output.resolve() != BASE.resolve(), "cannot overwrite the series 24 reference")
        args.output.write_text(json.dumps(result, indent=2) + "\n")
    print(json.dumps({k: result[k] for k in ("source", "run", "totals", "actors", "measuresSha256")}))
