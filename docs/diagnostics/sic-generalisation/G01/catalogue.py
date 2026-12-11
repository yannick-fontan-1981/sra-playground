"""Explorer les hypothèses G01 sans charger un jeu ni consulter le réseau."""
import argparse
import csv
import json
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent


def check(ok, message):
    if not ok:
        raise ValueError(message)


def read(file, column, prefix, count):
    with (HERE / file).open(encoding="utf8", newline="") as src:
        rows = list(csv.DictReader(src))
    ids = [prefix + f"{i:02}" for i in range(1, count + 1)]
    check([x[column] for x in rows] == ids, file + " · couverture ou ordre")
    return dict(zip(ids, rows))


def assemble(rules, trials, witnesses, comparisons):
    check({t["regle"] for t in trials.values()} == set(rules), "règle orpheline ou inconnue")
    check(set(witnesses) == set(comparisons) == set(trials), "témoins")
    check(len({t["variation_a_construire"] for t in trials.values()}) == len(trials),
          "variation dupliquée")
    for row in (*rules.values(), *trials.values()):
        check(None not in row and all(x and x.strip() for x in row.values()), "fiche incomplète")
    return [dict(regle=rules[t["regle"]], observation=witnesses[d], position_F=comparisons[d],
                 proposition=t) for d, t in trials.items()]


def entries():
    return assemble(read("regles.csv", "regle", "R", 20),
                    read("epreuves.csv", "demarche", "D", 98),
                    read("demarches.csv", "id", "D", 98),
                    read("comparaison.csv", "id", "D", 98))


def select(rows, key):
    key = key.upper()
    return [row for row in rows if key in (
        row["observation"]["id"], row["observation"]["jeu"], row["regle"]["regle"],
        *row["observation"]["composition_proposee"].split(" → "))]


def index(rows):
    groups = {x["regle"]["regle"]: x["regle"] for x in rows}
    text = [
        "# G01 · Répertoire des hypothèses",
        "",
        "Chaque ligne décrit une règle à éprouver. Les nombres portent sur la prédiction "
        "des **commandes historiques** rapprochées de la règle. Une commande peut servir "
        "plusieurs capacités. Chaque témoin a ici une seule entrée principale pour faciliter la recherche.",
        "",
        "[Bilan](README.md) · [Règles et conditions](regles.csv) · [Variations à construire](epreuves.csv)"
        " · [Démarches observées](demarches.csv) · [Comparaison avec F](comparaison.csv)",
        "",
        "| Code | Raisonnement proposé | Confirmée | Contredite | Non vérifiée | Témoins |",
        "| --- | --- | ---: | ---: | ---: | --- |",
    ]
    for name, row in sorted(groups.items()):
        members = [r["observation"] for r in select(rows, name)]
        counts = Counter(x["retour"].split(" · ")[0] for x in members)
        labels = " · ".join(x["id"] for x in members)
        text.append(f"| {name} | {row['raisonnement']} | {counts['Confirmée']} | "
                    f"{counts['Contredite']} | {counts['Sans prédiction vérifiée']} | {labels} |")
    text += ["", "## Lire une hypothèse avec ses témoins", "",
             "Depuis ce dossier, lancer " + chr(96) + "python3 catalogue.py R04" + chr(96) +
             " pour examiner les répétitions. D91 isole un témoin, LS19 un jeu, P04 les suites "
             "qui mentionnent explicitement la primitive. Les variantes sont des propositions.",
             "", "Page calculée par catalogue.py. La répartition est une décision d’analyse.", ""]
    return "\n".join(text)


def describe(row):
    r, d, f, t = (row[k] for k in ("regle", "observation", "position_F", "proposition"))
    print(f"\n{d['id']} · {d['demarche']}    /    {r['regle']} · {r['raisonnement']}")
    print(f"V8   {d['jeu']} N{d['niveau']} A{d['geste']} {d['commande']} · {d['retour']}")
    print(f"F    N{f['niveau_f']} · {f['constat']} · famille {f['famille_f'] or 'non rapprochée'}")
    print("Composition proposée    " + d["composition_proposee"])
    print("Condition    " + r["condition_proposee"])
    print("Décision     " + r["decision_attendue"])
    print("À construire    " + t["variation_a_construire"])
    print("À vérifier      " + t["reaction_attendue"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("code", nargs="?", help="D01–D98, R01–R20, P01–P15 ou code jeu")
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--write", action="store_true", help="régénérer INDEX.md")
    args = parser.parse_args()
    rows = entries()
    page = index(rows)
    target = HERE / "INDEX.md"
    if args.write:
        target.write_bytes(page.encode())
    check(target.read_bytes() == page.encode(), "INDEX.md à régénérer")
    if args.code:
        rows = select(rows, args.code)
        if not rows:
            parser.error("aucune correspondance")
    if args.json:
        print(json.dumps(rows, ensure_ascii=False, indent=2))
    elif args.code:
        for row in rows:
            describe(row)
    else:
        print(page)
