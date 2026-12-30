# Créer un jeu au format ARC-AGI-3 dans SRA Playground

Ce document est la référence de travail du Playground. Les jeux publiés ici restent des expériences indépendantes. Seul ARC Prize définit le format officiel et sélectionne les environnements de son évaluation.

## 1. Références officielles

- [Rapport technique ARC-AGI-3, § 2.3, page 6](https://arcprize.org/media/ARC_AGI_3_Technical_Report.pdf#page=6). Chaque action produit une ou plusieurs images. Le monde attend l’action suivante dans un état stable. La grille mesure 64 × 64 cellules, avec 16 couleurs possibles.
- [Même rapport, § 3.4, page 8](https://arcprize.org/media/ARC_AGI_3_Technical_Report.pdf#page=8). Le joueur s’appuie sur la perception des objets, de l’espace, des transformations et de leurs effets. La grille se passe de langage, de lettres, de chiffres, de pictogrammes figuratifs et de conventions culturelles. Le premier niveau enseigne le geste par ses effets. La difficulté progresse en combinant plusieurs mécanismes. Le rapport décrit des environnements originaux, à identifiant de quatre caractères, d’au moins six niveaux, conçus pour être résolus par des humains.
- [Présentation officielle et principes de conception](https://arcprize.org/arc-agi/3).

## 2. Contrat du Playground

Pour chaque nouveau jeu, fixer les règles ci-dessous dans sa fiche avant de construire les niveaux. Les noms de champs et les choix d’intégration sont propres au Playground.

### Ce que voit le joueur

- Aucun texte de jeu. Pas de consigne, mot, nombre, flèche typographique, croix de refus, légende, infobulle, tutoriel rédigé ou bandeau de victoire sur le plateau. Ne pas dessiner une police en pixels pour contourner la règle.
- Rendre les actions, les changements, le budget et le résultat perceptibles dans les images. Une couleur doit être interprétable par ses relations et les transformations observées. Un flash de couleur accompagne une transformation visible, par exemple le retour des pièces et la recharge des emplacements.
- Un élément qui ressemble à une commande ou à un indicateur doit avoir une fonction vérifiable. Supprimer les faux indices. Dans un jeu à information partielle, garder les hypothèses visuellement indiscernables tant que l’expérience ne les départage pas.
- Les commandes générales du site, les noms du catalogue, les libellés accessibles et l’inspection du raisonnement restent hors du plateau. Ils ne doivent pas fournir la solution ou le mode d’emploi du jeu.

### Ce que produit le moteur

- Définir le sous-ensemble d’actions, la sémantique d’un clic, les coups sans effet, les conditions de victoire, d’échec, d’annulation et de reprise. Décrire les priorités lorsque plusieurs conditions arrivent sur le même geste.
- Un appel au moteur résout toute l’action. Fournir dans `frames` le retour visuel, les images intermédiaires et l’image stable, dans `frameDurationsMs` leurs durées et dans `frame` la dernière grille. Le dernier délai vaut zéro. Les animations ne consomment aucun geste supplémentaire.
- Le jeu décide du crédit, du passage de niveau, du redémarrage automatique, du point de reprise et de la mémoire conservée. Le navigateur n’envoie aucune action corrective. Aucune logique de progression dans le DOM, le CSS ou un minuteur.
- Dans le moteur natif du Playground, `framesOnly: true` réserve toute la grille au rendu du jeu. Le lecteur peut omettre du mouvement à la demande de l’utilisateur. Son absence doit laisser le même résultat, les mêmes droits d’action et les mêmes crédits.
- Fournir aux humains et à SIC les mêmes conséquences observables. Ne pas transmettre la réponse cachée par des métadonnées. Conserver les conditions particulières des expériences de laboratoire dans un protocole séparé.

## 3. Recette avant livraison

**Ajout d'un nouveau jeu :** conformément à [AGENTS.md](../AGENTS.md), ne pas lancer de campagne de tests pour fusionner et publier. La livraison repose sur les vérifications ciblées de compilation, de catégorie et d'ouverture du jeu. La recette approfondie ci-dessous reste disponible pour le développement ou sur demande explicite ; elle n'est pas un préalable à l'intégration d'un nouveau jeu.

1. Tester le moteur seul avec un départ au niveau 1. Vérifier les dimensions et la palette de chaque image, les délais et l’identité de la dernière image avec la grille stable.
2. Rejouer une réussite intermédiaire, la victoire finale, une erreur et une reprise. Contrôler le crédit, le budget et l’historique après chaque frontière. Un test de reprise automatique doit réussir sans appel explicite à `reset`.
3. Comparer les images de deux états cachés avant toute preuve, puis après un geste informatif et une annulation.
4. Inspecter le mode manuel sur la version livrée, y compris les images intermédiaires et le dernier plateau. Vérifier les campagnes SIC séparément. Une victoire de SIC ne démontre pas que le tutoriel est intuitif pour un humain.

## 4. Fiches de jeu

- [PicoKosmos — PICO](../src/games/pico/specification.md)

- [Poignées et dimensions — HDDM](../src/games/hddm/specification.md)
- [Dimensions VI — DIM6](../src/games/dim6/specification.md)
- [Dimensions V — DIM5](../src/games/dim5/specification.md)
- [Dimensions IV — DIM4](../src/games/dim4/specification.md)
- [Dimensions III — DIM3](../src/games/dim3/specification.md)
- [Dimensions II — DIM2](../src/games/dim2/specification.md)
- [Dimensions — DIMS](../src/games/dims/specification.md)
- [Handle Interlock — HDL3](../src/games/hdl3/specification.md)
- [Handle Labyrinth — HDL2](../src/games/hdl2/specification.md)
- [Handle — HDLE](../src/games/hdle/specification.md)
- [Les Relais et La Réserve](../src/games/signal/specification.md)
- [Exemple historique de fiche par jeu, SS25](../experiments/sinking-star-ss25/docs/specification.md)
