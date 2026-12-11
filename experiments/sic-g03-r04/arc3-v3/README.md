# Prismes · Édition humaine ARC-3 sans texte

Le jeu commence directement au premier des six tableaux. Tout tient dans une image de 64 × 64 pixels, y compris les commandes, les animations et le trophée. Aucune légende, aucun chiffre, aucun bouton du navigateur à utiliser. Chaque geste consiste à indiquer un pixel du plateau avec ACTION6.

Pour produire le fichier autonome depuis la racine de la branche `experiment/sic-g03-r04-prismes-arc3-v3`, puis vérifier la version avec Node 24, exécuter ces deux commandes.

```sh
node experiments/sic-g03-r04/arc3-v3/offline.mjs > Prismes.html
node experiments/sic-g03-r04/arc3-v3/test.mjs
```

Ouvrir le fichier dans un navigateur. Aucun serveur ni accès réseau nécessaire. La progression reste en mémoire dans la page.

## Comment le plateau enseigne le jeu

Au premier tableau, des coins blancs et une flèche attirent l’œil vers la fourche. L’impulsion suit le fil jusqu’au volet, puis revient au centre. Le tracé ne change qu’après le retour. Le viseur conserve un seul signe et un petit triangle rappelle de quel côté il vient. Lorsque les deux volets ont donné une lecture fiable, un chemin jaune indique celui qui attend la réponse. La seconde demande suit la première. On peut relire avant de répondre.

Au deuxième tableau, il faut parfois réutiliser la même commande. Les fils se croisent au troisième. Au quatrième, les formes changent. Les deux derniers introduisent un signal brouillé puis des lectures contradictoires montrées successivement. Une autre sonde donne des mesures fiables dans ces deux cas.

Une erreur de réponse montre la tentative, signale le refus en rouge puis rouvre le tableau. Un clic dans le vide ou sur une réponse inactive ne modifie ni les lectures ni les réponses. Chaque clic reçu avance néanmoins le compteur de transport. Les gestes pendant une animation sont ignorés. Aucun écran de défaite.

| Position | Commande dans la grille |
| --- | --- |
| Coins supérieurs | Recommencer le tableau, changer la vitesse |
| Six voyants | Revenir aux tableaux déjà terminés |
| Milieu | Deux lecteurs de part et d’autre du viseur |
| Coins inférieurs | Revoir le dernier trajet, éclairer un fil |
| Bas, au centre | Choisir une forme, puis l’autre réponse lorsque le chemin se déplace |
| Sous le trophée | Repartir du premier tableau |

## Portée et vérifications du 11 décembre 2026

Le moteur JavaScript émet des matrices d’indices 0 à 15 suivant la [palette de référence ARC-AGI](https://github.com/arcprize/ARC-AGI/blob/f2e6fee26aba92243cf768a01c8e9f08b8579a31/arc_agi/rendering.py). Le canevas restitue ces matrices opaques à échelle entière sans lissage. Les images intermédiaires appartiennent au retour du geste, sans évolution autonome du puzzle. La dernière image reste affichée jusqu’au prochain geste.

- Source jouable poussée et relue à `78f2fe199da0fbd5a8c22bff4f97d42460c65fb4`. Export reproduit à l’octet près depuis GitHub, 20 453 octets, SHA-256 `0a4bf0f3697d6066f85cb7996f65f2317655181dccef191b4f682bed833361e0`.
- Clics réels dans QtWebEngine à 800 × 600 et 390 × 844. Dans les deux fenêtres, un seul canevas visible, aucun texte, six tableaux terminés depuis L1, état final `WIN`. Le parcours sans erreur compte 4, 4, 4, 4, 5 et 5 gestes, soit 26. Les essais d’erreur et de clics neutres sont séparés de ce compte.
- Le test Node vérifie la projection publique et sa validation par les fonctions V6 du dépôt. Il contrôle 1 054 images sur le parcours nominal et 1 787 au total avec les autres essais. Il vérifie les 4 096 positions avant et après activation des réponses, les deux rangs d’erreur sur chacun des six tableaux, les relectures et la vitesse.
- Ces tests établissent la conformité de l’affichage et la possibilité de jouer. La facilité de découverte sans consignes reste à évaluer avec un nouveau joueur.

La version reprend [les six tableaux](../tableaux.mjs) et [les règles humaines](../humain-v2/logic.mjs). Les indices et les lectures libres changent les conditions du [contraste expérimental G03](../PROTOCOLE.md). Conserver ces niveaux en développement public. Aucune qualification de SIC, intégration à main ou publication sur le site.
