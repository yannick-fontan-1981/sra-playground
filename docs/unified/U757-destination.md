# U757b · Distinguer le lieu visé du lieu atteint

[Décision K](GSA-unification-modelisation-raisonnement-decision.md), [essais F6](GSA-filiation-specialisation-apprentissage-continu.md), gel `a138608eef1ce260ba7c688fab35db8277661c50`. Sur les 40 départs ouverts, **36 niveaux sur 270 au lieu de 35**, cinq jeux terminés. Une seule amélioration, CAVA, diagnostic déjà exposé. Aucune perte de niveau face à U756. L'effet vient d'une hypothèse de symétrie dont la portée doit encore être éprouvée.

## Ce qui a changé dans la décision

1. Au geste global 40, le modèle vise (6, 28). Le cadre public contient une autre marque d'apparence identique en (6, 7). Le lecteur [projette les deux possibilités](../../src/gsa/knowledge/common/distributed-contact.mjs) avant le clic. Il attend une arrivée sur la première. Le déplacement de matière exclut cette arrivée et confirme la seconde. Le modèle conserve le mobile, sans accorder de collecte au site visé.
2. La marque de la seconde position est cachée par le mobile. Une fois les deux signes de nouveau lisibles, GSA peut proposer le retour. Au geste 42, il simule cette utilisation trois gestes à l'avance. La réciprocité est alors **conjecturée**. Retirer ce droit laisse le premier déplacement acquis.
3. Le premier clic changé par cette hypothèse a lieu au geste 43, (20, 14) au lieu de (13, 35). Au 44, le retour supposé de (6, 7) vers (6, 28) est observé. Au 45, le contact attendu modifie le récepteur. Au 46, le premier sens est retrouvé. Le crédit arrive au 51, après 15 gestes sur les 17 disponibles dans ce niveau.
4. La recherche cesse au niveau 5 après cinq gestes sans trouver de suite. Le premier défaut de la version actuelle est une absence de projet compatible avec les interdictions de déplacement supposées et les contacts restant à accomplir. Le modèle ignore encore si ces interdictions sont durables.

La [simulation](../../src/gsa/knowledge/common/paths.mjs) calcule les commandes depuis la dernière position prévue. Une obligation de présence est acquittée au lieu d'arrivée. La disponibilité du geste se contrôle au lieu visé. Un crédit sans image laisse l'arrivée indécidable. Une confirmation locale retire une réciprocité supposée sans supprimer un déplacement distinct effectivement observé. Cette règle de révision est testée unitairement. Son utilité hors des cas travaillés reste à vérifier.

## Comparaisons

Les [480 parcours natifs et leurs rejeux](evidence/U757b-native.json.gz) représentent 5 210 gestes par passage. Les résultats par condition sont obtenus depuis la première image, avec budgets communs et réinstanciation du modèle à chaque univers.

| Condition | Jeux /40 | Niveaux /270 | Gestes | CAVA /6 |
|---|---:|---:|---:|---:|
| Modèle, direct, catalogue plat ou ordre permuté | 5 | 36 | 453 | 4 |
| Seul sens observé | 5 | 35 | 442 | 3 |
| Nouvelle position sans mémorisation de la relation | 5 | 35 | 447 | 3 |
| Retrait de la prévision ou de son influence | 5 | 35 | 437 | 3 |
| Sans parties mobiles | 5 | 34 | 432 | 2 |
| Hypothèse de fermeture plus tardive | 5 | 36 | 455 | 4 |
| Contrôle d'accès privé d'influence | 5 | 34 | 435 | 2 |
| Premier projet | 4 | 27 | 313 | 1 |

Le nouveau modèle traite 14 alternatives de position sur deux départs. Les trois déplacements vers l'autre signe surviennent tous dans CAVA. Sur ZIPP, six hypothèses rivales, six arrivées locales et aucune utilisation d'un déplacement à distance. Dans CAVA quatre projets mobilisent une liaison dont trois comportent un sens encore conjectural. Observer seulement la position permet d'agir dix gestes supplémentaires, puis la même erreur est répétée. Le calcul direct à hypothèses égales retrouve toutes les preuves normalisées. Aucun apport causal attribué au volume du catalogue.

Les dix départs A restent sans action de K. Les résultats viennent de B. Le modèle traite 488 occasions dont 320 gestes avec choix, 29 branches maximum, 3 721 développements, 56 recherches et 792 499 transitions et contrôles. Médiane 7,531 ms, p95 18,453 ms et maximum 143,104 ms. Conditions concurrentes pendant une autre campagne, aucune comparaison fiable de vitesse. Les témoins d'accès et de suivi des parties s'arrêtent plus tôt et ne permettent pas d'isoler leurs effets au quatrième niveau.

## Reproduction

```
node --test --test-concurrency=3 tests/unified/common-*.test.mjs
node scripts/unified/destination-trials.mjs ../u-lab/U757-native model,single,position,without,watch,parts,late,access,direct,flat,permuted,first 3
node scripts/unified/destination-verdict.mjs docs/unified/evidence/U757b-native.json.gz ../u-lab/U757-native
node --test --test-concurrency=2 tests/unified/common-address-proof.test.mjs tests/unified/common-distributed-contact.test.mjs
```

157 tests communs au gel, puis six contrôles ciblés incluant l'interdiction d'attribuer une observation future à un projet antérieur. Sous Node 24.22.1, exécution des parcours sur une copie propre du gel. Avec l'archive déjà présente, exécuter le [vérificateur](../../scripts/unified/destination-verdict.mjs) sans argument. La prochaine contre-épreuve C oppose des lois physiquement différentes sur la même image. Aucun changement de l'autorité en production. Jury fermé.
