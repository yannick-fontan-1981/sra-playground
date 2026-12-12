# Remise commune du lot 4 · campagne 6

Les [résultats](pass-6/README.md), les [décisions](pass-6/decisions.json), les [comparaisons](pass-6/examples.md) et les [identifiants des exécutions](pass-6/source.json) décrivent le gel [863b86ea5edc8457321c5f7cee76033479e14b86](https://github.com/yannick-fontan-1981/sra-playground/commit/863b86ea5edc8457321c5f7cee76033479e14b86). La [remise précédente](pass-6/common-pass5.md) reste consultable.

La branche de travail est `codex/sic-clarity-lot-4`. La synchronisation est vérifiée dans le [suivi](progress.md). Aucun changement de registre, aucune fusion vers main et aucune publication. Seule une qualification sur le code commun peut décider des admissions.

## Dossier à rapprocher du registre

- Le [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926) et le [contrôle de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148503) ont le même SHA de production. LS20 sert de témoin du producteur partagé avec le lot 5, hors statistiques éditoriales.
- La [qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48693549944) rattache 9 634 phrases aux journaux natifs. L’[artefact 16477383170](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48693549944/artifacts/16477383170) complète les [certificats versionnés](pass-6/certificates/) et leurs [empreintes](pass-6/artifacts.json).
- Le [rapprochement](pass-6/admissions.md) retrouve 2 327 blancs effectifs et 9 319 orange. Parmi les propositions, 2 393 ont une signature différente et 4 914 n’en ont aucune à cette position. Sept signatures sont hors sélection. Les 1 169 pertes antérieures restent orange et s’ajoutent aux 178 nouvelles pertes.
- Traiter en priorité les 94 Check dont le texte est intact. Le Why du même choix a été réécrit. Vérifier ensuite les 84 Why modifiés, puis les autres écarts. Sur la source combinée, ne pas utiliser le seul numéro d’action ni la seule égalité de texte pour rétablir une signature. Garder les admissions des autres lots.

## Points de contrôle partagés

Les changements concernent la composition anglaise, les preuves de retour et le rattachement aux observations. La branche ne modifie aucun plafond. Contrôler en particulier les essais d’entrée génériques, les constats de déplacement, les motifs des stations, le transport, les appuis, le stockage et la grammaire des directions. Le registre et le calcul des empreintes exactes sont inchangés.

Depuis la racine du dépôt, exporter localement les rapprochements sans modifier le registre.

```sh
D=docs/diagnostics/sic-clarity-lot-4/pass-6
python3 "$D/verify.py"
python3 "$D/signatures.py"
python3 "$D/qualification.py" --certificates > /tmp/lot4-candidats.jsonl
python3 "$D/qualification.py" --historical --certificates > /tmp/lot4-historique.jsonl
```

L’option historique porte sur les 1 169 pertes antérieures à la sixième campagne. La ventilation exacte des nouvelles pertes se trouve dans les tableaux `lostSame` et `lostEdited` du [résumé](pass-6/summary.json). Une vérification de l’interface reste nécessaire après les décisions communes.
