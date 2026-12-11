"""Recouper F et chercher les citations postérieures, sans exécution du moteur."""
import csv
import gzip
import hashlib
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
G01 = HERE.parents[1] / "sic-generalisation" / "G01"
sys.path.insert(0, str(G01))
import inventaire as inv
import indices


def control(folder):
    def read(name):
        path = inv.F + name + ".json.gz"
        data = (folder / Path(path).name).read_bytes()
        blob = hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
        inv.require(blob == inv.FILES[path], path)
        return json.loads(gzip.decompress(data))

    games = inv.games(read("official-report"))
    ops, _, _ = inv.operations(games, read("projection-exact-proof"))
    corpus = read("explainability-corpus")
    proofs = {p["game"]: p for p in corpus["nativeProofs"]}
    samples = {(s["game"], s["sequence"]): s for g in corpus["games"] for s in g["samples"]}
    by_ref = {(op["game"], op["decisionRef"]): op for op in ops.values()}
    fiches = {f["id"]: f for f in map(json.loads, (HERE / "fiches.jsonl").read_text().splitlines())}
    # Vérifier le point de départ de BCA-02 sans confondre disponibilité et analyse.
    plan = HERE.parent / "lot-02" / "ordre-109.csv"
    with plan.open(encoding="utf-8") as fp:
        roster = list(csv.DictReader(fp))
    summaries = {g["code"]: g for g in corpus["games"]}
    inv.require(len(roster) == len(games) and {r["jeu"] for r in roster} == set(games), "jeux")
    for r in roster:
        code = r["jeu"]
        g = games[code]
        inv.require([int(r[k]) for k in ("niveaux_F", "gestes_F", "recuperations_F",
                    "extraits_disponibles")] == [len(g["levels"]), g["actions"], len(g["recoveries"]),
                    len(summaries[code]["samples"])] and r["origine_extraits"] == proofs[code]["kind"], code)
    result = {}
    with (G01 / "indices.csv").open(encoding="utf-8") as fp:
        for row in csv.DictReader(fp):
            g, i = row["jeu"], int(row["geste_test"])
            key = f"R11-{g}-A{i:03}"
            proof = fiches[key]["preuve_F"]
            data = (folder / "candidate-f-native-receipts" / (g + ".json")).read_bytes()
            effects = inv.receipt(data, proofs[g], games[g], ops)
            inv.require(hashlib.sha256(data).hexdigest() == proof["sha256_recu"], key)
            sample = samples[g, i]
            linked = indices.link(sample, by_ref, effects)
            inv.require(all(row[k] == ("" if v is None else str(v)) for k, v in linked.items()), key)
            current = sample["facts"]["preview"]
            for fields, source in [(proof["test"], current), (proof["temoin"], current["witness"])]:
                inv.require([fields["depart"], fields["marque"]] == [source["from"], source["indicated"]], key)
            w = current["witness"]
            inv.require([proof["temoin"][k] for k in ("avant", "apres", "arrivee", "boite")] ==
                        [w[k] for k in ("before", "after", "arrived", "arrivedBox")], key)
            inv.require(indices.command(effects[i]) == proof["suite"]["commande"] and
                        effects[i][7] == proof["suite"]["famille"] and
                        effects[i-1][5] == proof["test"]["credit"], key)
            start, end = [ops[g, j]["decisionRef"] for j in (i, i + 1)]
            inv.require(start == proof["test"]["reference"], key)
            # Exclure la seule présence du retour comme vue courante du geste suivant.
            hits = {}
            for j in range(i+1, len(effects)+1):
                op = ops[g, j]
                cited = set(op["locations"]["knownCitedEvidence"])
                if start in cited and end in cited:
                    hits.setdefault("paire", [j, op["criterion"]])
                if j > i + 1 and end in cited:
                    hits.setdefault("retour_differe", [j, op["criterion"]])
            result[key] = hits
            print("BCA", key, json.dumps(hits, ensure_ascii=False))
            if "citations" in proof:
                inv.require(hits == proof["citations"], key)
    for key in ("R17-D63", "R17-D78"):
        f = fiches[key]
        g = f["jeu"]
        data = (folder / "candidate-f-native-receipts" / (g + ".json")).read_bytes()
        first = inv.receipt(data, proofs[g], games[g], ops)[0]
        contrast = f["contraste_F"]
        inv.require(indices.command(first) == "ACTION6:" + ",".join(map(str, contrast["xy"]))
                    and first[7] == contrast["famille"] and ops[g, 1]["criterion"] == contrast["critere"]
                    and ops[g, 1]["locations"]["executed"]["sha256"] == contrast["sha256"], key)
    inv.require(len(result) == 19, "couverture F")
    return result


if __name__ == "__main__":
    control(Path(sys.argv[1]))
