# RECR — lien entre le premier duel et les survivants

Date : 2026-12-10. Source native relue : `d693e56307b373918d39644c2491a4cbe6c23afd`.
Run `48482544000`, job `148933437044`, artefact `16371366380`, SHA-256 `5f83de94492e63ba850b1bfab3ba5eb5ac9c24657862e070b8108e1681b9a9b0`.
Les 6 niveaux et 134 actions natifs sont conformes aux traces et préfixes F, sans erreur d’audit. Le job échoue ensuite à l’export HTML sur `RangeError: Invalid string length`, `Array.join`, `scripts/sic-clarity-lot-2-run.mjs:147:37`. Cet échec ne concerne pas les jeux déjà acquis.

## Lacune trouvée en relisant les actions dans l’ordre

Le premier producteur lie les couleurs et positions au premier duel, mais laisse parfois le lecteur expliquer seul pourquoi ce premier vainqueur est absent du résultat annoncé. À A134, il annonce un bleu restant après la première comparaison, puis le Check demande violet → cyan. La trace effectivement consommée contient trois victoires du même bleu sur trois jaunes, puis une comparaison qui retire le bleu et l’orange ensemble. À A3, deux cyan sont retirés avant que le violet n’élimine les deux orange.

Ce complément reste dans `choice-replenishment-clarity.ts`. Il décrit le premier segment de duels conservé jusqu’au premier retour de `duel_cursor` à zéro. Il ne lance aucune recherche, ne réduit aucune file pour choisir un geste et ne modifie ni les faits, ni les commandes, ni la stratégie. Seules des comparaisons consécutives de mêmes couleurs avec la même occurrence survivante sont regroupées. Les retraits simultanés gardent les deux camps. Tous les effets restent au conditionnel. Un segment arrêté ou incomplet conserve la formulation partielle précédente.

Le prochain renfort unique du plan est nommé lorsqu’il est conservé dans `followingTypes`. Quand plusieurs options sont ex æquo, elles sont maintenant explicitement des « tied options » : la conjonction des couleurs ne peut plus se lire comme un recrutement de toutes les couleurs à la fois.

## Avant / proposition après

A134, niveau 6, étape 45, Space. Avant : « The conditional model predicts the blue remaining piece after this comparison when the blue controlled piece at pixel (9, 26) meets the yellow opposing piece at pixel (12, 26) at the front of the queues. »

Après : « The first comparisons would remove 3 yellow opposing pieces while the blue controlled piece at pixel (9, 26) would remain in the controlled queue. The following comparison would remove the blue controlled piece at pixel (9, 26) and the orange opposing piece at pixel (18, 26). »

Preuves : `facts.trace[0..3]` contient `LEFT,LEFT,LEFT,BOTH`, toujours `ally:0`, contre `enemy:0..3`; `clarity.nextEncounter.queue=[1,0,2]`, `enemy=[2,2,2,1]`; `clarity.finalTypes=[0,2]`. Les positions initiales et la correspondance des deux palettes proviennent des faits natifs conservés. Le Check exact violet → cyan ne change pas.

A3, niveau 1, étape 3, Space. Après : « The first comparisons would remove 2 cyan controlled pieces while the orange opposing piece at pixel (44, 16) would remain in the opposing queue. The following comparisons would remove 2 orange opposing pieces while the purple controlled piece at pixel (37, 16) would remain in the controlled queue. »

Preuves : `RIGHT,RIGHT,LEFT,LEFT`, avec le même `enemy:0` pendant les deux premiers duels et le même `ally:2` pendant les deux suivants. Le Check garde la file violette et le côté opposé vide.

A4 conserve `followingTypes=[0,2]` et les six plans ex æquo. Avant : « The tied routes differ on the next reinforcement of purple and cyan. » Après : « The tied options include purple and cyan for the next reinforcement. »

## Validation et état exact

Les 71 groupes textuels et les 134 liaisons de faits d693 ont été relus. Avant la déconnexion du runtime, les empreintes de faits et des images avant/après ainsi que l’acquisition de chaque référence ont été contrôlées depuis les fichiers natifs. Une précomposition hors runtime, obtenue après effacement des annotations de types et avec le rendu de la grammaire existante, montre 27 Why modifiés sur les 38 actions du producteur propre. Aucun Check ne change. Ces précompositions sont des propositions, pas des reçus natifs.

Les neuf tests existants sont conservés et adaptés à la narration ordonnée; quatre contre-exemples supplémentaires couvrent le vainqueur initial éliminé ensuite, la séparation des occurrences et couleurs, la frontière entre deux rencontres et un arrêt de trace. Les 13 tests et le typecheck de ce complément restent à exécuter en CI : le runtime local est hors ligne. Aucun test local réussi n’est revendiqué pour ce complément.

L’inspection visuelle est également en attente d’un export PNG des reçus existants. La revue complète et la note d693 seront finalisées sur les textes réellement actifs, avant d’évaluer séparément le delta du complément après son unique rejeu depuis le niveau 1. Les 86 actions d’exploration commune et les 10 actions `sic_test_prepared_effects` restent inchangées. Les sorties Observed génériques du producteur propre restent orange : elles perdent l’ordre concret des survivants. Aucun registre commun d’admission n’est modifié.

## Prochaine action exacte

Intégrer le module et les 13 tests avec le complément prévu de la petite série. Lancer typecheck et tests, puis rejouer RECR une seule fois depuis L1. Comparer les 27 Why attendus modifiés à d693 et vérifier l’identité des 134 commandes, des préfixes et des autres champs. Ouvrir dans Playground A3 (L1/3/Space), A4 (L2/1/Space), A26 (L2/23/Space), A33 (L3/1/Space) et A134 (L6/45/Space). Le fichier d’exemples contient les textes complets, les références, les faits et leurs empreintes.
