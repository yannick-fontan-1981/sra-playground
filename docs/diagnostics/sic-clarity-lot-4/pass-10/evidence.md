# Preuves et reproduction de P10

Le [gel](source.json) identifie le seul code de production mesuré. Les deux fichiers de demandes déclenchent le rejeu et la continuité. Les changements suivants concernent les diagnostics et leurs deux workflows de contrôle.

## Deux cohortes distinctes

| Première perte de blanc | Why | Check | Observed | P9 → P10, même texte | P9 → P10, texte modifié |
|---|---:|---:|---:|---:|---:|
| Jusqu’à P7 | 847 | 958 | 12 | 1 811 | 6 |
| P8 | 59 | 59 | 0 | 118 | 0 |

[Contrôle initial](preflight.json) · [Positions et raisons des différences](orange-audit.json) · [Renouvellements par jeu](preservation.json) · [État du registre](registry-status.json)

Les six changements des cohortes concernent le Why de PIPE A1, A5, A14, A28, A42 et A61. Les autres textes de ces cohortes n’ont pas changé depuis P9. Les 1 935 positions restent orange et conservent toutes un certificat. La signature couvre aussi le contexte du choix. Sa modification peut imposer le renouvellement de plusieurs certificats pour le même geste. Les 228 renouvellements de l’ensemble du lot dépassent ainsi le nombre de champs reformulés.

## Parcours, preuves et contrôles ciblés

- [Dix groupes](request.json), [plafonds](limits.json), [référence](budgets.json), [archives et empreintes](artifacts.json), [reçus](receipts.json), [horaires](windows.json). La qualification lit uniquement les ZIP retenus par nom et SHA. Le [préfixe](attempts.json) exclu ne fournit aucun certificat.
- [WA30 et LS20](witness.json). La trace de L6 est donnée en colonne, ligne, puis présence de l’encoche. La position de départ est l’image après A327. Les retours de A328 à A337 relient la pièce visible à celle du contact, puis A338 la fait disparaître. Le témoin compare les deux formulations de chaque champ sur LS20.
- [AS66, SS02, GARE, LS19 et FOGW](priority.json). Les colonnes et lignes des carrés d’AS66 désignent le premier pixel. A19 utilise le centre dans le compte rendu. Pour les autres mesures, se reporter aux repères du texte.
- [MIND, PIPE, TICT, S5I5, HANO et PORT](comparisons.json). [GABA, GRIL, SERI, ZIPP et CN04](visual.json). [SC25, SKBN, HPDL et CRAF](transitions.json).
- [Détail des décisions](decisions.json), [indicateurs par jeu](summary.json), [totaux](totals.json), [certificats](certificates/). La liste des propositions est celle de P9 augmentée des positions explicites des trois colonnes. Aucune signature n’est installée.
- [Continuité](continuity.json), [28 archives](continuity-artifacts.json), [durées](timings.json), [synchronisation](sync.json). Un ticket qui porte un indice de commande strictement positif compte comme poursuite. Les deux parcours d’acteurs sont contrôlés à part.

## Vérification locale sans rejeu

Depuis ce dossier, avec les fichiers du dépôt disponibles, les commandes suivantes reconstruisent les matrices, les compteurs, les notes et les listes de preuves. Les deux sorties de qualification historique et complète représentent respectivement 1 935 et 10 065 enregistrements.

```sh
python3 preflight.py | diff preflight.json -
python3 verify.py
python3 qualification.py --historical --certificates | wc -l
python3 qualification.py --certificates | wc -l
python3 signatures.py
python3 aggregate.py
git diff --exit-code --stat -- .
```

Pour contrôler les archives, placer les ZIP sous leur nom GitHub suivi de `.zip`. Extraire de chaque groupe retenu les fichiers `*-review.json.gz` dans un répertoire par source. Les variables ci-dessous désignent ces chemins locaux. Les comparaisons exigent Python 3 et Node 24.

```sh
python3 preflight.py "$CANDIDATS_P9_JSON" "$ZIP_P9"
python3 collect.py "$ZIP_P10"
node witness.mjs "$P9" "$P10" | diff witness.json -
node audit-orange.mjs "$P9" "$P10" | diff orange-audit.json -
for audit in priority comparisons visual transitions
do
  python3 "$audit.py" "$P10" | diff "$audit.json" -
done
python3 prefix.py "$WA30_P9" "$WA30_P10_INTERROMPU"
```

La qualification distante vérifie les lignes natives, leurs empreintes, la preuve antérieure, la clause rendue et les références du retour. [unpack.py](unpack.py) contrôle le ZIP, les 21 empreintes du journal et l’égalité de chaque paquet avec les positions du fichier complet. La section `qualification` du manifeste fournit son second argument. Pour [continuity.py](continuity.py), le second argument est un fichier JSON contenant les clés `contracts` et `timings` du reçu de continuité.
