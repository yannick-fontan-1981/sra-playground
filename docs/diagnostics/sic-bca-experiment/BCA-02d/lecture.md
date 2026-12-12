# Reconnaître une possibilité avant l'envoi

[Veille](veille.mjs) reçoit une grille, un point réellement essayé puis son retour. [Relecture en flux](archives.mjs) garde une empreinte de la prévision complète avant le retour, les candidats, les motifs d'abstention, les faits de 02c et le geste historique. Dans [le reçu](archives.json), chercher un événement dans `histories[files[i].key].events`, puis suivre `plan` et `rivals` dans la même histoire. Les empreintes servent à l'audit et à la déduplication. La décision n'utilise aucun index de partie.

Une enceinte isolée du sujet et de son échantillon reste disponible sur le reçu. Essayer son centre est une hypothèse de retour. La première confirmation sur le reçu de la goutte autorise à tester la même apparence pour le soleil. Au pupitre, le calcul retire aussi les régions des lecteurs. Il retrouve le même rectangle central sur trois pupitres. Son contenu est d'abord constant, puis modifié entre les deux retours. Le changement persiste comme indice tant que la région reste dans cet état. L'observateur ignore si le dispositif sera actif.

| Avant | Conseil au centre | Envoi historique et conséquence |
| --- | --- | --- |
| A2 | Essayer (31,55), hors de la mesure | (31,28) inerte. Le premier retour est A5 (36,58). |
| A6 | Lire (52,51). Un second sujet reste exposé à un changement de question. | (52,48) produit effectivement le soleil. |
| A7 | Essayer à nouveau (31,55) sur ce reçu | (19,7) inerte. Retour en A8 (31,51). |
| A9 | Essayer (31,52). Les deux attributions sont conservées. | (31,36) inerte. L'ouverture historique attend A52. |
| A53 | Suspendre le dépôt. Sous reproduction directe, (16,39) en A, (47,39) en B. | Deux gestes inertes puis la gauche à A55, gagnante seulement en A. |

À A9, retirer uniquement le changement local produit une abstention. Demander à éprouver la rivalité entre motif stable et variation après une autre visite propose une relecture de la goutte. C'est une condition de décision distincte. Le calcul de base accepte d'essayer l'accès une fois les valeurs attribuées et le changement détecté. Il ne reconnaît ni la loi du verrou ni la convention de réponse.

## Échec du contour strict

Sur chacune des quatre archives, deux histoires visuelles distinctes, trois gestes à effet restent sans attribution préalable avec les seules boîtes strictes. A21 (31,62) et A52 (31,61) tombent sur un relief extérieur. A55 (16,29) tombe au-dessus de l'échantillon mais dans le choix. La proposition au centre est évaluée indépendamment de cette lacune. À contrôler ensuite, extension de la zone prédite et coût en faux positifs.

## Du centre au point envoyé

Après [le premier essai](https://github.com/yannick-fontan-1981/sra-playground/commit/bca0e5ec22c9524d4cfdc38ba29e7a86322e125a), on conserve deux attributions dans le journal. `strict` n'utilise que le premier contour. `kind` inclut un relief qui recoupe le bord sur la même largeur ou hauteur. Pour un choix, il part du cadre extérieur qui enveloppe ce motif sans recouvrir les autres. Les centres proposés sont inchangés.

Le [contrôle spatial](contacts.mjs) compare pour chaque grille distincte les 4 096 points au modèle de transitions contrôlé en 02. Il ne juge que retour, ouverture et soumission. Sur les trois reçus, 156 contacts actifs étaient manqués. Sur le pupitre prêt, 32. Sur la banque, 678. Avec l'extension, **0 oubli sur 2 780 points actifs**. Les deux pupitres verrouillés conservent 256 points candidats inactifs chacun. Ils ne donnent pas lieu à une recommandation d'ouverture. [Détail des sept vues](contacts.json).

Dans chaque archive, 22 gestes à effet sont attribués avant envoi, les 33 inertes restent hors de ces commandes. Pour le même point (31,61), l'observateur prévoit un possible retour du reçu à A51, puis un possible accès à A52. A55 est désormais reconnu comme dépôt possible. Cette prédiction ne décide pas si le geste gagne. Les coordonnées au bord sont évaluées sur un jeu déjà connu, après constat des trois lacunes. Le modèle de contact ne s'étend pas automatiquement à d'autres interfaces.
