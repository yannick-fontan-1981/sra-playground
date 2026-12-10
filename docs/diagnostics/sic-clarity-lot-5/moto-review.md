# Lot 5 — MOTO, lecture préalable et correction du producteur

## Identité et périmètre

- Base de travail : `main` `966661d1a2537918c5bb9be20f980efafdabd2ef` (PR #318).
- Branche de livraison : `codex/sic-clarity-lot-5`.
- Dernier reçu natif repris : candidate F, `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- Le contenu de `src/sic/arrange-turn-posts.ts` est identique entre F et cette base (blob F `99c61d0ea554ab04bd030c2a27048811f88bed34`, comparaison textuelle normalisée).
- Reçu F : 6 niveaux, 57 actions, aucune récupération, aucune raison structurée sur les 57 actions. Actions par niveau : 6, 7, 9, 11, 11, 13.
- Note F conservée : **0,4/5**, provisoire, revue exacte de **A1 et A57 seulement**. Aucune nouvelle note n'est attribuée avant la lecture du rejeu modifié.
- Lecture effectuée avant toute relance : reçu natif complet (57 actions et effets dans l'ordre), note et textes exacts des deux échantillons, producteur, vérificateur de sélection/placement, témoin d'arrivée, grammaire commune et projection du résultat. Cette lecture n'est pas une revue intégrale des 171 textes F.

## Lacune déterminante

À A1, le candidat dit seulement **“15 pixels changed on frame 2.”**. Le texte hérité conserve une animation temporaire, une zone changée et une modification au point de départ de la pièce. Le candidat ne dit ni quelle hypothèse vient d'être testée ni ce que SIC peut réutiliser.

À A57, le candidat dit **“SIC completed level 6.”**. L'héritage dit **“The winning animation shows the moving piece entering the left opening while facing out of the board. The game recorded another completed level.”** Le candidat a perdu l'effet physique qui répond à la question du lancement.

Les Why et Check composés sont absents aux deux actions, comme aux 55 autres actions du reçu. Il ne suffit donc pas de remplacer un compteur de pixels : il faut conserver les faits de sélection et la portée exacte de chaque retour.

## Faits effectivement consommés

Le producteur distingue quatre branches :

1. **Observe** : `observedLaunch` est faux. ACTION5 teste le mouvement depuis la position initiale.
2. **Select** : le premier poteau dont la position diffère de celle du plan n'est pas sélectionné. ACTION6 vise son centre actuel.
3. **Place** : ce poteau est sélectionné. ACTION6 vise sa position prévue.
4. **Launch** : toutes les positions visibles correspondent au plan. ACTION5 teste le trajet complet.

La recherche utilise les silhouettes publiques, le pas du plateau, la direction de la pièce, l'ouverture et les angles des poteaux dérivés de leur forme. Elle vérifie le passage de l'empreinte de la pièce autour des murs et de l'ouverture. Le coût compare les déplacements nécessaires et leur distance ; la recherche peut être interrompue avec un meilleur candidat déjà trouvé. La nouvelle phrase ne prétend pas prouver un optimum global.

**Limite de connaissance à conserver :** les angles de rotation sont une hypothèse géométrique du modèle, pas des effets appris par la seule animation initiale. `observedLaunch` peut être établi par une modification du pixel central ou par une silhouette effectivement déplacée puis revenue. Ces deux retours n'ont pas la même force.

## Correction propre à MOTO

- Ajout d'un certificat `turn_posts.observe/select/place/launch` avec Why et Check composés par la grammaire commune.
- Capture du trajet du candidat réellement retenu dans la recherche : poteau, position, point et direction d'entrée, point et direction de sortie. Ce témoin est conservé avec son observation source pendant les placements successifs.
- Première décision de chaque nouveau niveau : reprise explicite du lancement réussi au niveau précédent uniquement quand `known.completed`, le pas du plateau et la silhouette concordent. La phrase n'est pas répétée aux gestes suivants. Les conditions du comportement et l'apprentissage existants restent inchangés.
- Conservation des positions visibles, des positions prévues, des placements restants, de la sélection et de l'ouverture. Aucune phrase ne lit le retour futur pour expliquer le choix.
- Mesures de retour `sic.turn-post-return.v1` : marques de sélection, position réellement retrouvée, immobilité des autres poteaux, placements restant à faire, mouvement temporaire confirmé ou simple changement au départ, entrée dans l'ouverture ou simple arrangement au lancement.
- Composeur local `composeTurnPostReturn` fourni pour la future intégration commune. Il distingue explicitement une animation de déplacement d'une modification locale qui ne prouve pas le déplacement.
- Le texte hérité et le mécanisme d'admission existants restent en place. **Le résultat Observed du viewer reste orange tant que le branchement commun n'est pas intégré et qualifié.** Un certificat valide n'est pas une admission éditoriale.

## Exemples à examiner dans le rejeu modifié

Ces exemples décrivent les champs à comparer ; ils ne remplacent pas un reçu du nouveau SHA.

| Action F | Avant | Nouveau fait à rendre visible | Preuve et conséquence |
| --- | --- | --- | --- |
| L1 A1 | “15 pixels changed on frame 2.” | Mouvement de la même silhouette depuis son départ puis retour, si mesuré ; sinon simple modification au départ et mouvement non confirmé | `returningTranslation` et son image précise, ou pixel central seulement. Ne pas attribuer une rotation apprise à cette mesure. |
| L1 A2 → A3 | Why et Check dynamiques absents | Poteau choisi à pixel (35,31), destination (23,43), changement de direction projeté, puis sélection nécessaire avant placement | Positions du reçu, trajet retenu avant commande, marques de sélection contrôlées puis silhouette retrouvée au point prévu. |
| L1 A5 → A6 | Résultat générique puis victoire | Dernier placement confirmé, toutes les positions concordent ; lancement maintenant justifié | Retour de placement, zéro placement restant, témoin d'entrée dans l'ouverture à la fin de l'animation. |
| L6 A45 | Why et Check dynamiques absents | Rôle du poteau dans le nouveau trajet, condition de réutilisation du lancement | Observation du nouveau plateau et preuve de lancement conservée ; aucun trajet témoin codé en dur. |
| L6 A57 | “SIC completed level 6.” | Entrée de la pièce dans l'ouverture avec la direction extérieure, puis progrès officiel | Témoin `launchEvidence` avec image avant transition. Si l'image manque, seul l'arrangement au lancement est attesté. |

Les positions ci-dessus sont en **pixels affichés, base 1**, conformément au renderer. Les commandes du reçu conservent leurs coordonnées natives en base 0.

## Rendu exact d'un témoin synthétique de la correction

Ce texte a été rendu avec les constructeurs et le renderer de la grammaire commune dans un exécuteur JavaScript isolé. Il s'agit du témoin translaté du test unitaire, sans palette, **pas d'un reçu natif MOTO**.

Why de sélection :

> The model predicts that 1 quarter turn redirects the moving piece from the rightward heading to the downward heading at pixel (11, 15). Select the movable piece at pixel (15, 15) so SIC can move it to pixel (11, 15).

Check correspondant :

> Check whether the selection marks appear around the movable piece at pixel (15, 15). Check whether the movable pieces stay in place.

Why du lancement :

> The visible positions of the movable pieces match the planned layout. The projected route leaves room for the moving piece. The model predicts that the moving piece can reach the opening at pixel (15, 29) with the downward heading. Use Space to test the prepared route.

Cette révision retire l'ancienne ambiguïté du brouillon où la phrase nommait le poteau comme s'il occupait déjà sa position projetée. Le modèle décrit un virage au point prévu ; l'instruction identifie séparément la pièce à son emplacement actuel.

## Proposition pour l'intégration commune

Dans `src/sic/resolution-reasoning.ts`, ajouter un branchement isolé pour les critères `turn_posts.` :

- lire `receipt.nativeCheck.observationFacts` par `readTurnPostReturn` ;
- exiger les mêmes `beforeRef` et `afterRef` que le choix capturé et le retour ;
- composer `finding` par `composeTurnPostReturn` ;
- poser `findingCoversObservation` seulement après qualification du schéma et des variantes.

Ne pas changer ce fichier dans le lot 5. Le point commun doit aussi décider de l'ajout lexical de **“turning post”** : le vocabulaire courant peut identifier les pièces mobiles par couleur et position, mais ne possède pas ce nom. La qualification doit vérifier que ce choix lexical reste plus clair que l'héritage et conserve l'orientation vers l'extérieur.

### Tests proposés et fournis

`tests/sic-arrange-turn-posts-clarity.test.ts` couvre :

1. Conservation du chemin réellement sélectionné sur deux dispositions translatées, sans changer le plan.
2. Questions distinctes pour sélectionner, placer et lancer ; conservation de la garde sur l'espace occupé par la pièce.
3. Un pixel initial qui change sans déplacement de silhouette ne devient pas un mouvement confirmé.
4. Une silhouette qui s'éloigne puis revient fournit un déplacement, son image et son point de départ ; les rotations restent non confirmées.
5. Sans image d'entrée, un arrangement au lancement ne devient pas une preuve d'arrivée.
6. Un placement intermédiaire ne déclenche pas la même conclusion que le dernier placement.
7. Le lecteur de retour refuse les champs incomplets, les indices invalides, les cadres non finis et un déplacement nul ou sans retour.
8. Une position ou un nombre de placements incohérents ne peut pas prouver que le lancement est prêt ; deux marques de sélection ne suffisent pas.
9. La première décision d'un nouveau niveau explique la réutilisation du lancement ; un autre pas, une autre silhouette ou un autre compteur de niveaux supprime cette phrase, et la preuve du niveau précédent reste liée au certificat.

Les tests de lecture du résultat refusent une observation initiale étrangère, un autre retour et un ordre de révision inversé. Le test du certificat vérifie qu'un état mutable ultérieur ne réécrit pas les faits préalables.

## Retour de la première revue chronologique, source aaba4cd8

Le reçu natif intermédiaire `aaba4cd8c5c9c4702faa8ff8f590f45b7850e6e5`, run `48466501535`, a permis la lecture de **57 actions et 171 champs**, avec comparaison à l'héritage et au résultat local proposé. Les constats suivants motivent une correction ultérieure ; ils ne sont pas crédités à ce SHA :

- A7 prépare le poteau orange avant le rouge, alors que le trajet modèle commence par le rouge : l'ordre de préparation diffère de l'ordre des virages. A14 prépare même le dernier virage du trajet en premier. Le certificat conservait déjà cet ordre exact dans `proof.route`, mais la phrase ne l'utilisait pas. La correction nomme maintenant le virage précédent, le premier virage ou la liaison finale vers l'ouverture, et rappelle la préparation avant lancement.
- Les premières décisions A7/A14/A23/A34/A45 ne rendaient pas explicite la réutilisation du lancement. La correction suivante énonce le niveau réussi et les conditions de même silhouette et de même pas.
- Les preuves affichées des sélections et placements (par exemple A2/A3/A7/A9/A14/A45) étaient des crops 5×5 étiquetés **Moving sprite**, représentant la pièce immobile. Le producteur fournit maintenant un `resolutionAnimation` sur les marques de sélection ou les positions source/destination du poteau. Le lancement initial conserve les deux positions de la silhouette sur sa vraie image transitoire.
- Le texte de résultat proposé pour la sélection répétait deux fois « at pixel » avec des fonctions différentes. Il indique maintenant directement que SIC peut déplacer la pièce sélectionnée vers sa destination.
- L'attente initiale vérifie séparément chaque poteau possible, sans demander implicitement que les deux réorientent la pièce ensemble.
- Le doublon des résultats dans le fichier `pairs` a été localisé **dans l'export de revue**, qui concaténait les candidats de résultat. Il ne prouve pas un doublon dans le viewer. Le coordinateur corrige l'export ; aucune modification de rendu commun n'est effectuée ici.

Les tests propres au lot incluent maintenant l'ordre du trajet distinct de l'ordre de placement, les crops de preuve et les deux positions d'un mouvement temporaire. Les 12 premiers tests de cette extension ont réussi dans un montage local isolé, avant l'ajout du treizième test sur les questions séparées. Le gel final doit exécuter l'ensemble et rejouer la source finale depuis L1.

## Validation encore nécessaire

L'exécuteur est devenu indisponible pendant la préparation. Les premiers changements ont été conservés sous forme de blobs GitHub pour l'intégration atomique par le coordinateur. Aucun test ni rejeu de la candidate n'est crédité avant le résultat du workflow.

**Prochaine action exacte :** committer les fichiers de la candidate sur la branche du lot, exécuter TypeScript et les deux tests MOTO sur ce SHA, puis rejouer MOTO en mode SIC depuis le niveau 1 avec les mêmes budgets. Comparer les 57 commandes/effets au reçu F. Relire les 57 actions dans l'ordre avec Why, Check et Observed séparés ; conserver dans les artefacts chaque phrase, les faits, les images et les liens. Ouvrir en premier L1 A1/A2/A3/A5/A6 et L6 A45/A57.

## Références de preuve

- `docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/MOTO.json`.
- `candidate-f-sampled-quality-ratings.json`, `perGame.MOTO`.
- `candidate-f-sampled-quality-legacy.json.gz`, clés `MOTO:L1:action:1` et `MOTO:L6:action:57`.
- Artefact F : `choice-rationale-lot-05-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA256 `bb142adbe30b741c015b3affb1e803cc4689a0d19368f44f2e01ba9a428bb283`.
- A1, détail : `candidate.jsonl.audit.jsonl`, offset 193316511, 151250 octets, SHA256 `36a6d52a392a7598a8f638ee2f46de98f21ff24b6ff89e914226ba2604a102fa`.
- A57, détail : même membre, offset 206339167, 677556 octets, SHA256 `8cb99cd8524765ec1f5a880d8a8dff2ec099e93a1325951dbe47518f102d74a4`.
