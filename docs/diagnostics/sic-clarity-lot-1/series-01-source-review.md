# Série 01 — revue des producteurs avant rejeu

## Source et limites

Base : main 966661d1a2537918c5bb9be20f980efafdabd2ef. Les trois reçus F restent attribués à 4f9d2632957dfafcb9752a870435ca91d6ac4bc4 / run 48395000648. Ce document décrit une correction de source en attente des tests et d'un rejeu propre ; il ne vaut ni admission éditoriale ni nouvelle note.

KLOT F : 100 actions, 100 Why composés manquants ; 14 / 16 / 17 / 16 / 18 / 19 actions pour L1–L6, aucune récupération. La note F relisait seulement L1 A1 et L6 A100. Elle ne constitue pas une lecture complète.

## KLOT — ce que prépare le geste

Le producteur hérité explainRigidStep connaît la route retenue et distingue sélection, essai de commande et mouvement. Son résultat n'était pas attaché à un certificat composé. Le nouveau maskedPiecesChoice capture cette route, la géométrie publique, les couleurs et masques, les positions avant et prédites, la commande, les alternatives de l'essai et les observations déjà disponibles.

Avant (formulation héritée de la branche de dégagement) : « Moving this piece to [destination] vacates space that the piece bound for the opening needs later. »

Après (forme composée, exemples synthétiques de développement, pas encore une phrase native qualifiée) : « The later move of the piece at row 1, column 1 needs the space at row 2, column 2. Move the piece at row 2, column 2 to row 2, column 3 to free the space at row 2, column 2 for the later move of the piece at row 1, column 1. » La palette native ajoute la couleur aux pièces. La source retient la case précise, l'indice de la pièce qui l'utilisera et sa position projetée, avec leurs références d'observation.

Pour une sélection, le candidat dit aussi que la pièce à sélectionner occupe cette case et que le mouvement suivant la libérera. Pour un essai, il relie la direction recherchée à ce dégagement, puis distingue les positions que les hypothèses de commande prédisent. Pour la dernière insertion, Check conserve le masque entier, les autres pièces et l'avancement officiel comme vérifications distinctes.

## Contre-exemples examinés avant exécution

- Réoccupation : si la même pièce revient sur une case avant son utilisation par un tiers, la première libération n'est plus présentée comme la préparation directe de cet usage. Le test conserve ce cas négatif.
- Sélection encore incertaine : un retour sans mouvement ne confirme pas le destinataire de la commande. Le nouveau Check conserve explicitement cette incertitude.
- Détour : un mouvement du plan peut éloigner temporairement la pièce de l'ouverture. Le producteur ne décrit pas ce cas comme une approche immédiate.
- Continuation : les positions avant le geste proviennent de la prédiction du geste précédent, contrôlée par le garde natif ; elles ne restent pas fixées au premier tableau.
- Indices : un numéro d'étape de la route n'est jamais converti en numéro d'action native.
- Dépendance indirecte : si une autre pièce utilise d'abord la case libérée, elle est nommée ; aucun lien direct avec la pièce de sortie n'est inventé.

Les tests correspondants sont dans tests/sic-choice-masked-pieces-rationale.test.ts ; ils restent à exécuter sur le SHA figé.

## Observed et intégration commune

Le producteur KLOT attache Why et Check. La projection commune d'Observed conserve encore les retours génériques ; on ne la modifie pas ici. À l'intégration, proposer un lecteur structuré de la pièce déplacée, de son masque entier, des cases libérées, du nombre d'hypothèses retenues et de la preuve éventuelle de placement final. Comparer ces éléments aux retours hérités reviewEvidence du même geste. En particulier F L6 A100 ne peut perdre la preuve du masque entier dans l'ouverture et la stabilité des autres pièces au profit de la seule complétion.

Le producteur a aussi l'alias sic_learn_selected_access. Les tests natifs existants protègent sa sémantique, mais aucune généralisation éditoriale de ses autres jeux n'est affirmée sans lecture. Le changement n'altère ni le choix, ni la recherche, ni les commandes, ni les budgets.

## Prochaine action exacte

Réunir les producteurs KLOT et GORI, figer le SHA, exécuter les tests ciblés et TypeScript, puis KLOT/GORI/REGN en série depuis L1 avec les plafonds F inchangés. Comparer chaque préfixe public aux reçus F ; extraire tous les Why/Check/Observed avec l'ancienne phrase et leurs preuves ; relire chronologiquement avant admission séparée.
