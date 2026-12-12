"""Contrôler l'inventaire BCA de F sans lancer de jeu. Python 3.10+ et Git."""
import argparse
import collections
import csv
import gzip
import hashlib
import io
import json
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent
ENGINE = "4f9d2632957dfafcb9752a870435ca91d6ac4bc4"
RUN = 48395000648
SOURCE = "docs/diagnostics/sic-choice-rationale-109/candidate-f-"
BLOBS = {
    "official-report": "8ce9dbec1d3c8b016a6f7c18f988ef97018d6772",
    "projection-exact-proof": "4bdb060be6b775d299392bcc17b4906a3165c509",
    "explainability-corpus": "0a3ab019c87b5e440c9dc3d22c1dee20af07d461",
}
G01 = {"famille": "3ddc93c3f9a3e298efc01eec06460c6b527bf596",
       "critere": "f7f3d5b17930952e6ea620931fce1f7023c2d3f8"}
LOCAL = {"FT09", "ESCT", "SPOR"}
STATUTS = ("citée", "implicite", "non couverte", "inconnue")
PISTES = [f"C{i:02d}" for i in range(1, 15)] + ["CONSENSUS"]


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def blob(raw):
    return hashlib.sha1(f"blob {len(raw)}\0".encode() + raw).hexdigest()


def read_source(root, name):
    path = root / (SOURCE + name + ".json.gz")
    sha = BLOBS[name]
    raw = path.read_bytes() if path.exists() else subprocess.check_output(
        ["git", "-C", str(root), "cat-file", "blob", sha])
    check(blob(raw) == sha, f"objet différent du dépôt figé : {path}")
    data = json.loads(gzip.decompress(raw))
    check(data["sourceSha"] == ENGINE, name)
    return data


def table(rows):
    out = io.StringIO()
    writer = csv.DictWriter(out, fieldnames=list(rows[0]), lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return out.getvalue().encode("utf-8")


def counts(values):
    return " ".join(f"{key}={n}" for key, n in sorted(values.items()) if n)


def summary(data, label):
    sortkey = lambda key: (-len(data[key]), -sum(data[key].values()), key)
    rows = [{label: key, "jeux": len(data[key]), "gestes": sum(data[key].values()),
             "detail": counts(data[key])} for key in sorted(data, key=sortkey)]
    check(blob(table(rows)) == G01[label], f"écart avec G01 pour {label}")
    return rows


def index_f(report, projection):
    check(not report["integrity"] and projection["runId"] == RUN, "source F")
    games, ops = {}, {}
    fam = collections.defaultdict(collections.Counter)
    crit = collections.defaultdict(collections.Counter)
    for pair in report["games"]:
        game = pair["candidate"]
        c = game["code"]
        check(c not in games and game["sourceSha"] == ENGINE and game["observed"], c)
        games[c] = game
        for f, part in game["families"].items():
            if part["actions"]:
                fam[f][c] = part["actions"]
        check(sum(part["actions"] for part in game["families"].values()) ==
              sum(level["actions"] for level in game["levels"]) == game["actions"], c)
    resets = {}
    for op in projection["operations"]:
        c, n = op["game"], op["sequence"]
        key = c, n
        if op["kind"] == "recovery":
            check(key not in resets, key)
            resets[key] = (op["level"], op["operation"])
            continue
        check(op["kind"] == "action" and c in games and key not in ops, key)
        loc = op["locations"]
        check(loc["detail"]["artifact"] == loc["executed"]["artifact"] == games[c]["artifact"], key)
        check(all(len(loc[t]["sha256"]) == 64 for t in ("detail", "executed", "acquired")), key)
        check(bool(op["criterion"]) == bool(loc["sourceChoiceSha256"]) ==
              bool(loc["knownCitedEvidence"]), key)
        check(all(op["fields"][t]["text"] for t in ("reason", "expectation", "result")), key)
        if op["criterion"]:
            crit[op["criterion"]][c] += 1
        ops[key] = op
    check(resets == {(c, r["sequence"]): (r["level"], r["operation"])
                     for c, game in games.items() for r in game["recoveries"]}, "récupérations")
    check((len(games), len(ops), len(resets)) == (109, 19768, 5), "périmètre")
    check(sum(len(g["levels"]) for g in games.values()) == 708, "niveaux")
    for c, game in games.items():
        n = 0
        for level in game["levels"]:
            for _ in range(level["actions"]):
                n += 1
                check(ops[c, n]["level"] == level["level"], (c, n, "niveau avant geste"))
    return games, ops, fam, crit


def samples_f(corpus, games, ops):
    check(corpus["associatedCampaignRunId"] == RUN, "association F")
    proofs = {p["game"]: p for p in corpus["nativeProofs"]}
    check(set(proofs) == set(games) and len(proofs) == len(corpus["nativeProofs"]), "reçus")
    samples = {}
    other = collections.Counter()
    for game in corpus["games"]:
        code = game["code"]
        proof = proofs[code]
        check(proof["sourceSha"] == ENGINE, code)
        if code in LOCAL:
            check(proof["kind"] == "clean_local_native_replay", code)
            other[code] = sum(s["kind"] == "action" for s in game["samples"])
            continue
        check(proof["kind"] == "github_actions_native_replay" and proof["runId"] == RUN, code)
        for s in game["samples"]:
            if s["kind"] == "recovery":
                continue
            key = code, s["sequence"]
            check(s["kind"] == "action" and key not in samples, key)
            op = ops[key]
            for k in ("game", "level", "criterion", "decisionRef", "locations"):
                check(s[k] == op[k], (key, k))
            samples[key] = s
    check(len(samples) == 492 and sum(other.values()) == 314, "sessions")
    check(sum(bool(s["facts"] and s["texts"]["reason"]) for s in samples.values()) == 461,
          "faits et raisons")
    check(sum(bool(s["texts"]["expectation"]) for s in samples.values()) == 73,
          "attentes dans les extraits")
    return samples, other


def notes_f(ops, samples):
    notes = {}
    with (HERE / "lectures.csv").open(encoding="utf-8", newline="") as file:
        for row in csv.DictReader(file):
            key = row["jeu"], int(row["action"])
            check(key in ops and key not in notes and all(row.values()), key)
            codes = row["pistes"].split()
            check(set(codes) <= set(PISTES) and len(set(codes)) == len(codes), key)
            check(row["statut"] in STATUTS, key)
            s = samples.get(key)
            check((row["statut"] == "inconnue") == (not s or not s["facts"]), key)
            notes[key] = row
    check(len(notes) == 113 and {k[0] for k in notes} == {k[0] for k in ops}, "lectures")
    for key, phrase in [(("ZIPP", 24), "It covered the indicated position"),
                        (("WA30", 548), "It did not cover the indicated position"),
                        (("RECR", 90), "did not identify the tracked piece")]:
        check(phrase in samples[key]["texts"]["result"], key)
    return notes


def ref(op):
    return f'{op["game"]} L{op["level"]} A{op["sequence"]}'


def fields(op):
    return {f"projection_{k}": op["fields"][k]["text"] for k in ("reason", "expectation", "result")}


def generate(root):
    report, projection, corpus = [read_source(root, k) for k in BLOBS]
    games, ops, fam, crit = index_f(report, projection)
    samples, other = samples_f(corpus, games, ops)
    notes = notes_f(ops, samples)
    families = summary(fam, "famille")
    criteria = summary(crit, "critere")
    by_criterion = collections.defaultdict(list)
    for key, op in sorted(ops.items()):
        if op["criterion"]:
            by_criterion[op["criterion"]].append(key)
    for row in criteria:
        keys = by_criterion[row["critere"]]
        detailed = [k for k in keys if k in samples]
        annotated = [k for k in keys if k in notes]
        key = (annotated or detailed or keys)[0]
        op = ops[key]
        row.update(extraits_F=len(detailed), exemple=ref(op),
                   pistes_examinees=" | ".join(f'{ref(ops[k])} {notes[k]["pistes"]} ({notes[k]["statut"]})'
                                               for k in annotated),
                   **fields(op), execution_sha256=op["locations"]["executed"]["sha256"])
    details, overview = [], []
    for c, game in sorted(games.items()):
        ck = [k for k in notes if k[0] == c]
        fk = {f: m[c] for f, m in fam.items() if c in m}
        criteria_count = {cid: m[c] for cid, m in crit.items() if c in m}
        extracts = [s for (code, _), s in samples.items() if code == c]
        for k in sorted(ck):
            op, s = ops[k], samples.get(k)
            texts = s["texts"] if s else {}
            loc = op["locations"]
            details.append(dict(
                repere=ref(op), **notes[k], critere=op["criterion"] or "",
                extrait_F="oui" if s else "non", champs_faits=" ".join((s or {}).get("facts") or {}),
                raison_extrait=texts.get("reason"), attente_extrait=texts.get("expectation"),
                retour_extrait=texts.get("result"), **fields(op),
                choix_sha256=loc["sourceChoiceSha256"], execution_sha256=loc["executed"]["sha256"],
                acquis_sha256=loc["acquired"]["sha256"]))
        overview.append(dict(
            jeu=c, niveaux=len(game["levels"]), gestes=game["actions"],
            recuperations=" ".join(f'L{r["level"]}/{r["operation"]}/{r["sequence"]}' for r in game["recoveries"]),
            sans_critere=game["actions"]-sum(criteria_count.values()), extraits_F=len(extracts),
            extraits_avec_faits=sum(bool(s["facts"]) for s in extracts),
            extraits_avec_attente=sum(bool(s["texts"]["expectation"]) for s in extracts),
            extraits_locaux_ecartes=other[c],
            lectures=" | ".join(f'{ref(ops[k])} {notes[k]["pistes"]} ({notes[k]["statut"]})' for k in sorted(ck)),
            familles=counts(fk), criteres=counts(criteria_count)))
    check(sum(r["sans_critere"] for r in overview) == 636, "actions sans identifiant")
    return {"jeux.csv": overview, "familles.csv": families, "criteres.csv": criteria,
            "preuves.csv": details}


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--racine", type=Path, default=HERE.parents[3])
    cli.add_argument("--ecrire", action="store_true", help="remplacer uniquement les quatre tables dérivées")
    args = cli.parse_args()
    outputs = generate(args.racine)
    for name, rows in outputs.items():
        path = HERE / name
        if args.ecrire:
            path.write_bytes(table(rows))
        check(path.read_bytes() == table(rows), f"{name} ne correspond pas aux sources")
        print(name, len(rows))
    print("Lectures", dict(collections.Counter(row["statut"] for row in outputs["preuves.csv"])))


if __name__ == "__main__":
    main()
