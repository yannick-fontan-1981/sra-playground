# E10 · Chercher les cas que notre langage ne sait pas encore distinguer

Référence figée pour cette passe, révision 672b11127. Les [267 questions historiques](../../INVENTAIRE.md) et les 55 obligations N de la [première passe](../README.md) donnent 322 questions proposées. Les 36 précisions P font partie de la comparaison. Les scores expérimentaux restent séparés.

## Cinq problèmes de départ

| Domaine | Situation minimale | Ce que la réponse doit départager |
|---|---|---|
| Géométrie | Un corridor relie deux salles. Un objet allongé y entre mais doit tourner à l’intérieur. | Continuité d’un chemin pour un point et existence d’une suite continue de poses du corps entier. |
| Continu | Une trace passe juste au contact d’un seuil et revient du même côté entre deux mesures. | Contact, franchissement et absence d’événement, avec ou sans borne sur la dynamique. |
| Langage | « Léa n’a pas cessé de lire. » | Ce que la phrase nie et ce qu’elle tient normalement pour acquis. |
| Distribution | Deux journaux locaux semblent valides. Leur assemblage inclut une réception sans son envoi. | Possibilité d’observer les deux préfixes comme un état global. |
| Composition | Chaque monde caché admet une commande gagnante, mais les commandes sont incompatibles. | Existence d’un plan par monde et existence d’un choix réalisable avec l’information disponible. |

Ces problèmes servent de points de départ. Ils ne constituent pas une évaluation en aveugle. L’auteur a déjà lu la première passe.

## Critère de séparation

Pour chaque cas, poser une question qui précise les hypothèses, donner une réponse attendue et varier une hypothèse ou opposer deux modèles. Chercher une ancienne épreuve qui permet de répondre. Si elle suffit, classer **R**. Si elle visait la même obligation en laissant une ambiguïté, classer **P**. Réserver **N** aux résultats supplémentaires exigibles indépendamment. Seules les N augmentent le périmètre proposé.

Le voisinage est sémantique. Une nouvelle méthode de calcul ou une traduction entre notations ne vaut pas une nouvelle capacité. Pour les compositions, préciser le résultat intermédiaire, ce que le consommateur en déduit et la condition qui peut rendre cette déduction invalide. Un simple enchaînement reste R.

## Variations à rechercher

- Remplacer des données exactes par une approximation. Quelles garanties survivent ?
- Changer l’ordre des opérations, les informations disponibles ou la portée d’une variable. Quelle conclusion disparaît ?
- Passer du local au global, du fini à une limite, d’un témoin à tous les cas. Quel certificat manque ?
- Chercher une formule vraie mais inexploitable, un état impossible malgré des parties possibles, une conclusion juste pour une mauvaise raison.

**Bilan E10.** Garder les réemplois visibles, même lorsque la question paraît neuve. Réserver une dernière série de cas transversaux pour mettre à l’épreuve les frontières entre les cinq lots.
