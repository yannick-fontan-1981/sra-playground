# HDLE — Handle

Jeu expérimental original de Yannick Fontan. Cette intégration suit la [spécification commune du Playground](../../../docs/creation-jeux-arc-agi-3.md).

## Provenance et périmètre

Le moteur, le rendu, la progression et les huit salles sont repris de **Handle HDLE v4**, source `a65d90ae1cf5fda59fa27d58e6dd51e8f2d3d0e3`, publiée le 14 décembre 2026 sur le [site autonome](https://handle-hdle.yannick-fontan.chatgpt.site).

`engine.mjs`, `render.mjs` et `campaign.mjs` remplacent uniquement les enveloppes globales/CommonJS par des imports et exports ESM. Les règles physiques et les transitions de cette version restent identiques. `levels.mjs` conserve les données physiques des huit salles et retire les descriptions, métadonnées éditoriales et parcours de solution. Le backend ne transmet ni coordonnées d'entités cachées, ni explications du moteur, ni solution.

L'identifiant du catalogue est `HDLE`, dans la catégorie **Experimental**. Le jeu est une expérience indépendante au format d'observation ARC-AGI-3 ; il ne constitue pas un environnement officiellement enregistré auprès d'ARC Prize.

## Image et commandes

L'observation contient une grille de 64 × 64 indices dans la palette ARC à seize couleurs. Le plateau a 12 × 12 cases de 5 × 5 pixels ; son origine est `(2,1)`. Le centre de la case `(x,y)` est `(4 + 5x, 3 + 5y)`. Il ne contient ni texte, ni boutons. La bande passive de la ligne 62 indique la salle active et les salles achevées. Les commandes générales du Playground restent hors de l'image.

| Action | Effet |
| --- | --- |
| ACTION1 / ACTION2 / ACTION3 / ACTION4 | Haut / bas / gauche / droite |
| ACTION5 | Activer tous les mécanismes simultanément |
| ACTION6 | Sélectionner un acteur aux coordonnées natives ; un second clic sur l'acteur sélectionné touchant une poignée alterne lâcher/reprendre |
| ACTION7 | Annuler le dernier changement effectif dans la salle courante |
| Reset | Recommencer la salle courante et garder les crédits des salles précédentes |
| Restart | Recommencer la campagne au niveau 1, sans crédit antérieur |

Les actions valides sans effet comptent comme des actions soumises. Les entrées invalides sont rejetées avant de modifier la partie. L'annulation ne diminue pas le nombre d'actions et ne traverse pas une frontière de salle.

## Physique

Les poignées permettent de pousser vers la caisse, de tirer à l'opposé ou de traîner dans les deux directions perpendiculaires à leur côté. Un acteur saisit automatiquement une poignée sur sa case ; sélectionner un autre acteur conserve cette prise. Une caisse verte demande un acteur, une bleue deux, une brune trois : tous les porteurs comptés doivent tenir des poignées compatibles avec la même direction. La caisse et ses porteurs compatibles se déplacent d'une case dans une transaction unique.

Les corps des caisses et les acteurs doivent rester sur du sol libre. Les poignées peuvent couvrir le vide mais pas le corps d'une autre caisse, ni dépasser le plateau. Le contrôle est réciproque lorsqu'un corps se déplace dans une poignée existante. Deux poignées peuvent partager une case ; une commande qui déplacerait deux caisses depuis le même acteur est ambiguë et bloquée.

Si une caisse ne peut pas suivre, l'acteur sélectionné peut quitter la poignée latéralement vers une case libre. Seul cet acteur bouge ; la caisse et ses autres porteurs restent en place. Une sortie dans le vide ou une case occupée demeure impossible. La caisse bloquée clignote.

Une station de rotation tourne toutes les poignées de 90° dans le sens horaire. Une station de poignée ajoute ou remplace la poignée du côté marqué. ACTION5 évalue toutes les transformations ensemble : toute collision rejette la transaction entière. Les mécanismes inversent leurs pixels blancs et violets pendant l'image de flash. Leur marque blanche reste visible lorsqu'une caisse les couvre.

Chaque caisse située sur une cible de sa couleur porte un carré blanc central de **3 × 3 pixels**. Cette marque disparaît dès qu'elle quitte la cible. Les cibles de même couleur sont interchangeables.

## Progression et entraînement

Un chargement normal commence au niveau 1 et passe automatiquement à la salle suivante lorsque toutes les cibles sont occupées par la bonne couleur. Le moteur attribue le crédit et produit la dernière image de la salle puis l'image initiale de la suivante dans le même appel. Après la huitième salle, l'état devient `WIN` et les actions de jeu restent sans effet jusqu'à une reprise.

`selectLevel` ou un chargement avec un niveau explicite supérieur à 1 ouvre une salle d'entraînement indépendante : aucune salle antérieure n'est créditée et la réussite de cette seule salle produit `WIN`. Un chargement avec `level=1` démarre la campagne complète, comme un chargement sans niveau, car le lecteur ajoute ce paramètre au lien normal : recharger la page ne doit pas transformer la campagne en salle unique. La liste des huit salles reste disponible. Restart rétablit la campagne complète ; Reset reprend la salle d'entraînement courante.

Le jeu n'a pas de limite de coups, de chronomètre ou d'échec automatique. L'état actif est `NOT_FINISHED`. Le joueur peut recommencer ou annuler ses changements dans la salle lorsqu'il se bloque.

## Images intermédiaires

Le backend émet `framesOnly: true`. `frames` contient les images natives, `frameDurationsMs` donne **160 ms** à chaque image intermédiaire et **0 ms** à la dernière ; `frame` est exactement cette dernière image stable. Un flash de mécanisme, un blocage ou une sortie latérale est déjà produit par la campagne native. Les animations ne consomment aucune commande et aucun minuteur de l'interface ne modifie le jeu.

## Salles v4 conservées

1. **First shifts** : carte corrigée fournie par Yannick, quatre caisses et deux acteurs.
2. **Turn and reshape** : rotation et ajout de poignées.
3. **Two hands, three hands** : coordination à deux et trois porteurs.
4. **Swept space** : dégagement des poignées et transformations simultanées.
5. **Reverse traffic** : retours des caisses bleues et sorties des acteurs après livraison.
6. **The return route** : stockage temporaire, détour et retour.
7. **Crossed priorities** : station de traction vers le bas remontée de `(6,2)` à `(6,1)`, évitant la superposition avec la prise de la caisse brune.
8. **The service circuit** : trois bleues, deux vertes, une brune et treize mécanismes ; préparation dans les ateliers, allers-retours et passages à garder ouverts avant les dernières livraisons.

## Vérification de cette intégration

Conformément à la consigne de Yannick, l'ajout d'un nouveau jeu n'impose pas de campagne de tests, de rejeux ou de qualification SIC avant fusion et publication. La livraison vérifie seulement la compilation, l'inscription au catalogue Experimental et le chargement manuel de l'intégration. Les vérifications historiques de HDLE v4 ne sont pas relancées et ne sont pas présentées comme une nouvelle campagne SRA.

Empreintes SHA-256 des sources autonomes avant adaptation ESM :

| Fichier original | SHA-256 |
| --- | --- |
| `engine.js` | `cfff3fe58b023c828916c15a28c78df7847d4cde77bad20544a778d274b215e9` |
| `render.js` | `3d8b8e9279a433f0860f66b3fef3622910043ccba196a38812d42396cae39290` |
| `campaign.js` | `022c353ef9569908f374709773282b6d1accb545011bd99114919bce2189eea2` |
| `levels.js` | `aa3239e5d2e071c982eba6dcf511f98387f9da8a286ec081ffbc7ef8f19fe657` |
