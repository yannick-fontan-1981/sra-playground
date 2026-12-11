# Prismes · Édition humaine ARC-3 sans texte

Le jeu commence directement au premier des six tableaux. Tout tient dans une image de 64 × 64 pixels, y compris les commandes, les animations et le trophée. Aucune légende, aucun chiffre, aucun bouton du navigateur à utiliser. Chaque geste consiste à indiquer un pixel du plateau avec ACTION6.

Pour produire le fichier autonome depuis la racine de la branche `experiment/sic-g03-r04-prismes-arc3-v3`, puis vérifier la version avec Node 24, exécuter ces deux commandes.

```sh
node experiments/sic-g03-r04/arc3-v3/offline.mjs > Prismes-ARC3-64x64.html
node experiments/sic-g03-r04/arc3-v3/test.mjs
```

Ouvrir le nouveau fichier `Prismes-ARC3-64x64.html` dans un navigateur. Il démarre à la taille native de 64 × 64 pixels CSS. Les quatre coins blancs entre les deux volets permettent de basculer entre cette taille et un agrandissement entier sans lissage. Ce geste conserve le puzzle et les lectures. Sur la vue du trophée, le même bouton se trouve en bas à gauche. Aucun serveur ni accès réseau nécessaire. La progression reste en mémoire dans la page.

## Comment le plateau enseigne le jeu

Au premier tableau, des coins blancs et une flèche attirent l’œil vers la fourche. L’impulsion suit le fil jusqu’au volet, puis revient au centre. Le tracé ne change qu’après le retour. Le viseur conserve un seul signe et un petit triangle rappelle de quel côté il vient. Lorsque les deux volets ont donné une lecture fiable, un chemin jaune indique celui qui attend la réponse. La seconde demande suit la première. On peut relire avant de répondre.

Au deuxième tableau, il faut parfois réutiliser la même commande. Les fils se croisent au troisième. Au quatrième, les formes changent. Les deux derniers introduisent un signal brouillé puis des lectures contradictoires montrées successivement. Une autre sonde donne des mesures fiables dans ces deux cas.

Une erreur de réponse montre la tentative, signale le refus en rouge puis rouvre le tableau. Un clic dans le vide ou sur une réponse inactive ne modifie ni les lectures ni les réponses. Chaque clic reçu avance néanmoins le compteur de transport. Les gestes pendant une animation sont ignorés. Aucun écran de défaite.

| Position | Commande dans la grille |
| --- | --- |
| Coins supérieurs | Recommencer le tableau, changer la vitesse |
| Six voyants | Revenir aux tableaux déjà terminés |
| Entre les volets | Agrandir ou revenir à la taille native |
| Milieu | Deux lecteurs de part et d’autre du viseur |
| Coins inférieurs | Revoir le dernier trajet, éclairer un fil |
| Bas, au centre | Choisir une forme, puis l’autre réponse lorsque le chemin se déplace |
| Sous le trophée | Repartir du premier tableau |

## Portée et vérifications du 11 décembre 2026

Le moteur JavaScript émet des matrices d’indices 0 à 15 suivant la [palette de référence ARC-AGI](https://github.com/arcprize/ARC-AGI/blob/f2e6fee26aba92243cf768a01c8e9f08b8579a31/arc_agi/rendering.py). Le canevas restitue ces matrices opaques à échelle entière sans lissage. Les images intermédiaires appartiennent au retour du geste, sans évolution autonome du puzzle. La dernière image reste affichée jusqu’au prochain geste.

Le corps de la page autonome contient exactement un canevas vide de texte. Le script se trouve dans l’en-tête. Une image PNG indexée sur 4 bits, produite par le même moteur, reproduit le premier écran en l’absence de JavaScript. Les interactions demandent un navigateur avec JavaScript actif.

- Source jouable poussée et relue à `aa9e2ba00471d8d55d42d3f69d996791943f729b`. Export reproduit à l’octet près depuis GitHub, 22 029 octets, SHA-256 `a1e02cb811962bf4c6da07b7049e77c11c7e0d76e8c03365d84153cb51f00dd0`.
- Clics réels dans QtWebEngine à 64 × 64, 390 × 844 et 800 × 600. Six tableaux terminés depuis L1, état final `WIN` puis redémarrage. Le parcours compte 4, 4, 4, 4, 5 et 5 gestes, soit 26 hors zoom et essais de reprise. Vérification du corps de page sans texte et sans autre élément visible.
- Comparaison entre le rendu de la fenêtre et les 4 096 valeurs RGBA du canevas. Aucun écart observé à l’ouverture, après activation du zoom ×6 et ×9 ni au retour à ×1. Le reste de la fenêtre est uni, couleur 4.
- Le test Node vérifie la projection publique V6, la palette complète de chacune des 1 788 images contrôlées dont 1 054 sur le parcours nominal, les 4 096 positions avant et après activation des réponses et les deux rangs d’erreur sur les six niveaux. Il décode aussi le PNG embarqué et compare sa palette et chacune de ses cases avec la grille du jeu.
- La facilité de découverte sans consignes reste à évaluer avec un nouveau joueur.

La version reprend [les six tableaux](../tableaux.mjs) et [les règles humaines](../humain-v2/logic.mjs). Les indices et les lectures libres changent les conditions du [contraste expérimental G03](../PROTOCOLE.md). Conserver ces niveaux en développement public. Aucune qualification de SIC, intégration à main ou publication sur le site.
