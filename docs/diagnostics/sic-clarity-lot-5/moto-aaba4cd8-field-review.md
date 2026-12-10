# MOTO — revue chronologique du reçu intermédiaire aaba4cd8

Source examinée : `aaba4cd8c5c9c4702faa8ff8f590f45b7850e6e5`, run `48466501535`, artefact `sic-clarity-lot-5-aaba4cd8c5c9c4702faa8ff8f590f45b7850e6e5-attempt-1` (ID `16362459401`). Ce reçu est antérieur aux corrections de réutilisation du lancement, d’ordre du trajet et de cadrage des preuves.

## Périmètre effectivement relu

Les **57 actions et 171 champs** ont été relus dans l’ordre des six niveaux. L’héritage, le texte composé exporté et le résultat typé proposé ont été comparés sur la même action. Les 57 lignes brutes ont été retrouvées par offset/longueur et leur SHA-256 a été vérifié. Le JSON joint conserve chaque phrase, son empreinte, son verdict, les champs de fait invoqués et les localisateurs.

La lecture visuelle directe des images extraites du reçu porte sur A1, A2, A3 et A57. Les propriétés des preuves des 57 lignes ont également été vérifiées : les 50 sélections/placements montrent un crop 5×5 intitulé **Moving sprite**. Il représente la pièce mobile immobile, alors que la question concerne le poteau. Ce défaut est propre au choix de preuve du producteur et a motivé une correction ultérieure. Les six lancements conservent une preuve d’entrée dans l’animation de complétion.

## Verdicts séparés

| Champ | Candidats textuels satisfaisants sur ce SHA | Texte hérité à conserver en orange | Motif principal restant |
| --- | ---: | ---: | --- |
| Why | 19 | 38 | Liaison entre virages non dite ; réutilisation du lancement inexpliquée au début des niveaux 2–6 |
| Check | 40 | 17 | Une question initiale conjointe sur deux poteaux ; 16 listes longues de positions inchangées |
| Observed composé actuel | 0 | 57 | Compte de pixels ou de niveaux qui perd le fait physique pertinent |
| Observed local proposé, encore non intégré | 16 | 41 | 25 conséquences de sélection ambiguës ; 16 inventaires de positions trop longs |

Ces comptes sont des **verdicts éditoriaux de texte**, pas une admission en blanc dans le viewer. Les 50 preuves de sélection/placement demandent en plus leur propre correction de cadrage. L’export intermédiaire concaténait des candidats de résultat : ses répétitions ne sont pas attribuées au viewer et n’entrent pas dans les verdicts.

## Où le lecteur devait deviner

- **A1 / L1 geste 1** : “15 pixels changed on frame 2.” ne dit pas que la même silhouette s’est déplacée de pixel (11,47) à (15,47) puis est revenue. Le résultat proposé nomme ce mouvement et garde les rotations non confirmées. La preuve est `observationFacts.displacement=[4,0]`, `frameIndex=1`, `returnedToStart=true`, avec les références avant/après exactes.
- **A7 / L2 geste 1** : la préparation choisit le poteau orange, deuxième virage du trajet, avant le rouge qui sera rencontré en premier. Le texte ne relie pas la direction initiale vers la gauche au virage orange qui suppose une arrivée vers la droite. `choiceFacts.proof.route` conserve l’ordre `[1,0,2]` ; l’ordre de préparation est distinct. Le même écart réapparaît de façon plus marquée à **A14 / L3 geste 1**, qui prépare le dernier virage en premier.
- **A7/A14/A23/A34/A45**, premières décisions des niveaux 2–6 : `observedLaunch=true` n’explique pas encore pourquoi le lancement testé auparavant reste utilisable dans le nouveau niveau. Les corrections ultérieures capturent le succès antérieur et la concordance de silhouette/pas sans changer la condition de comportement.
- **A9 / L2 geste 3** : trois marques sont réellement visibles autour du poteau rouge. La garde existante accepte cette sélection avec occlusion ; un nouveau texte ne doit pas en exiger quatre.
- **A57 / L6 geste 13** : “SIC completed level 6.” perd l’arrivée physique. Le résultat proposé conserve “The white moving piece entered the opening at pixel (3, 23) with the leftward heading at frame 48. SIC completed level 6.” Son image d’entrée et son compteur officiel sont deux preuves distinctes.

Les coordonnées affichées sont en base 1 ; les faits et commandes natifs restent en base 0.

## Limite de la note

La note F historique **0,4/5**, limitée à A1 et A57, reste inchangée. La présente revue donne les verdicts explicites des 171 champs ; elle ne produit pas une nouvelle note globale à cinq axes, car la couverture décisive comparable n’a pas été calculée indépendamment. Aucun score de couverture n’est inventé. Les nouvelles formulations et nouveaux crops doivent être jugés sur leur propre reçu natif et leur propre SHA.

## Prochaine action exacte

Rejouer la source finale gelée depuis L1, comparer les 57 commandes et leurs retours publics, puis relire ses 171 champs. Ouvrir dans Playground les actions globales **1, 2, 3, 5, 6, 7, 9, 14, 23, 34, 45, 55 et 57**. Les numéros locaux correspondants sont enregistrés dans le JSON : L1 gestes 1/2/3/5/6 ; L2 gestes 1/3 ; L3 geste 1 ; L4 geste 1 ; L5 geste 1 ; L6 gestes 1/11/13.

Fichier de preuve : `moto-aaba4cd8-field-review.json`. Les corrections ultérieures ne sont pas créditées à ce reçu intermédiaire.
