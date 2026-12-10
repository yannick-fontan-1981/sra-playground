# PIPE — lot 4, reprise et preuves

## État sauvegardé

Base de travail : `966661d1a2537918c5bb9be20f980efafdabd2ef` (main, PR #318).
Branche de livraison : `codex/sic-clarity-lot-4`.
Cette note accompagne le commit qui contient les producteurs ci-dessous ; le SHA d’exécution est à prendre dans le reçu de validation de ce commit, pas dans la source F.

**Statut initial : corrections préparées ; tests et rejeu à exécuter dans GitHub Actions.**
L’environnement local est passé hors ligne pendant le checkout. Aucun test ni nouveau parcours natif n’est déclaré réussi dans cette note.
Le parent doit mettre à jour ce paragraphe avec le SHA, le run et les résultats vérifiés après validation.

## Preuves déjà relues avant toute relance

Source F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
La note reste **1,5/5 provisoire**, sur **3 actions relues parmi 84** et **3 variantes parmi 39** :
`PIPE:L1:action:1`, `PIPE:L5:action:50`, `PIPE:L6:action:84`.
Empreinte des échantillons : `7def373d50f6b567635b984f35476d3739afff9914ff975229a704d492536872`.

Sources relues :
- `docs/diagnostics/sic-choice-rationale-109/candidate-f-explainability.md`, section PIPE ;
- `candidate-f-sampled-quality-review.md`, section PIPE ;
- `candidate-f-sampled-quality-review.json`, entrée PIPE ;
- `src/sic/radial-connection.ts`, `choice-family-rationales.ts`, `choice-rationale.ts` ;
- `src/logos-engine/v6-radial-port-observation.ts` et `src/sic/resolution-reasoning.ts`.

Les trois anciens Why, Check et Observed ont été comparés séparément. Les 81 autres actions n’ont pas encore reçu une nouvelle revue éditoriale. Aucun parcours intégral n’est attribué à cette lecture par échantillons.

## Défauts et corrections propres à PIPE

1. Le Why F concatène les ouvertures actuelles, cibles et prédites dans une phrase avec de nombreux « and ». Le nouveau producteur utilise des phrases séparées : geste immédiat, état visible ou projeté, effet mesuré, lien avec l’orientation cible, priorité réelle du balayage.
2. L’ancien repère était un pixel présenté en ligne/colonne. Le nouveau Why distingue la position de la tuile dans la grille de la position du clic en pixels. Ces deux repères viennent de la même cellule observée.
3. Le critère « première tuile du balayage qui doit tourner » avait disparu. Le certificat conserve `selectedCell`, `unmatchedCells` et `scanOrder`. Il n’énonce cette priorité que si la tuile est effectivement le premier écart.
4. Les Check composés manquaient. Le premier test expose séparément les ouvertures prédites après un quart de tour horaire ou antihoraire. Si ces deux retours sont indiscernables, le Check laisse le sens inconnu. Après mesure, le Check demande l’orientation suivante et la conservation des autres tuiles.
5. Un tour intermédiaire est distingué du tour qui atteint la cible et du dernier raccord de tout le plateau. Le nombre de clics encore requis est calculé à partir de l’orientation courante, de la cible et du sens réellement mesuré.
6. La raison connue cite `rotationProofRef`, fourni par le premier retour qui a réellement départagé les deux quarts de tour possibles. Elle ne rebaptise pas l’observation actuelle en mesure de rotation. Un témoin absent ou non cité ferme ce nouveau canal.
7. Les régions voisines du panneau de situation sont maintenant les véritables voisins orthogonaux de la tuile, au lieu des trois premières autres tuiles du tableau.
8. `resolutionObservation` conserve les ouvertures avant/après, les autres tuiles, les quarts de tour compatibles, la connectivité réellement lue et l’index de la frame gagnante. Le dispatch commun de l’Observed n’est pas changé.

### Pourquoi le Check peut demander de préserver les autres tuiles

Dans `returnedTurn`, la garde native relit toutes les tuiles avec `radialAtGeometry` et rejette le retour si une tuile hors de la cellule cliquée a changé d’ouvertures. Ce détail vient donc du contrôle réellement exécuté. L’ancien Observed le conservait déjà. Il n’est pas déduit de la seule disposition projetée.

### Pourquoi le témoin de rotation est séparé de l’observation courante

`record` retient `rotationProofRef` lorsque `local.turn` est encore inconnu et que le retour distingue un seul quart de tour. Les rotations suivantes gardent ce témoin, même lorsqu’une tuile symétrique donne un retour compatible avec les deux sens. Le témoin est ajouté explicitement aux preuves de la proposition, au-delà de la fenêtre des derniers retours. La valeur `evidence[0]` désigne seulement l’observation actuelle : elle peut suivre une autre famille. Un test exécute la découverte, cinq tours symétriques puis une observation après l’action d’une autre famille ; la proposition doit encore citer le premier retour discriminant. Un ancien snapshot sans ce témoin garde la nouvelle raison absente plutôt que d’inventer une preuve.

## Comparaisons exactes F conservées

### L1, action globale 1

**Why hérité :**
> The tile at row 29, column 17 opens up, right. The connected layout needs openings facing right, down here. This is the first tile in the scan that needs to turn. The click tests which quarter-turn the control applies.

**Why F :**
> The tile at pixel (17, 29) has the upward opening and the rightward opening and the connected layout requires the rightward opening and the downward opening at pixel (17, 29) and Click at pixel (17, 29) can test the unmeasured rotation.

**Check hérité :**
> A clockwise quarter-turn gives openings facing right, down. A counterclockwise turn gives openings facing up, left. Compare these with the returned tile.

**Check F :** absent.

**Observed hérité :**
> The selected tile turned clockwise by a quarter-turn. The other tiles kept their openings.

**Observed F :**
> 113 pixels changed. The return supported the prediction after Click.

**Correction proposée :** commencer par le test sur la tuile localisée dans la grille ; conserver les ouvertures actuelles et cibles ; annoncer la première tuile non alignée du balayage ; composer les deux retours possibles dans Check. L’ancien Observed reste nécessaire jusqu’au raccord commun des faits mesurés.

### L5, action globale 50

**Why hérité :**
> The tile at row 29, column 43 opens up, right, down. It is the first tile in the scan that still needs to turn for the planned layout, which needs openings facing right, down, left here. This click should put the tile in its planned orientation.

**Why F :**
> The return of action 49 supported the prediction. The projected tile at pixel (43, 29) has the upward opening and the rightward opening and the downward opening and the connected layout requires the rightward opening and the downward opening and the leftward opening at pixel (43, 29) and the clockwise turn can supply the rightward opening and the downward opening and the leftward opening.

**Check hérité :**
> Check for openings facing right, down, left on the tile that turns.

**Check F :** absent.

**Observed hérité :**
> The selected tile turned clockwise by a quarter-turn. The other tiles kept their openings.

**Observed F :**
> 122 pixels changed. The return supported the prediction after Click.

**Correction proposée :** distinguer le geste présent, l’état projeté par le préfixe gardé et la mesure antérieure qui établit le sens horaire. Le Check doit demander les trois ouvertures réellement prédites. La référence à l’action 49 ne doit être utilisée pour la mesure que si le reçu natif la justifie ; le nouveau champ `rotationProofRef` permet ce contrôle.

### L6, action globale 84

**Why hérité :**
> The tile at row 49, column 43 still opens up. One measured clockwise turn should bring its openings to right and connect every tile.

**Why F :**
> The tile at pixel (43, 49) has the upward opening and the connected layout requires the rightward opening at pixel (43, 49) and the clockwise turn can supply the rightward opening and the projected arrangement connects all 25 tiles.

**Check hérité :**
> Check for openings facing right on the tile that turns.

**Check F :** absent.

**Observed hérité :**
> The winning animation shows every tile in the projected orientation, with each opening joined to a neighboring opening. The game recorded another completed level.

**Observed F :**
> SIC completed level 6.

**Correction proposée :** garder le raccord de toutes les tuiles au conditionnel avant le clic ; contrôler localement l’ouverture à droite ; après retour, garder la frame qui montre les raccords et les faits de connectivité, sans réduire le résultat à la seule complétion officielle.

## Validation prévue

```bash
node --test tests/sic-choice-radial-rationale.test.ts tests/sic-radial-explanation-return.test.ts tests/sic-radial-rotation-proof.test.ts
npm run typecheck
```

Les **9 tests de raison/attente** vérifient la localisation, les deux rotations possibles, l’ambiguïté symétrique, la vraie preuve antérieure, la continuation projetée, une orientation intermédiaire, le dernier raccord, le déplacement des repères et le refus d’un futur témoin.
Les **7 tests de faits de retour** vérifient un tour horaire, sa contradiction, une modification de voisin, un tour indiscernable, une frame de raccord, une autre géométrie/palette et une tuile illisible.

Le test natif supplémentaire de rétention fait passer un coude discriminant puis cinq rotations symétriques par la garde et le record de la famille, fait sortir le premier témoin de la fenêtre récente, ajoute une observation après une autre famille, puis vérifie la nouvelle proposition. Le même snapshot privé du témoin conserve les commandes et ferme le nouveau Why.

Ce sont des contrôles locaux du producteur. Ils ne remplacent ni le rejeu natif depuis L1 ni la revue humaine des 84 actions.

## Intégration commune proposée : Observed

Le consommateur `resolution-reasoning.ts` devra lire `sic.radial-return.v1` uniquement si les références avant/après correspondent au reçu natif.
Il devra composer séparément :
- le changement d’ouvertures de la tuile localisée ;
- le sens établi lorsque le retour le distingue réellement, ou sa compatibilité avec la mesure antérieure lorsque la tuile est symétrique ;
- la conservation ou la modification des autres tuiles ;
- la connectivité finale seulement sur la frame retenue, avec `connectedTileCount === tileCount` et `everyOpeningPaired === true`.

Tests communs proposés : refus d’une observation étrangère ou future ; refus d’une simple prédiction réétiquetée comme retour ; tour antihoraire contradictoire ; voisin modifié malgré rotation locale conforme ; orientations symétriques ; complétion officielle sans frame raccordée ; frame réelle montrant le dernier raccord.
**Aucune admission blanche n’est accordée à ce canal par la présente correction.**

Le nom grammatical d’un balayage « row-then-column » reste à proposer à l’intégration commune si le lecteur a besoin de cet ordre précis. Le producteur propre conserve déjà l’ordre exact dans ses faits, sans utiliser le terme commun `boardOrder`, qui signifie actuellement « column-then-row order ».

## Prochaine action exacte

1. Figer le SHA du commit qui contient ces producteurs et ces tests.
2. Exécuter les tests ciblés puis rejouer PIPE depuis L1 sur ce SHA, un worker, mêmes plafonds que F.
3. Comparer commandes et retours publics aux reçus F ; garder les journaux et empreintes dans l’artefact.
4. Lire les 84 actions dans l’ordre et comparer chaque Why/Check/Observed à l’anglais hérité de la même action. Vérifier particulièrement L1 A1→A2, L5 A49→A50, L6 A83→A84.
5. Ouvrir ces actions dans le viewer avec leurs images et liens. Remplir une revue indépendante par champ ; ne changer la note /5 que pour le périmètre effectivement relu.
6. Rapprocher les cas Observed avec l’intégration commune et conserver orange tout champ dont le nouveau texte perd un détail utile.
