"""Indexe les lectures de code et les fréquences historiques sans les confondre."""
import argparse
import csv
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BASE = "https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/"
LABELS = dict(zip([f"C{i:02}" for i in range(1,15)], [
    "Correspondance", "Complétude", "Symétrie", "Conservation", "Continuité",
    "Exclusivité", "Complémentarité", "Dépendance", "Utilité fonctionnelle",
    "Progression", "Cohérence causale", "Cohérence temporelle",
    "Cohérence informationnelle", "Cohérence du but"]))


def read(name):
    with (HERE / (name + ".csv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def require(test, where):
    if not test:
        raise ValueError(where)


def load():
    auto, families = read("automatismes"), read("familles")
    require(len(auto) == len(families) == 119, "couverture")
    require(len(set(r["famille"] for r in auto)) == 119, "doublon")
    for a, f in zip(auto, families):
        family = a["famille"]
        require(family == f["famille"] and all(a.values()), family)
        tags = a["pistes"].split()
        require(tags and len(set(tags)) == len(tags) and set(tags) <= LABELS.keys(), family)
        anchor = re.fullmatch(r"(src/[\w/-]+\.ts)#L(\d+)-L(\d+)", a["source"])
        require(anchor, a["source"])
        path, first, last = anchor.groups()
        code = (ROOT/path).read_text(encoding="utf-8")
        require(family in code and 1 <= int(first) < int(last) <= len(code.splitlines()), family)
        a["codes"] = dict(v.split("=") for v in f["detail"].split())
        require(len(a["codes"]) == int(f["jeux"]), family)
        a["nombre"] = int(f["gestes"])
        require(sum(map(int, a["codes"].values())) == a["nombre"], family)
    require(sum(len(a["codes"]) for a in auto) == 211, "couples")
    require(set().union(*(a["codes"].keys() for a in auto)) == {j["jeu"] for j in read("jeux")}, "jeux")
    return auto


def render(rows):
    yield "# Les 119 automatismes de décision observés dans F"
    yield ""
    yield ("Pour chaque famille appelée pendant la campagne, une lecture du code de référence "
           "relie un indice à une hypothèse, un essai et un retour. Le premier code C sert au rangement. "
           "Une même famille peut en mobiliser plusieurs. Dans la liste des jeux, le nombre entre parenthèses "
           "compte les gestes attribués à la famille dans F. Il ne mesure ni le nombre d’hypothèses vérifiées "
           "ni la fréquence du chemin de code cité.")
    yield ""
    yield ("[Données](automatismes.csv) · [Détail des 109 jeux](jeux.csv) · [Critères de choix](criteres.csv) · "
           "[Extraits et statut des lectures](preuves.csv) · [Nouveau mécanisme PRSM, hors F](../BILAN.md)")
    yield ""
    yield ("Les liens renvoient aux ancrages de la base de travail `e11361ea`. La campagne historique a employé "
           "`4f9d2632`. Une décision décrite dans le code peut ne pas avoir été prise dans tous les parcours. "
           "Les limites sont des questions de généralisation de l’analyste. La couverture porte sur les familles "
           "actives de F. Les mécanismes jamais sélectionnés, les autres solveurs et les ajouts postérieurs à F "
           "restent en dehors de cette liste.")
    yield ""
    yield "| Piste | Familles associées | Dont piste principale |"
    yield "| --- | ---: | ---: |"
    for key, label in LABELS.items():
        total = sum(key in a["pistes"].split() for a in rows)
        main = sum(a["pistes"].startswith(key) for a in rows)
        yield f"| {key} {label} | {total} | {main} |"
    yield ""
    for key, label in LABELS.items():
        matches = [a for a in rows if a["pistes"].startswith(key)]
        if not matches:
            continue
        yield f"## {key} · {label}"
        yield ""
        for a in matches:
            codes = ", ".join(f"{c} ({n})" for c,n in a["codes"].items())
            yield f"### {a['famille']}"
            yield ""
            yield f"[Code]({BASE}{a['source']}) · {a['pistes']} · {codes}"
            yield ""
            yield f"**Indice** · {a['indice']} **Attente** · {a['attente']}"
            yield ""
            yield f"**Test** · {a['test']} **Retour** · {a['retour']}"
            yield ""
            yield f"**Limite** · {a['limite']}"
            yield ""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ecrire", action="store_true")
    parser.add_argument("--jeu", type=str.upper)
    parser.add_argument("--piste", choices=LABELS)
    args = parser.parse_args()
    rows = load()
    doc = HERE / "AUTOMATISMES.md"
    text = "\n".join(render(rows))
    if args.ecrire:
        doc.write_text(text, encoding="utf-8")
    require(doc.read_text(encoding="utf-8") == text, doc)
    print("119 familles et ancrages, 211 couples jeu–famille")
    if args.jeu or args.piste:
        selected = [a for a in rows if (not args.jeu or args.jeu in a["codes"])
                    and (not args.piste or args.piste in a["pistes"].split())]
        for a in selected:
            print(a["famille"], a["pistes"], a["source"])
            for k in ["indice","attente","test","retour","limite"]:
                print(" ", k, "·", a[k])
        print(len(selected), "famille(s)")


if __name__ == "__main__":
    main()
