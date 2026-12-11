"""R11. Relier un test de marque à son témoin antérieur dans le même jeu de F."""
import argparse
from collections import Counter
import gzip
import json
from inventaire import F, RECEIPTS, RUN, ENGINE, HERE, blob, require, receipt, games, operations, table

KEY = "prepared.recheck_witnessed_preview"


def label(text):
    # Classer le compte rendu, sans reconstituer une position à partir de la phrase.
    positive = "It covered the indicated position at pixel"
    if "remains unconfirmed" in text:
        return "non_identifie"
    if "stayed in place" in text and "did not predict a new arrival" in text:
        return "immobile"
    if "It did not cover the indicated position" in text:
        return "deplacement_hors_marque"
    if positive in text:
        return "marque_couverte"
    raise ValueError("retour à examiner")


def command(effect):
    a, data = effect[:2]
    return f"ACTION6:{data['x']},{data['y']}" if a == 6 else f"ACTION{a}"


def link(sample, by_ref, effects):
    game = sample["game"]
    facts = sample["facts"]
    preview = facts["preview"]
    w = preview["witness"]
    require(facts["rule"] == "subject_reaches_visible_indicator" and
            preview["basis"] == "observed_in_previous_level", "portée")
    before, after, now = (by_ref[game, k] for k in (w["before"], w["after"], sample["decisionRef"]))
    require(before["sequence"] + 1 == after["sequence"] < now["sequence"] and
            before["level"] < now["level"], "ordre")
    require([sample[k] for k in ("level", "sequence", "kind", "criterion")] ==
            [now["level"], now["sequence"], "action", KEY], "position")
    for origin in (sample, now):
        loc = origin["locations"]
        for part in ("executed", "detail"):
            require(loc[part]["sha256"] == now["locations"][part]["sha256"], part)
    refs = {w["before"], w["after"]}
    require(refs <= set(sample["knownCitedEvidence"]) and
            refs <= set(now["locations"]["knownCitedEvidence"]), "références citées")
    old, current = (effects[x["sequence"] - 1] for x in (before, now))
    c = sample["command"]
    require(command(old) == w["command"] and command(current) == preview["command"] ==
            command([c["id"], c.get("data")]), "commande")
    require(sample["audit"]["reasons"] == ["criterion_semantics_not_reviewed"], "audit")
    return dict(jeu=game, niveau_temoin=before["level"], geste_temoin=before["sequence"],
                retour_reference_avant_geste=after["sequence"], critere_temoin=before["criterion"],
                commande_temoin=old[0], niveau_test=now["level"], geste_test=now["sequence"],
                commande_test=current[0], clic_deplace=(old[1] != current[1]) if current[0] == 6 else None,
                retour_rapporte=label(sample["texts"]["result"]), observation=sample["texts"]["result"],
                sha256_temoin=before["locations"]["executed"]["sha256"],
                sha256_test=now["locations"]["executed"]["sha256"])


def build():
    report, projection, corpus = [json.loads(gzip.decompress(blob(F + name + ".json.gz")))
                                  for name in ("official-report", "projection-exact-proof",
                                               "explainability-corpus")]
    index = games(report)
    ops, criteria, _ = operations(index, projection)
    require(len(criteria[KEY]) == 27 and sum(criteria[KEY].values()) == 122, "critère")
    by_ref = {(op["game"], op["decisionRef"]): op for op in ops.values()}
    require(len(by_ref) == len(ops), "référence ambiguë")
    require(corpus["sourceSha"] == ENGINE and corpus["associatedCampaignRunId"] == RUN, "origine")
    proofs = {p["game"]: p for p in corpus["nativeProofs"]}
    samples = [s for g in corpus["games"] for s in g["samples"] if s["criterion"] == KEY]
    require(len(samples) == len({s["id"] for s in samples}) == 23, "échantillon")
    selected, rows, excluded = {}, [], []
    for sample in samples:
        game = sample["game"]
        proof = proofs[game]
        if proof["kind"] == "clean_local_native_replay":
            excluded.append(game)
            continue
        if game not in selected:
            path = f"{RECEIPTS}/{game}.json"
            require(proof["receiptPath"] == path, "reçu")
            selected[game] = receipt(blob(path), proof, index[game], ops)
        rows.append(link(sample, by_ref, selected[game]))
    require(excluded == ["SPOR"] * 4 and len(selected) == 16 and len(rows) == 19, "origines")
    return sorted(rows, key=lambda x: (x["jeu"], x["geste_test"]))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    rows = build()
    target = HERE / "indices.csv"
    body = table(rows).encode()
    if args.write:
        target.write_bytes(body)
    require(target.read_bytes() == body, "indices.csv")
    print(Counter((x["commande_test"] == 6, x["retour_rapporte"]) for x in rows))
