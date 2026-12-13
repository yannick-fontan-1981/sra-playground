# Les Relais (RLAI) et La Réserve (RSRV)

Ces deux jeux expérimentaux ont été conçus ensemble pour tester une décision commune sur deux lois de transformation. Leur proximité est intentionnelle et limite la portée des conclusions sur la nouveauté des environnements. Voir la [référence de création](../../../docs/creation-jeux-arc-agi-3.md) et le [protocole de comparaison RS-05E](../../../docs/diagnostics/sic-raisonnement-symbolique/rs05e/PROTOCOLE.md).

## Actions et effets

Chaque niveau présente huit cartes à usage unique. Une action ACTION6 sur une moitié ou l’autre active toute la carte. Cliquer ailleurs ou sur un emplacement déjà vidé laisse la grille et les charges intactes. Les deux colonnes de chaque carte prédisent deux effets possibles. Le côté actif est fixé pour toutes les cartes du niveau par la configuration déterministe du plateau.

Un clic utile vide une case de la réserve de charges. Dans Les Relais, un carré change l’état du relais de même couleur. Deux carrés de la même couleur s’annulent. Dans La Réserve, chaque carré ajoute une unité à la cuve correspondante. Une unité supplémentaire après remplissage la vide. Les cuves ont respectivement deux, deux et trois emplacements.

Le premier plateau montre des effets identiques de part et d’autre. Dès que deux effets seraient distinguables, l’effet effectivement produit éclaire la moitié correspondante de la carte jouée. Une marque reste sur la même moitié des cartes disponibles. Si les effets coïncident, la grille ne donne aucune information nouvelle sur le côté. Annuler restaure aussi l’état des marques.

## Crédit et reprise

La réussite exige que toutes les cibles soient remplies simultanément. Elle prime sur l’épuisement des charges au même geste. Le jeu remplit un segment de progression puis une onde traverse la grille et dévoile le plateau suivant. Le nouveau plateau repart sans marque. Après le sixième crédit, le dernier plateau rempli demeure visible, bordé des couleurs des cibles. Le moteur renvoie `WIN`.

Une défaite produit une impulsion rouge. En campagne RLAI, les cartes et les charges reviennent dans la même réponse, sans intervention de l’interface. Le niveau et les crédits antérieurs restent acquis. L’historique du niveau est vidé. La partie reprend en `NOT_FINISHED`. En campagne RSRV, l’épuisement reste terminal en `GAME_OVER`. En laboratoire, une salle isolée mesure une seule tentative et conserve le verdict de défaite pour les deux jeux.

Le [moteur](backend.ts) orchestre les [règles](round.ts), le [rendu](draw.ts) et les [séquences d’images](animation.ts). Les [tests des transitions](../../../tests/signal-feedback.test.ts) s’exécutent sans navigateur avec Node 24.

```powershell
node --test tests/signal-feedback.test.ts tests/sic-conditional-choice.test.ts
```
