# U820b · Le deuxième geste après un silence

[Protocole](U820-protocole.md) · [Code de collecte](https://github.com/yannick-fontan-1981/sra-playground/tree/60c27b6c234cb8c56acb46858c696acc4a3523c0) · [Preuves](evidence/U820b-response.json.gz) · [Contrôle](../../scripts/unified/response-revisit.mjs)

Sur les structures **déjà exposées** d'U819, le modèle récupère les sept pertes de la fenêtre locale et conserve deux réussites supplémentaires par rapport au réessai systématique. Le changement décisif est de traiter séparément la première réponse et celle qui suit un silence. Une règle sans partition des contextes (`pooled`) reproduit cependant toutes les décisions. Ces essais ne démontrent donc aucune nécessité de la partition pour réussir.

## Périmètre et résultats

32 mondes de base × cinq lois solubles, plus 32 configurations inertes et quatre ambiguës. Deux présentations corrélées. Il faut gagner les deux pour créditer un couple. Il faut les cinq lois pour créditer une base robuste. Aucune divergence de crédit entre les vues. Chaque politique retrouve sa première commande sur les mêmes ouvertures indépendamment de la prochaine réponse. Aucun crédit sur les configurations inertes et aucun geste sur les ambiguës.

| Politique | Bases robustes | Couples | Gestes | Silences | Enquêtes | Sondes | Tests | CPU s | p95 ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Réessai borné | 20 | 138 | 3 240 | 908 | 996 | 1 888 | 8 228 | 17,32 | 9,92 |
| Délai local | 19 | 133 | 3 448 | 924 | 1 014 | 1 894 | 8 650 | 18,91 | 9,92 |
| Deux instants et contextes | 20 | 140 | 3 296 | 886 | 1 004 | 1 882 | 19 206 | 18,48 | 9,92 |
| Deux instants sans partition | 20 | 140 | 3 296 | 886 | 1 004 | 1 882 | 19 206 | 17,69 | 9,88 |
| Sans exiger de succès immédiat local | 20 | 140 | 3 258 | 846 | 970 | 1 842 | 18 930 | 17,78 | 9,92 |
| Mesurer sans raccourcir | 20 | 138 | 3 240 | 908 | 996 | 1 888 | 18 972 | 17,72 | 9,92 |
| Direct équivalent | 20 | 140 | 3 296 | 886 | 1 004 | 1 882 | 19 206 | 17,83 | 9,77 |

2 744 épisodes et 23 074 commandes. Temps cumulés du lecteur et p95 d'un tour, perception et recherche incluses. Pour le candidat, neuf branches maximum, 122 310 développements et 21 662 300 arêtes. Limites inchangées. Sur les 138 couples gagnés aussi par le réessai, le candidat utilise 2 314 commandes contre 2 318. La condition moins prudente qui n'exige pas d'effet local réussit aussi bien pour huit gestes de moins sur les 140 couples. Elle emprunte 168 refus contre 52. Aucun réexamen d'un refus emprunté n'est observé dans cette série. La réouverture reste vérifiée par intervention unitaire.

## Premier changement et mécanisme

Sur les cas `block-1` et `block-2` à butée, une répétition précédente est restée sans effet. Un second silence est prévu, sous condition d'un changement déjà observé localement. Sur le premier cas, le geste 11 horizontal passe de 1 à 2, le vertical de 3 à 4. Sur le second, le geste 8 passe de 2 à 3 et de 4 à 1. Les chemins horizontaux atteignent le but en 25 et 26 gestes, après 11 et 12 sondes. Répéter systématiquement s'arrête après 16 et 18 gestes et douze sondes dans les deux cas. Le retrait du droit de différer reproduit la totalité des gestes du réessai.

Le modèle formule 1 334 prévisions de délai sur 2 034 retours mesurés et en réussit 1 132. La version sans partition en donne 958, dont 830 justes. Les 376 réponses supplémentaires sont donc correctes 302 fois. Sur les 542 répétitions effectivement observées, 290 sont prévues et ces 290 prévisions sont exactes. Les répétitions évitées n'ont aucun retour pour attribuer une précision. Le gain de couverture n'a modifié aucune décision par rapport au calcul regroupé.

## Limite commune et suite

Succès par loi sur 32 bases, 32 sous inversion, 26 à butée, 22 avec délai partout, 30 avec délai par emplacement et 30 avec délai par valeur. Les vingt couples manquants impliquent tous des exemples modifiables et une limite de quatre enquêtes ou de douze sondes. Éprouver la formulation d'une question depuis une réalisation encore inaccessible. Comparer au premier arrangement admissible et au retrait du lien entre possibilité et choix du support. Le calcul conserve son budget et chaque geste réessayé est débité.

```sh
node scripts/unified/response-revisit.mjs
node --test --test-concurrency=2 tests/unified/correspondence-verdict.test.mjs tests/unified/correspondence-judge.test.mjs tests/unified/correspondence-world.test.mjs tests/unified/operation-window.test.mjs tests/unified/response-strata.test.mjs tests/unified/response-revisit.test.mjs
```

26 tests. Le vérificateur contrôle U819 au préalable, les deux versions historiques, les débits, les commandes, les présentations, les retours et le second évaluateur. Aucune preuve native nouvelle, aucune modification du défaut, aucune promotion.