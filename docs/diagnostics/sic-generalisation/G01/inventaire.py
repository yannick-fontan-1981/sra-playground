"""G01. Reconstruire les inventaires depuis des pièces Git figées, sans lancer le SRA."""
import argparse
from collections import Counter, defaultdict
import csv
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess

HERE = Path(__file__).resolve().parent
MAIN = "1e48ce6c03513fe87ef14be3f751fe5031a7fd01"
V8 = "8ce7ee3563fa1d5eca1639c6ad03975cfc962460"
ENGINE = "4f9d2632957dfafcb9752a870435ca91d6ac4bc4"
RUN = 48395000648
ARCH = "docs/architecture/sic-v8-"
F = "docs/diagnostics/sic-choice-rationale-109/candidate-f-"
FILES = {
    ARCH + "strategies-observees.md": "d07febf7fb034f4a96d178af315c47ca3ce26175",
    ARCH + "composition-des-98-strategies.md": "26a5a801cf3edc8d2faf88407448e483eed50bb5",
    ARCH + "sous-strategies.md": "f7be3253ccc842dcedadd714efcd55e530048b2d",
    F + "official-report.json.gz": "8ce9dbec1d3c8b016a6f7c18f988ef97018d6772",
    F + "projection-exact-proof.json.gz": "4bdb060be6b775d299392bcc17b4906a3165c509",
    F + "explainability-corpus.json.gz": "0a3ab019c87b5e440c9dc3d22c1dee20af07d461",
}
RECEIPTS = F + "native-receipts"
TREE = "ea24d7fbb1cf78df7fd2ced08500891031aa319b"


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def git(*args):
    return subprocess.check_output(["git", *args], cwd=HERE)


def blob(path):
    return git("show", MAIN + ":" + path)


def table(rows):
    target = io.StringIO()
    writer = csv.DictWriter(target, fieldnames=list(rows[0]), lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return target.getvalue()


def markdown(data):
    for n, line in enumerate(data.decode().splitlines(), 1):
        if line.startswith("|") and line.endswith("|"):
            yield n, [x.strip().replace(chr(96), "") for x in line[1:-1].split("|")]


def inventory(observed, proposed):
    witnesses = [(n, r) for n, r in markdown(observed) if len(r) == 5 and r[-1].isdigit()]
    matrix = [(n, r) for n, r in markdown(proposed) if r[0].isdigit()]
    primitives = {r[0]: (n, r) for n, r in markdown(proposed) if re.fullmatch("P[0-9]{2}", r[0])}
    require(len(witnesses) == len(matrix) == len(set(w[0] for _, w in witnesses)) == 98, "témoins")
    require(list(primitives) == [f"P{i:02}" for i in range(1, 16)], "primitives")
    entries, mentions = [], defaultdict(list)
    for i, ((a, w), (b, m)) in enumerate(zip(witnesses, matrix), 1):
        require(w[0] == m[1] and int(m[0]) == i, f"alignement D{i:02}")
        match = re.fullmatch(r"([A-Z0-9]{4}) · N(\d+) · (\d+) · ACTION(\d+)", w[2])
        require(match, w[2])
        code, level, seq, action = match.groups()
        key = f"D{i:02}"
        require(i > 95 or int(seq) <= 16, key)
        for token in dict.fromkeys(m[2].split(" → ")):
            require(token in primitives, token)
            mentions[token].append(key)
        require(w[3].split(" · ")[0] in {"Confirmée", "Contredite", "Sans prédiction vérifiée"}, key)
        entries.append(dict(id=key, demarche=w[0], jeu=code, niveau=int(level), geste=int(seq),
                            commande="ACTION" + action, retour=w[3], usages_session=int(w[4]),
                            corpus="ouvertures" if i <= 95 else "ciblé",
                            identifiants=w[1], composition_proposee=m[2], conditions_proposees=m[3],
                            ligne_temoin=a, ligne_proposition=b))
    require(sum(x["usages_session"] for x in entries[:95]) == 1519, "total d’ouverture")
    summary = [dict(code=key, primitive=r[1], declencheur=r[2], resultat_attendu=r[3],
                    mentions=len(mentions[key]), demarches=" ".join(mentions[key]), ligne=n)
               for key, (n, r) in primitives.items()]
    return entries, summary


def games(report):
    require(report["sourceSha"] == ENGINE and report["integrity"] == [], "rapport F")
    index = {}
    for pair in report["games"]:
        g = pair["candidate"]
        code = g["code"]
        require(code not in index and g["observed"] and g["sourceSha"] == ENGINE, code)
        require(g["reason"] == "target_levels_completed" and len(g["levels"]) ==
                g["officialLevelsCompleted"] and all(l["status"] == "won" for l in g["levels"]), code)
        require(g["actions"] == sum(l["actions"] for l in g["levels"]) ==
                sum(x["actions"] for x in g["families"].values()), "total " + code)
        index[code] = g
    require(len(index) == 109, "jeux F")
    return index


def operations(index, projection):
    require(projection["sourceSha"] == ENGINE and projection["runId"] == RUN, "source index F")
    ops, recoveries = {}, Counter()
    criteria, unknown = defaultdict(Counter), Counter()
    for op in projection["operations"]:
        code = op["game"]
        g = index[code]
        if op["kind"] == "recovery":
            recoveries[code] += 1
            continue
        require(op["kind"] == "action", op["kind"])
        key = code, op["sequence"]
        require(key not in ops, "doublon " + str(key))
        loc = op["locations"]
        for section in ("detail", "executed"):
            require(loc[section]["artifact"] == g["artifact"] and
                    re.fullmatch("[a-f0-9]{64}", loc[section]["sha256"]), str(key))
        ops[key] = op
        criterion = op["criterion"]
        if criterion is None:
            unknown[code] += 1
        else:
            require(re.fullmatch(r"[a-zA-Z0-9_.-]+", criterion), "critère")
            criteria[criterion][code] += 1
    for code, g in index.items():
        require(recoveries[code] == len(g["recoveries"]), "récupérations " + code)
        seq = 0
        for level in g["levels"]:
            for _ in range(level["actions"]):
                seq += 1
                require(ops[code, seq]["level"] == level["level"], "chronologie " + code)
    require(len(ops) == 19768 and sum(recoveries.values()) == 5, "périmètre")
    return ops, criteria, unknown


def receipt(raw, proof, g, ops):
    code = g["code"]
    require(proof["game"] == code and proof["sourceSha"] == ENGINE and
            proof["kind"] == "github_actions_native_replay" and proof["runId"] == RUN, code)
    require(hashlib.sha256(raw).hexdigest() == proof["receiptSha256"], "empreinte " + code)
    r = json.loads(raw)
    require(r["code"] == code and r["sourceSha"] == ENGINE and r["sourceDirty"] is False
            and r["startLevel"] == 1 and r["mode"] == "sic" and
            r["sourceTreeFingerprint"] == r["frozenSourceTreeFingerprint"] ==
            proof["sourceTreeFingerprint"], "origine " + code)
    effects = r["effects"]
    require(len(effects) == g["actions"] and not g["recoveries"], "indexation " + code)
    require(Counter(e[7] for e in effects) ==
            Counter({k: x["actions"] for k, x in g["families"].items()}), "familles " + code)
    before = 1
    for seq, effect in enumerate(effects, 1):
        op = ops[code, seq]
        require(op["level"] == before and proof["archive"]["sha256"] ==
                op["locations"]["executed"]["artifactSha256"], f"{code} A{seq}")
        before = effect[5] + 1  # niveaux terminés après la commande
    return effects


def compare(row, op, effects):
    n = row["geste"]
    info = dict(id=row["id"], jeu=row["jeu"], geste=n, niveau_v8=row["niveau"],
                niveau_f=op["level"], commande_v8=row["commande"], commande_f=None,
                famille_f=None, carte_f=None, critere_f=op["criterion"],
                sha256_execution_f=op["locations"]["executed"]["sha256"])
    if op["level"] != row["niveau"]:
        return dict(info, constat="autre_niveau")
    if effects is None:
        return dict(info, constat="recu_du_run_absent")
    effect = effects[n-1]
    info.update(commande_f=f"ACTION{effect[0]}", famille_f=effect[7], carte_f=effect[6])
    if info["commande_f"] != row["commande"]:
        result = "commande_distincte"
    elif effect[0] != 6:
        result = "meme_identifiant"
    elif row["id"] == "D98":
        require(row["jeu"] == "DICO" and n == 1 and effect[1] == {"x": 16, "y": 3}
                and effect[5] == 0, "clic DICO")
        result = "clic_distinct_documente"
    else:
        result = "clic_cible_v8_inconnue"
    return dict(info, constat=result)


def usage(mapping, field):
    return [{field: k, "jeux": len(by_game), "gestes": sum(by_game.values()),
             "detail": " ".join(f"{code}={by_game[code]}" for code in sorted(by_game))}
            for k, by_game in sorted(mapping.items(),
                                     key=lambda x: (-len(x[1]), -sum(x[1].values()), x[0]))]


def partition(rows):
    return {key: {"identifiants": len(part), "gestes": sum(x["gestes"] for x in part)}
            for key, part in [("un_jeu", [x for x in rows if x["jeux"] == 1]),
                              ("plusieurs_jeux", [x for x in rows if x["jeux"] > 1])]}


def build():
    for path, sha in {**FILES, RECEIPTS: TREE}.items():
        require(git("rev-parse", MAIN + ":" + path).decode().strip() == sha, path)
    witnesses, primitives = inventory(blob(ARCH + "strategies-observees.md"),
                                      blob(ARCH + "composition-des-98-strategies.md"))
    require("Le clic (25, 36) ouvre le niveau 2." in blob(ARCH + "sous-strategies.md").decode(), "D98")
    report, projection, corpus = [json.loads(gzip.decompress(blob(F + name + ".json.gz")))
                                  for name in ("official-report", "projection-exact-proof",
                                               "explainability-corpus")]
    index = games(report)
    ops, criteria, unknown = operations(index, projection)
    require(corpus["sourceSha"] == ENGINE and corpus["associatedCampaignRunId"] == RUN, "corpus")
    proofs = {p["game"]: p for p in corpus["nativeProofs"]}
    require(len(corpus["nativeProofs"]) == len(proofs) == 109 and proofs.keys() == index.keys(), "index")
    selected = {}
    for code in sorted({r["jeu"] for r in witnesses}):
        proof = proofs[code]
        if proof["kind"] == "clean_local_native_replay":
            continue
        path = f"{RECEIPTS}/{code}.json"
        require(proof["receiptPath"] == path, path)
        selected[code] = receipt(blob(path), proof, index[code], ops)
    contrasts = [compare(w, ops[w["jeu"], w["geste"]], selected.get(w["jeu"])) for w in witnesses]
    families = defaultdict(Counter)
    for code, g in index.items():
        for name, stats in g["families"].items():
            if stats["actions"]:
                families[name][code] = stats["actions"]
    dominant = sum(any(len(families[f]) == 1 and s["actions"] * 2 > g["actions"]
                       for f, s in g["families"].items()) for g in index.values())
    by_family, by_criterion = usage(families, "famille"), usage(criteria, "critere")
    require(sum(x["gestes"] for x in by_criterion) + sum(unknown.values()) ==
            sum(x["gestes"] for x in by_family) == len(ops), "conservation des gestes")
    summary = dict(version=1, revision_sources=MAIN, objets_git={**FILES, RECEIPTS: TREE},
                   moteur_ouvertures=V8, moteur_ciblees=None, moteur_F=ENGINE, run_F=RUN,
                   demarches=len(witnesses), jeux_temoins=len({x["jeu"] for x in witnesses}),
                   retours=Counter(x["retour"] for x in witnesses), primitives=len(primitives),
                   jeux_F=len(index), niveaux_F=sum(len(g["levels"]) for g in index.values()),
                   gestes_F=len(ops), reprises_F=sum(len(g["recoveries"]) for g in index.values()),
                   qualification_explicative_rapport_F=report["qualified"],
                   familles=partition(by_family), couples_jeu_famille=sum(x["jeux"] for x in by_family),
                   jeux_majorite_famille_unique=dominant, criteres=partition(by_criterion),
                   gestes_sans_critere=sum(unknown.values()), par_jeu_sans_critere=unknown,
                   recus_F=len(selected), effets_controles=sum(map(len, selected.values())),
                   comparaison=Counter(x["constat"] for x in contrasts))
    return {"demarches.csv": table(witnesses), "primitives.csv": table(primitives),
            "familles.csv": table(by_family), "criteres.csv": table(by_criterion),
            "comparaison.csv": table(contrasts),
            "mesures.json": json.dumps(summary, indent=2, ensure_ascii=False, sort_keys=True) + "\n"}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="réécrire les six sorties")
    args = parser.parse_args()
    for name, body in build().items():
        path = HERE / name
        if args.write:
            path.write_bytes(body.encode())
        require(path.read_bytes() == body.encode(), name + " diffère des sources")
        print(name, hashlib.sha256(body.encode()).hexdigest())
