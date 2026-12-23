# HID-03 à HID-06 · Décider depuis les pixels

Ce volet reprend le découpage validé pour le pilote après le premier test autonome. Les lots de collecte de la [première version du plan](Plan-HID.md) gardent leur périmètre historique. Les journaux du dialogue, les références de solution et les annotations du banc expérimental ne sont pas des entrées du pilote.

## HID-03 · Raccorder le modèle au pilote

[Autonomous](../../src/gsa/autonomous.ts) interroge la [politique de déplacement](../../src/gsa/landing-policy.mjs) avant les sondages. Elle exige une action de clic disponible, une lecture cohérente des destinations proposées et un trajet complet dans le budget. Elle émet seulement le premier clic. Si elle s’abstient, les autres politiques peuvent proposer un geste. Un retour à une commande choisie par un autre mécanisme ne renforce pas le modèle.

## HID-04 · Reconnaître les mécanismes ensemble

Le [lecteur partagé](../../src/gsa/landing-reader.mjs) recherche une position de référence, des cases signalées de même portée et une destination encadrée. Il associe les motifs aux cases qui les portent, même si la parité de leurs dimensions diffère. La couleur du sol provient des bords uniformes disponibles. Une famille d’objets correspond aux témoins distants si leurs formes et effectifs conviennent. Après un succès corroboré, la forme des témoins peut permettre de reconnaître un exemplaire isolé.

Sur cette grille, distinguer les rails, les commandes bicolores, les objets et les autres groupes de motifs. Les rôles des cases à motif identique restent hypothétiques. Deux sites peuvent former un lien, être consommables ou être réutilisables. Les autres groupes peuvent être consommables ou réutilisables. Après un crédit, seuls les effets sur lesquels les modèles survivants s’accordent sont transférés. Leurs signatures utilisent les positions relatives des encres dans une case. Ces effets ordonnent les hypothèses sans exclure de rival.

## HID-05 · Simuler une trajectoire complète

Le [simulateur](../../src/gsa/composed-landings.mjs) distingue le clic de l’arrivée, conserve les objets restants, la phase des portes et les supports indisponibles. Il cherche en largeur le plus court chemin dans chaque modèle examiné. Le premier modèle compatible dans l’ordre de préférence qui fournit une route réalisable dans le budget donne la proposition. Il n’y a aucune garantie d’optimalité entre modèles. Le transfert conserve des régularités, jamais les chemins précédents.

## HID-06 · Comparer et réviser

Après l’action, chaque hypothèse est soumise au même clic. Comparer la position stabilisée, les invitations, les marques visibles, les portes, les supports et la légende. Écarter les mondes incompatibles. Recalculer le parcours depuis l’état survivant avant chaque décision. Quand aucune hypothèse ne résiste, abandonner ce modèle pour l’épisode. Au changement de niveau, le crédit du moteur fait foi, la prochaine image appartient à une nouvelle scène.

## Contrôle reproductible

Depuis la racine avec Node 24 et les ressources natives du dépôt, passer le code du jeu en argument au banc de contrôle. Le processus parent possède le jeu. Le processus de décision reçoit les pixels, les actions disponibles, le budget restant, le signal de crédit et la fin. Ses lectures sont limitées à la politique GSA et aux primitives d’observation. Les variantes transforment l’image et appliquent la transformation inverse au clic. La sortie JSON contient les prédictions, décisions, empreintes et modules chargés.

```powershell
node scripts/prepare-python.mjs
node scripts/hid/check-autonomy.mjs CAVA
node scripts/hid/check-autonomy.mjs CAVA combined
node --test tests/hid/landing-policy.test.mjs
```

Le banc accepte aussi `mirror`, `transpose` et `recolor`. La comparaison avec le mode intégré utilise `i16-solo.mjs` en configuration AN228c active, depuis le premier écran, avec les plafonds de campagne. Le banc isolé emploie un plafond uniforme de 80 clics par niveau.

| Contrôle | Résultat |
| --- | --- |
| Pilote intégré, état initial neuf | WIN, 7 + 12 + 17 + 12 + 15 + 20 clics |
| Politique seule, grille originale | Les 83 clics et les 83 empreintes des retours stabilisés concordent avec le pilote intégré. |
| Miroir, transposition, permutation des couleurs, transformation combinée | Quatre victoires en 83 clics chacune. |
| Grilles synthétiques | Deux pas de grille et un autre rapport de déplacement. Une hypothèse de transport réfutée change le chemin prévu. Un retour incompatible avec tous les modèles entraîne une abstention. |

Les essais de miroir ont servi à corriger la lecture de l’alignement et des bords. Ce sont des tests de régression sur le même jeu. Le modèle suppose encore des cases carrées régulièrement espacées, une seule famille de déplacements par scène, au plus trois groupes de motifs non attribués et deux phases de portes. Le [bilan HID-07](HID-07.md) mesure la portée de cette politique sur le catalogue.
