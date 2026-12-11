# SIC · lot 4 · sixième campagne d’explicabilité

**Le lecteur peut suivre 83 champs de plus dans les propositions dynamiques. Le panneau affiche 178 champs blancs de moins.** Les deux mesures portent sur le même parcours. Le texte composé progresse surtout sur les retours. La signature lie la présentation à la décision entière. L’écart est documenté dans la [comparaison des admissions](admissions.md).

[Notes et suites](review.md) · [433 comparaisons chronologiques](examples.md) · [Séries et preuves](series.md) · [Longueurs](length.md) · [Couleurs réelles](playground.md) · [Remise commune](../common-integration.md) · [Reprise](../progress.md)

## Lecture

| Champ | Proposés P5 | Proposés P6 | Réservés P6 | Textes modifiés | Blanc à l’écran P6 | Orange à l’écran P6 |
|---|---:|---:|---:|---:|---:|---:|
| Why | 2 889 | 2 921 | 961 | 945 | 1 048 | 2 834 |
| Check | 3 704 | 3 704 | 178 | 3 | 1 276 | 2 606 |
| Observed | 2 958 | 3 009 | 873 | 136 | 3 | 3 879 |
| Ensemble | 9 551 | 9 634 | 2 012 | 1 084 | 2 327 | 9 319 |

Les 11 646 champs se composent. La sélection éditoriale couvre 82,72 % des champs contre 82,01 % auparavant. Les 1 084 changements de texte touchent 977 gestes. Les Why de plus de 500 caractères passent de 367 à 292. ZIPP A69 passe de 721 à 569 caractères. GARE A33 passe de 1 027 à 948. Le coût du passage, le changement de porteur et les deux sens d’une rotation restent des sources de longueur. LS19 a deux dépassements de plus. Les trois Check reformulés à A320, A322 et A324 précisent la réserve prévue aux stations.

Les 912 moments décisifs ont les trois compositions et leurs preuves. La sélection du [lanceur](../../../../scripts/sic-clarity-lot-4-series.mjs) inclut les extrémités des niveaux, le premier exemplaire de chaque structure de choix et les prédictions contredites. L’évolution de 911 à 912 résulte des variantes de justification. SS02 A180 et AS66 A8 et A64 entrent dans l’échantillon. ZIPP A36 et A67 en sortent. Les gestes sont conservés sur les deux parcours.

## Ce qui change à l’écran et dans les candidats

La [sélection](decisions.json) conserve les 9 551 candidats de la cinquième campagne et ajoute 32 Why et 51 Observed. Les améliorations ne sont donc pas toutes visibles. Les trois Observed admis en blanc à l’écran sont très loin des 3 009 jugés proposables. AS66, SS02 et LS19 restent entièrement orange à l’écran. Les changements les plus utiles pour le lecteur sont détaillés dans les [séries](series.md). Les notes apprécient les textes candidats. Une couleur ou l’absence de réserve ne suffit pas pour attribuer 5/5.

Le [contrôle des certificats](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48693549944) rattache les 9 634 propositions à leurs images et clauses, avec zéro certificat manquant. Conserver la présentation héritée pour les 2 012 réserves. Les 7 307 autres champs orange restent à rapprocher sur la source commune. Ni le mécanisme d’admission ni le registre des autres lots n’ont été modifiés.

## Validation sur le gel unique

Les contrôles partent de [863b86ea5edc8457321c5f7cee76033479e14b86](https://github.com/yannick-fontan-1981/sra-playground/commit/863b86ea5edc8457321c5f7cee76033479e14b86). Le [plan](request.json) utilise les durées actives de la passe 5. WA30, SS02 et le témoin LS20 sont isolés. Les sept autres groupes représentent chacun 96 à 106 secondes actives de référence. Chaque jeu démarre au niveau 1 sur un seul worker. Les jeux d’un groupe se suivent en série.

- [Rejeux et Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926) · 21 jeux, 136 niveaux, 3 882 commandes. Les [reçus](receipts.json) conservent commandes, effets physiques publics, préfixes de niveau et budgets. Le témoin LS20 conserve sept niveaux et 393 commandes. Les dix journaux ont la même empreinte source. Les 295 tests ciblés passent localement, puis les dix groupes réussissent le typage et la même suite. Les exécutions répétées ne multiplient pas le nombre de tests distincts.
- Le panneau réel parcourt 11 646 champs. Les [394 gestes ciblés](focus.json) et les huit renvois activés donnent 402 lectures, 1 206 champs contrôlés en profondeur et 1 195 images comparées. Les huit renvois cliqués concernent GRIL et PIPE. Les six renvois de LS19 à A272 sont contrôlés dans les preuves natives. Les textes, la mention « Prewritten explanation » et les couleurs calculées sont relevés indépendamment des propositions.
- [Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148503) · 872 tests de contrats, 30 tâches et [réconciliation](continuity.json) des 27 jeux, 175 niveaux, 8 551 commandes et 4 945 poursuites de séries. La comparaison des 175 lignes par jeu et par niveau est exacte.
- Dix groupes de rejeu en 12 min 25 s du premier démarrage à la dernière clôture, pic de neuf groupes, 54 min 56 s cumulées, dont 19 min 07 s actives, LS20 compris. La durée active de LS20 est de 1 min 36 s. Les durées des tâches comprennent les installations, les tests et le navigateur. Les temps d’attente avant la première tâche sont exclus.
- La [réconciliation des séries](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148503/job/149678973793) achève les contrôles au bout de 27 min 45 s. La continuité a mobilisé jusqu’à sept tâches simultanées, 1 h 33 min 45 s cumulées, dont 1 h 26 min 43 s pour ses groupes de rejeu. Le pic combiné atteint quatorze tâches, hors planification.

## Reproduire la lecture sans relancer les jeux

```sh
cd docs/diagnostics/sic-clarity-lot-4/pass-6
python3 verify.py
python3 verify.py AS66 1 2 3 4 8 19 30 33 46 83 127 153
python3 verify.py SS02 13 14 34 39 226 227 242 243 252 525 526
python3 verify.py LS19 42 44 46 174 175 204 225 226 227 324
python3 signatures.py
python3 qualification.py --certificates > /tmp/lot4-six.jsonl
python3 qualification.py --historical --certificates > /tmp/lot4-six-historique.jsonl
```

La [reconstruction](verify.py) relit les différences natives par rapport aux matrices post-fusion, puis compare chaque ligne à la passe 5. Elle contrôle l’anglais hérité, la chronologie, les verdicts, les empreintes et les couleurs. [aggregate.py](aggregate.py) régénère les tableaux et les exemples à partir des reçus et des décisions de lecture. Les [archives](artifacts.json) identifient les journaux et les empreintes des 21 paquets de certificats. La [vérification distante](https://github.com/yannick-fontan-1981/sra-playground/actions/workflows/sic-lot4-verify-pass6.yml?query=branch%3Acodex%2Fsic-clarity-lot-4) indique le SHA exact de la remise. Aucun déploiement ni fusion vers main.
