"""Reconstruire les index BCA depuis les sept tables figées de G01, sans lancer SIC."""

import argparse
import csv
import hashlib
import io
import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent
G01 = ROOT.parent / "sic-generalisation" / "G01"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def rows(data):
    return list(csv.DictReader(io.StringIO(data.decode("utf-8"), newline="")))


def read_source(file, expected):
    # Identifiant Git du blob. Accepter un checkout CRLF d'un fichier LF.
    raw = file.read_bytes()
    for data in (raw, raw.replace(b"\r\n", b"\n")):
        if hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest() == expected:
            return rows(data)
    raise ValueError(f"Source G01 modifiée ou mauvaise version : {file.name}")


def totals(table):
    counts = Counter()
    for line in table:
        detail = dict(item.split("=") for item in line["detail"].split())
        per_game = {game: int(n) for game, n in detail.items()}
        require(len(detail) == int(line["jeux"]) and sum(per_game.values()) == int(line["gestes"]),
                f"Décompte incohérent : {line}")
        counts.update(per_game)
    return counts


def check_families(families, rules):
    ids = {row["id"] for row in families}
    require(len(ids) == len(families) and {f"C{i:02}" for i in range(1, 15)} <= ids,
            "Identifiant de famille manquant ou dupliqué")
    for row in families:
        require(all(row.get(k, "").strip() for k in
                    ("famille", "indice_possible", "attente_conditionnelle", "rivale", "epreuve_proposee")),
                f"Famille incomplète : {row['id']}")
        require(set(row["pistes_g01"].split()) <= rules, f"Règle inconnue : {row['id']}")


def build(root=ROOT, g01=G01):
    manifest = json.loads((root / "sources.json").read_text(encoding="utf-8"))
    data = {Path(name).stem: read_source(g01 / name, sha)
            for name, sha in manifest["g01_blobs_git"].items()}
    check_families(rows((root / "familles.csv").read_bytes()),
                   {row["regle"] for row in data["regles"]})
    games = totals(data["familles"])
    criteria = totals(data["criteres"])
    require(len(games) == 109 and sum(games.values()) == 19768 and "PRSM" not in games,
            "Périmètre F incorrect")
    require(criteria <= games and sum(criteria.values()) == 19132, "Critères F incohérents")

    rules = {r["demarche"]: r["regle"] for r in data["epreuves"]}
    comparisons = {r["id"]: r for r in data["comparaison"]}
    decisions = {r["id"]: r for r in data["demarches"]}
    require(rules.keys() == decisions.keys() == comparisons.keys() and len(rules) == 98,
            "Croisement des témoins G01 incomplet")
    by_game = defaultdict(list)
    for key, decision in decisions.items():
        game = decision["jeu"]
        require(game in games and comparisons[key]["jeu"] == game, f"Jeu du témoin {key}")
        by_game[game].append(f"{key}/{rules[key]}")

    pilot = []
    def add(key, game, level, action, source, reference):
        pilot.append(dict(id=key, jeu=game, niveau=level, avant_action=action,
                          session=source, repere=reference))

    add("PRSM-A059", "PRSM", 2, 59, "Solve All site 385", "A56–58 / lecture")
    add("PRSM-A124", "PRSM", 2, 124, "Solve All site 385", "A123 / réponse")
    tests = defaultdict(list)
    for n, row in enumerate(data["indices"], 2):
        g, lv, a = row["jeu"], int(row["niveau_test"]), int(row["geste_test"])
        require(g in games and int(row["geste_temoin"]) < a and int(row["niveau_temoin"]) < lv,
                f"Témoin non antérieur : ligne {n}")
        key = f"R11-{g}-A{a:03}"
        tests[g].append(f"L{lv}/A{a}")
        add(key, g, lv, a, "F", f"indices.csv L{n} / témoin L{row['niveau_temoin']} A{row['geste_temoin']}")
    for key in ("D63", "D78"):
        d = decisions[key]
        require(comparisons[key]["constat"] == "clic_cible_v8_inconnue", "Réexaminer le clic V8")
        add(f"R17-{key}", d["jeu"], int(d["niveau"]), int(d["geste"]), "V8",
            f"demarches.csv {key} / ne pas assimiler au clic F")

    require((len(by_game), len(tests), len(by_game.keys() | tests.keys())) == (70, 16, 74),
            "Recoupement G01 inattendu")
    require(len(pilot) == len({p["id"] for p in pilot}) == 23, "Pilote incomplet ou doublon")
    corpus = []
    for g in sorted(games):
        corpus.append(dict(jeu=g, gestes_F=games[g], sans_critere_F=games[g] - criteria[g],
                           demarches_G01=" ".join(by_game.get(g, [])),
                           tests_R11=" ".join(tests.get(g, [])),
                           situations_pilote=" ".join(p["id"] for p in pilot if p["jeu"] == g)))
    return {"corpus-109.csv": corpus, "pilote.csv": pilot}


def render(table):
    target = io.StringIO()
    writer = csv.DictWriter(target, fieldnames=list(table[0]), lineterminator="\n")
    writer.writeheader()
    writer.writerows(table)
    return target.getvalue()


def check_or_write(tables, write=False, root=ROOT):
    for name, table in tables.items():
        file = root / name
        expected = render(table)
        if write:
            file.write_text(expected, encoding="utf-8", newline="")
        else:
            require(file.read_text(encoding="utf-8") == expected, f"Index divergent : {name}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ecrire", action="store_true", help="reconstruire uniquement les index CSV")
    parser.add_argument("--jeu", type=str.upper, help="identifiant d’un jeu F ou PRSM")
    parser.add_argument("--pilote", action="store_true", help="afficher les situations du lot 01")
    args = parser.parse_args()
    tables = build()
    check_or_write(tables, args.ecrire)
    if args.jeu:
        selected = [r for table in tables.values() for r in table if r["jeu"] == args.jeu]
        if not selected:
            parser.error("jeu absent du périmètre")
        print(json.dumps(selected, ensure_ascii=False, indent=2))
    elif args.pilote:
        print(render(tables["pilote.csv"]), end="")
    else:
        print("Index conformes · 109 jeux F · 19 768 gestes · 74 jeux avec piste G01 ou R11")
        print("Pilote rétrospectif · 19 tests R11 + 2 motifs V8 + 2 décisions PRSM hors F")
        print("Aucun rejeu et aucune qualification de compétence.")


if __name__ == "__main__":
    main()
