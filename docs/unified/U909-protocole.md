# U909a · Apprendre quelles distinctions une enquête future peut exiger

[Question née en U907](U907-resultats.md) · [Correspondance proposée en U908](U908-resultats.md) · [Mémoire](../../src/gsa/knowledge/common/future-relevance.mjs) · [Apprentissage](../../scripts/unified/relational/relevance-controls.mjs) · [Lecture protégée](../../scripts/unified/relational/relevance-reader.mjs) · [Reprise](../../scripts/unified/relational/relevance-transfer.mjs)

## N3 · Une action intellectuelle devenue facultative

U907 compte 2 400 occasions où K a déjà la réponse demandée et pourrait encore départager deux explications. Une distinction peut devenir la condition d’une autre opération. Le point à éprouver est la possibilité de renoncer à une mesure quand sa fonction future paraît inutile, sans sacrifier la capacité de répondre au prochain besoin. Le maintien d’un accès en U908 motive le rapprochement. Le laboratoire de questions, le principe et la correspondance sont fournis.

La première version exploratoire réutilisait certains énoncés d’application comme historique. Le contrôle de contenu l’a détecté. Il est écarté. Le protocole courant apprend sur huit couples formés d’un énoncé et d’un ensemble d’hypothèses. Quatre géométries temporelles à neuf participants et deux contextes donnent ces huit entrées. L’application porte sur deux énoncés à dix participants associés à quatre ensembles d’hypothèses distincts de ceux de l’apprentissage. Les trois demandes ultérieures mettent en jeu sept participants. Ces familles sont construites et exposées. Aucun rapprochement avec une admission indépendante.

## Entrées, sorties et décision

1. Le lecteur isolé reçoit, un problème à la fois, une demande, les hypothèses vivantes et les limites. Il projette lui-même la conséquence de chaque explication. Aucun verdict de référence ne lui est donné. Lorsque deux lois conduisent à la même décision dans la demande actuelle, leur différence a-t-elle entraîné des décisions distinctes dans la suivante ? L’observation concerne les obligations de calcul. Elle ne démontre pas la vérité des lois.
2. Pour chaque paire rencontrée, repérer les dimensions sur lesquelles ses membres diffèrent. Ne garder que ces dimensions, leurs valeurs relatives et trois compteurs, nombre d’occasions, usages distinctifs, longueur de la dernière série sans besoin. Les comparaisons contradictoires au sein d’une question sont écartées. La représentation exacte garde aussi les dimensions communes du maintien. La mémoire contient au plus 32 relations. Les hypothèses fournies, la relation temporelle d’un pas et le seuil de deux occurrences sont des choix de conception.
3. Un second processus reçoit cette mémoire et la même interprétation des consommations apprise en U905. La comparaison a lieu seulement après résolution de la demande présente, avant de transmettre l’éventuelle mesure supplémentaire. Renoncer si toutes les distinctions restantes ont été observées sans besoin deux fois de suite. Sinon, garder la proposition. Un besoin récent rétablit aussitôt la précaution. L’information est appliquée à la poursuite de l’enquête, sans modifier le calcul du premier essai.
4. Un nouveau lecteur reçoit uniquement les hypothèses de la tâche qui ont survécu et le nouveau problème. Mesurer les conséquences du changement de décision dans les deux sens à partir de deux demandes physiquement identiques dont une autorisation de relais change de direction. La troisième conserve un appui commun à chaque passage. Les observations des suites restent hors du lecteur de l’étape précédente.

Les quatre historiques contiennent chacun quatre successions de deux demandes. Les deux premiers ont exactement les mêmes entrées dans des ordres différents. L’un préserve les classes de décisions et l’autre les change. Les deux suivants font revenir l’une ou l’autre distinction. Vérifier le cas adapté et le cas où la suite contredit l’habitude. Le croisement doit aussi comparer la bonne et la mauvaise affectation de deux historiques équilibrés, à nombre cumulé de mesures égal. Mesurer séparément les pertes, même en cas d’amélioration moyenne.

## Contrôles

- Référence sans mémoire supplémentaire, arrêt immédiat, consultation passive, calcul séquentiel direct, correspondance exacte et dénombrement sans condition sur la première demande.
- Acquisition puis changement de distribution dans les deux sens en processus séparés. Comparer au cumul qui maintient une demande ancienne, au redémarrage avec la seule mémoire initiale et à l’oubli. Ce sont des distributions construites. La capacité à prévoir une rupture extérieure imprévisible n’est pas présumée.
- Reproduire les réponses publiques de l’appareil. Comparer les mesures effectivement exécutées et leur ordre aux extrêmes d’U907. Chaque interrogation facultative abandonnée reste débitée comme réservation. Séparer les mesures exécutées des réservations, le coût de l’apprentissage et celui des décisions. Les limites d’épisode et de 32 branches par observation restent en vigueur.
- Même comptage que précédemment pour les demandes finales identiques. Les index rendent le poids exact des répétitions. Une tranche fixe passe une seconde fois sans cache dans un autre processus. Publier les deux dénominateurs. Contrôler les 16 lois de consommation, 96 installations et huit applications sur le même programme gelé.
- Tout est limité à C. Les résultats d’une condition ne servent pas aux autres. Aucune mémoire de C vers le natif. H, U447z, le pilote public, le jury, la pause AC et les droits sont inchangés.

## Reproduction sur la révision du protocole

Employer des fichiers neufs dans l’ordre indiqué avec Node 24.

```sh
node --test --test-concurrency=1 tests/unified/consequence-classes.test.mjs tests/unified/remaining-evidence.test.mjs tests/unified/facility-report.test.mjs tests/unified/aftermath.test.mjs tests/unified/aftermath-report.test.mjs tests/unified/future-relevance.test.mjs
node --max-old-space-size=4096 scripts/unified/relational/relevance-controls.mjs ../u-lab/U909-study.json.gz
node --max-old-space-size=4096 scripts/unified/relational/relevance-controls.mjs ../u-lab/U909-apply.json.gz ../u-lab/U909-study.json.gz
node --max-old-space-size=4096 scripts/unified/relational/relevance-transfer.mjs ../u-lab/U909-transfer.json.gz ../u-lab/U909-apply.json.gz
```
