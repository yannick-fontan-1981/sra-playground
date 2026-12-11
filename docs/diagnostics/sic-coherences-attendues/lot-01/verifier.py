"""Contrôle documentaire hors ligne de BCA-01. Aucune importation de SIC."""
from collections import Counter
from pathlib import Path
import json
import re
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import catalogue as cat

ROOT, G01 = HERE.parent, cat.G01
V8 = "8ce7ee3563fa1d5eca1639c6ad03975cfc962460"
NATIVE = "e482ed32cf2f697ee77f3921f04724985174ec9b"
SITE = "Solve All site 385"
VERDICTS = {"marque_couverte": "compatible", "immobile": "contredite",
            "deplacement_hors_marque": "contredite", "non_identifie": "indeterminee"}
CITATIONS = {
    "R11-CAVA-A008": {"paire": [9, "highlighted-route.jump-coverage-and-stateful-landings.v1"]},
    "R11-LKEY-A017": {"paire": [18, "profile-transfer.ordered-heights-and-preparation.v1"]},
    "R11-DC22-A373": {"retour_differe": [391, "composition.retained_input_order"]},
    "R11-PRTL-A007": {"retour_differe": [26, "prepared.recheck_witnessed_preview"]},
    "R11-WA30-A548": {"retour_differe": [550, "delivery.prepare_shared_handoff"]},
}
FIELDS = {"avant": "observation historique faits_traces_par_sic",
          "apres": "geste_execute retour usage_suivant credit",
          "preuves_sic": "lecture memoire formulation choix exploitation"}
RELATION = "condition relation rivale essai retours_opposes refutation cas_illisible"
PRIOR = {59: [22, 24, 25, 31, 34, 56, 58], 124: [25, 31, 34, 56, 112, 123]}


def nonempty(v):
    return isinstance(v, str) and bool(v.strip())


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def unique(items):
    check(len(dict(items)) == len(items), "Champ JSON dupliqué")
    return dict(items)


def read():
    return [json.loads(line, object_pairs_hook=unique) for line in
            (HERE / "fiches.jsonl").read_text(encoding="utf-8").splitlines()]


def fields(f, families):
    limits = f["limites"]
    check(isinstance(limits, list) and limits and all(map(nonempty, limits)), "limites")
    reasons = " ".join(limits)
    for section, keys in FIELDS.items():
        check(set(f[section]) == set(keys.split()), section)
        for k, value in f[section].items():
            if value is None:
                check(k in reasons, "inconnue sans explication " + k)
            else:
                check(nonempty(value), k)
    check(len(f["hypotheses"]) == 1, "une relation principale par fiche du pilote")
    h = f["hypotheses"][0]
    for k in ("roles", "familles"):
        check(isinstance(h[k], list) and h[k] and all(map(nonempty, h[k])), k)
    check(set(h["familles"]) <= families, "famille inconnue")
    check(all(nonempty(h[k]) for k in RELATION.split()) and h["rivale"] != h["relation"],
          "hypothèse ou épreuve")
    witnesses = f["temoins"]
    check(isinstance(witnesses, list) and all(type(t) is int and 0 < t < f["avant_action"]
          for t in witnesses) and sorted(set(witnesses)) == witnesses, "témoins non antérieurs")


def sources(f, manifest, approved):
    # Le registre contrôle l'objet lu et sa portée. Les repères variables sont recoupés ci-dessous.
    refs = f["sources"]
    check(isinstance(refs, list) and refs, "sources absentes")
    seen = set()
    for r in refs:
        check(set(r) == {"sha", "fichier", "repere", "type", "session"}
              and all(map(nonempty, r.values())), "référence incomplète")
        check(re.fullmatch("[0-9a-f]{40}", r["sha"]), "SHA")
        k = (r["sha"], r["fichier"], r["type"], r["session"])
        check(k in approved and f["id"] in approved[k], "source étrangère ou session confondue")
        check((*k, r["repere"]) not in seen, "référence dupliquée")
        seen.add((*k, r["repere"]))
    check({v[:4] for v in seen} == {k for k, ids in approved.items() if f["id"] in ids},
          "pièce manquante")
    if f["session"] == "F":
        check(all(r["session"] == "F" for r in refs), "session F")
    elif f["session"] == SITE:
        check(any(r["sha"] == manifest["prismes"]["preuves"] and
                  r["session"] == SITE and f'A{f["avant_action"]}' in r["repere"]
                  for r in refs), "résumé site")
    else:
        check(any(r["sha"] == V8 and r["type"] == "code" for r in refs), "code V8")


def verify_prsm(f, manifest):
    i = f["avant_action"]
    xy, pixels, family = {59: ([47, 36], 35, "sic_public_input_exploration"),
                          124: ([58, 3], 18, "sic_test_observed_compositions")}[i]
    check(f["version"] == manifest["prismes"]["site_385"] and f["temoins"] == PRIOR[i],
          "préfixe du site 385")
    check(f["natif"] == dict(action=i, xy=xy, pixels=pixels, famille=family),
          "raccord natif")
    archive = json.loads((G01.parent / "G03/PRSM-clics.json").read_text(encoding="utf-8"))
    check(archive["secondRun"]["source"] == NATIVE and archive["secondRun"]["paidPrefix"] == 555
          and archive["rows"][i-1] == [2, xy, 27 if i == 59 else 1, pixels, 1], "préfixe G03")
    check((f["portee"], f["relation_observee"], f["formalisation"]) ==
          ("contre-epreuve", "compatible", "proposee_par_analyste"), "portée PRSM")
    check((f["preuves_sic"]["exploitation"] is None) == (i == 59), "emploi PRSM")


def verify_r11(f, manifest, entry):
    line, row = entry
    p = f["preuve_F"]
    w, now, nxt = p["temoin"], p["test"], p["suite"]
    t, i = int(row["geste_temoin"]), f["avant_action"]
    check(f["version"] == manifest["campagne_F"]["moteur"], "moteur F")
    check(f["temoins"] == [t, t+1] and t+1 == int(row["retour_reference_avant_geste"])
          and w["action"] == t and w["niveau"] == int(row["niveau_temoin"]) < f["niveau"],
          "témoin ou niveau")
    check(any(r["fichier"].endswith("/indices.csv") and r["repere"] == f"L{line}"
              for r in f["sources"]), "ligne du témoin")
    check(any(r["fichier"].endswith("/" + row["jeu"] + ".json") and
              f"A{t}, A{i}–{i+1}" in r["repere"] for r in f["sources"]), "reçu")
    check(re.fullmatch("[a-f0-9]{64}", p["sha256_recu"]), "empreinte reçu")
    for field, part in [(w, "temoin"), (now, "test")]:
        check(field["sha256"] == row["sha256_" + part], "empreinte exécution")
        check(field["commande"].split(":")[0] == "ACTION" + row["commande_" + part], "commande")
        for k in ("depart", "marque"):
            check(len(field[k]) == 2 and all(type(n) is int and 0 <= n <= 126
                  for n in field[k]), "coordonnées doublées")
    if row["commande_test"] == "6":
        check(str(w["commande"] != now["commande"]) == row["clic_deplace"], "point du clic")
    session = now["reference"].split(":epoch:")[0]
    for ref, rev in [(w["avant"], t), (w["apres"], t+1), (now["reference"], i)]:
        check(ref.startswith(session + ":epoch:") and f":revision:{rev}:frame:" in ref,
              "références de décision")
    l, top, right, b = w["boite"]
    x, y = w["marque"]
    check([l+right, top+b] == w["arrivee"] and 2*l <= x <= 2*right and 2*top <= y <= 2*b
          and w["depart"] != w["arrivee"], "couverture du témoin")
    check(now["classe"] == row["retour_rapporte"] and f["apres"]["retour"] == row["observation"],
          "retour F")
    check((f["relation_observee"], f["formalisation"], f["portee"]) ==
          (VERDICTS[now["classe"]], "commune", "retour_rapporte"), "verdict R11")
    check(now["credit"] == f["niveau"]-1 and nxt["action"] == i+1
          and f["apres"]["geste_execute"].startswith(now["commande"]+" · ")
          and f["apres"]["usage_suivant"].startswith(f'A{i+1} · {nxt["commande"]} · {nxt["famille"]}.'),
          "suite ou crédit")
    check(p["citations"] == CITATIONS.get(f["id"], {}), "citations aval")


def verify_v8(f, manifest, tables):
    d = f["id"].split("-")[-1]
    old, comp, variation = [table[d] for table in tables]
    check(old["identifiants"] in f["avant"]["faits_traces_par_sic"]
          and variation["regle"] == "R17" and comp["constat"] == "clic_cible_v8_inconnue",
          "ancrage V8")
    check(f["version"] == V8 and f["temoins"] == [] and f["cible_v8"] is None
          and f["apres"]["geste_execute"] == "ACTION6, cible V8 inconnue."
          and f["apres"]["credit"] is None and f["apres"]["usage_suivant"] is None,
          "clic, usage ou crédit substitué à V8")
    check(old["retour"] in f["apres"]["retour"], "qualification historique")
    check((f["relation_observee"], f["formalisation"], f["portee"]) ==
          ("compatible" if d == "D63" else "indeterminee", "locale", "inventaire_V8"),
          "portée du motif")
    check(f["contraste_F"] == dict(session="F", version=manifest["campagne_F"]["moteur"],
          commande=comp["commande_f"], xy={"D63": [31, 61], "D78": [7, 35]}[d],
          famille=comp["famille_f"], critere=comp["critere_f"], sha256=comp["sha256_execution_f"]),
          "contraste F")


def verify(items):
    tables = cat.build()
    cat.check_or_write(tables)
    manifest = json.loads((ROOT / "sources.json").read_text(encoding="utf-8"))
    pilot = {p["id"]: p for p in tables["pilote.csv"]}
    ids = [f["id"] for f in items]
    check(len(ids) == len(set(ids)) and set(ids) == set(pilot), "couverture ou doublon")
    families = {r["id"] for r in cat.rows((ROOT / "familles.csv").read_bytes())}
    approved = {(r["sha"], r["fichier"], r["type"], r["session"]): r["ids"].split()
                for r in cat.rows((HERE / "sources.csv").read_bytes())}
    tests = {(r["jeu"], int(r["geste_test"])): (i, r)
             for i, r in enumerate(cat.rows((G01 / "indices.csv").read_bytes()), 2)}
    motifs = [{r[key]: r for r in cat.rows((G01 / name).read_bytes())}
              for name, key in [("demarches.csv", "id"), ("comparaison.csv", "id"),
                                ("epreuves.csv", "demarche")]]
    last = {}
    for f in items:
        p = pilot[f["id"]]
        try:
            check(f["nature"] == "retrospective" and all(f[k] == p[k] for k in
                  ("session", "jeu", "niveau", "avant_action")), "identité ou session")
            k = f["session"], f["jeu"]
            check(last.get(k, 0) < f["avant_action"], "ordre des gestes")
            last[k] = f["avant_action"]
            fields(f, families)
            sources(f, manifest, approved)
            if f["session"] == SITE:
                verify_prsm(f, manifest)
            elif f["session"] == "F":
                verify_r11(f, manifest, tests[f["jeu"], f["avant_action"]])
            else:
                verify_v8(f, manifest, motifs)
        except (KeyError, ValueError, TypeError, IndexError, AttributeError) as e:
            raise ValueError(f'{f["id"]} · {e}') from e
    return Counter((f["portee"], f["relation_observee"]) for f in items)


def contrasts(cards):
    """Recalculer les partitions descriptives du bilan à partir des seuls relevés F."""
    records = [f for f in cards if f["session"] == "F"]
    groups = Counter()
    for f in records:
        p = f["preuve_F"]
        w, t = p["temoin"], p["test"]
        old, new = [tuple(a-b for a, b in zip(v["marque"], v["depart"])) for v in (w, t)]
        congruent = sorted(map(abs, old)) == sorted(map(abs, new))
        if congruent:
            groups["distance", f["relation_observee"]] += 1
        if congruent and old != new and t["commande"] in {"ACTION1", "ACTION2", "ACTION3", "ACTION4"}:
            check(w["commande"] == t["commande"], "changement de touche")
            groups["orientation", f["relation_observee"]] += 1
        if w["arrivee"] != w["marque"]:
            groups["boîte sans centrage", "témoin"] += 1
    check(groups == {("distance", "compatible"): 8, ("distance", "contredite"): 9,
                     ("orientation", "contredite"): 5, ("boîte sans centrage", "témoin"): 3},
          "réexaminer les contrastes")
    return groups


if __name__ == "__main__":
    cards = read()
    for (scope, outcome), n in sorted(verify(cards).items()):
        print(scope, outcome, n)
    print(contrasts(cards))
    print(len(cards), "fiches · contrôle documentaire réussi")
