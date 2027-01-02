# U900a · Une satisfaction partielle peut valoir la peine d’être conservée

[Référence U898b](U898-resultats.md) · [Distillation](U850-distillation.md) · [Profils](U880-croissance.md) · [Source vérifiée](evidence/U900a-attainment.json.gz) · [Cours](instruction/attainment.json)

## Ce qui est fourni

Le professeur sur SS18 termine huit niveaux en 425 commandes. Le retrait historique de toute la famille de raisonnements relatifs lui fait perdre sept niveaux. Il ne permet pas d’attribuer cette perte au seul prix du progrès partiel. L’examinateur vérifie les questions initiales, les résultats physiques, le fichier du professeur et son estimation de la couverture dans [routes.mjs](../../src/gsa/factors/routes.mjs). Sur 421 projections, 413 sont suivies d’une autre lecture du même niveau. Dans 411 cas, les positions suivantes correspondent à la projection. Quatre autres gestes relèvent d’expériences initiales.

K doit déjà construire sa représentation des acteurs, leurs effets possibles, les conditions à satisfaire et les trajectoires. U898b s’arrête après quatre gestes du premier niveau. Le développeur extrait une idée de H. Pour deux états proches, reconnaître la valeur d’une obligation déjà remplie peut accélérer la recherche. Il la soumet à une condition nouvelle. L’ordre d’exploration peut changer quand l’observation met en doute l’indépendance des acteurs. Le progrès reste réversible. Même une position momentanément abandonnée doit pouvoir être restaurée. La préférence peut gêner un détour nécessaire.

Une seule clause `attainment/restorable` s’ajoute aux 49 existantes. Les huit profils de [composition](../../src/gsa/knowledge/common/attainment-services.mjs) et les opérations [d’observation et de valorisation](../../src/gsa/knowledge/common/obligation-value.mjs) sont codés. La filiation, la demande, les effets, le type, la portée, l’ordre possible, le coût, les exceptions et les expériences discriminantes sont publiés. L’index accepte une demande de résultat, une ressource ou un risque. Les libellés d’explication et les exemples ne choisissent aucun partenaire.

## Construction pendant la partie

La demande est de comparer l’effort résiduel de configurations projetées. Une couverture au repos doit pouvoir se composer avec une exposition à une interférence. Un contact pendant le geste a une durée inadéquate. Distinguer l’occupation par un acteur quelconque de l’occupation par un acteur requis. Deux mouvements de même déplacement dans la même lecture ou la perte par un tiers d’une obligation jusque-là tenue peuvent étayer l’exposition. Un déplacement isolé est un témoin volontairement trop large. Les observations ne démontrent pas un lien causal permanent.

Sur réception, K réévalue l’indice en conservant l’épisode comme limite maximale. Une rupture de repère ou de cardinalité le révoque. Le prix pondère l’ordre, sans changer les effets, les états réalisables, les commandes, les conditions de réussite ou le contrôle de la trajectoire. La valeur est mise à l’échelle des deux dimensions de l’espace et de la pondération existante du chemin. L’observation, les consultations et le calcul de l’ajustement sont facturés avant consommation des ressources de recherche. Le changement de deux points d’appel optionnels de K est contrôlé par les empreintes du graphe courant et du graphe antérieur. Le professeur et le pilote historique sont inchangés.

## Comparaisons de développement

- Les 40 départs autorisés avec K sans cours, instruit, passif, liaison retirée et redémarrage du modèle instruit. Aucun partage de mesure entre parties. Vérifier aussi les trajectoires de U898b.
- SS18, SS08 et SS10 depuis leur première observation. Contrôler les quatre combinaisons de l’ancien cours et de la clause, le calcul local, les propriétés héritées, l’ordre inverse, la retenue après recherche, la mémoire limitée au dernier geste, la suppression de chaque type de preuve et deux changements d’échelle. Comparer le retrait de la préférence après évaluation, la pénalité supplémentaire en cas de perte et l’emploi inconditionnel.
- Les trois ouvertures ont contribué au développement. La version trop large coûtait des niveaux sur SS08 et SS10. Déclarer les pertes de cette variante et toute différence de parcours. Une consultation ne suffit à établir ni usage décisif ni gain.
- Compléter hors jeu source par les cas d’échange de porteur, d’identité nécessaire, de perte suivie d’une reprise et d’absence de preuve. L’application de ces variantes en partie n’est pas présumée.

G propose des continuations, M lie la couverture et le risque, R vérifie si une hypothèse d’indépendance reste prudente, E fournit et retrouve les propriétés. L’application à l’effort des propres raisonnements de K est une question N3 distincte. Une préférence programmée dans l’heuristique ne la résout pas.

## Reproduction

```sh
node scripts/unified/transmission/attainment-teaching.mjs --replay
node --test --test-concurrency=1 tests/unified/serial-exchange.test.mjs tests/unified/cohort-exchange.test.mjs tests/unified/composed-services.test.mjs tests/unified/projected-sequences.test.mjs tests/unified/invent-observations.test.mjs tests/unified/translated-actions.test.mjs tests/unified/transport-obligations.test.mjs tests/unified/scope-experiments.test.mjs tests/unified/sustained-operation.test.mjs tests/unified/addressed-comparison.test.mjs tests/unified/recurring-witness.test.mjs tests/unified/carried-discrepancy.test.mjs tests/unified/collective-extent.test.mjs tests/unified/common-capability-recall.test.mjs tests/unified/conditional-supply.test.mjs tests/unified/contextual-influence.test.mjs tests/unified/cross-contributions.test.mjs tests/unified/label-induction.test.mjs tests/unified/order-withdrawals.test.mjs tests/unified/partial-observations.test.mjs tests/unified/periodic-encounter.test.mjs tests/unified/separable-effects.test.mjs tests/unified/sequence-coordination.test.mjs tests/unified/service-domains.test.mjs tests/unified/staged-assignments.test.mjs tests/unified/trial-bindings.test.mjs tests/unified/successive-effects.test.mjs tests/unified/attainment.test.mjs
node scripts/unified/transmission/attainment.mjs ../u-lab/U900-paired empty,active,passive,unlinked,restart 4
node scripts/unified/transmission/attainment.mjs ../u-lab/U900-contrast previous,combined,only,alone,plain,flat,direct,reverse,parent,withheld,fixed,small,nomemory,single,every,nofellow,norelease,creditless,severe 3
```

Utiliser des répertoires de sortie neufs à la révision expérimentale. Aucun appel à H ou à l’examinateur depuis le processus élève. Le droit de lecture reste limité à A+B en développement. D fermé, mémoires de C isolées, AC en pause, H, U447z, défaut et site préservés.
