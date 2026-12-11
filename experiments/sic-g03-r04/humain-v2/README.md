# Prismes · Édition humaine V2

Depuis la racine de cette branche, lancer les deux commandes suivantes avec Node 24 puis ouvrir Prismes.html dans le navigateur. Aucun serveur ni paquet à installer.

```sh
node experiments/sic-g03-r04/humain-v2/test.mjs
node experiments/sic-g03-r04/humain-v2/offline.mjs > Prismes.html
```

## Jouer

Appuie sur la fourche. Le point lumineux monte jusqu’au volet, revient par le fil et révèle **un signe** dans la loupe. Les fils changent de position après cette lecture. La coche au-dessus du fil garde la trace du côté découvert. Lis l’autre côté. Selon le branchement, tu peux avoir besoin de la fourche une seconde fois.

Les lectures sont libres. Les clics dans le décor et sur les boutons inactifs sont ignorés. Une fois les deux signes lus, réponds d’abord pour la gauche, puis pour la droite. Si tu hésites, tu peux refaire une lecture ou revoir son trajet, même après avoir répondu pour la gauche. Une erreur de réponse relance automatiquement le niveau après une courte explication. Les autres niveaux débloqués restent accessibles.

La fourche et la sonde se commandent directement sur le plateau, ou avec 1 et 2 de gauche à droite. Q et S sélectionnent les deux options de réponse. H donne un indice, R rejoue le dernier trajet. Le bouton à deux triangles réduit les mouvements et raccourcit les lectures. Le navigateur peut conserver localement le niveau choisi, les niveaux ouverts et le réglage des animations.

## Ce qui change par rapport au banc

Les six configurations de [tableaux.mjs](../tableaux.mjs) restent communes. Le premier niveau apprend le mécanisme sur le vrai circuit, sans imposer l’étalonnage de trois gestes à chaque niveau. Le cinquième montre un signal brouillé. Sur le sixième, le conflit se manifeste par deux signes successifs au même endroit. Dans les deux cas la sonde indépendante lit chaque côté séparément. Elle se déplace après chaque mesure.

Le jeu humain autorise des relectures sans plafond, montre le trajet, confirme le côté lu et recueille deux réponses successives. Ces aides modifient l’information et le coût. Les garanties du [protocole de développement G03](../PROTOCOLE.md) restent propres à la version figée, qui demeure inchangée. Aucune mesure de SIC.

## Contrôles du 11 décembre 2026

Version exécutée `8b4fcd6b2f969d8e6638f98c5ead08c4015d799c`, HTML autonome de 35 230 octets, SHA-256 `5f31a18b2080d4b60dc8e7a98992890c141cca3f4feee2432cdc4a8ffc34111b`. Export reproduit à l’octet près après réextraction du code distant.

- Node 24.24.0 vérifie les 34 états mécaniques accessibles hors victoire sur les six niveaux, les deux lectures et les deux réponses à chaque étape, les entrées invalides et une série de 100 lectures inutiles par niveau.
- Les clics réels dans QtWebEngine 5.15.2, Chromium 83, ont permis de résoudre les six niveaux à 800 × 600 et à 390 × 844. Parcours sans erreur depuis le premier niveau, respectivement 4, 4, 4, 4, 5 et 5 gestes, soit 26 au total hors navigation. Il n’y a plus de plafond.
- Essais distincts sur les deux tailles pour les clics hors cible, l’erreur à la première ou à la deuxième réponse, la reprise automatique, les lectures répétées, le maintien de la première réponse pendant la relecture, les indices, la réduction des mouvements et l’interruption d’une animation par le bouton de reprise.
