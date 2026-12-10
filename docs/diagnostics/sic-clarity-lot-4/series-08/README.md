# Série 08 — GABA et MIND

Source `16bdfeec90922c1fd5196987584369201e865e00` sur `codex/sic-clarity-lot-4`. [Run 48549299005](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48549299005/job/149161687411), [ZIP 16407337205](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48549299005/artifacts/16407337205), empreinte vérifiée `sha256:943fdc7568d406e826366f1510eb41ef75e1aa5ae5f82d3b7caf588acef8fe37`. Les journaux, observations et images restent dans l'artefact.

Compilation et 52 tests sur 52 réussis. Depuis L1 avec un seul processus, GABA gagne 6 niveaux en 447 actions et MIND 6 en 93. Pour chaque jeu, les commandes, effets publics, préfixes et budgets correspondent à F. Le reçu contient les bornes de niveaux et les empreintes. Les scores de présence de 47/47 et 36/36 n'admettent aucun champ à eux seuls.

## Deux décisions vérifiées

- GABA L1 A29–31 puis A39. L'hérité d'A30 disait « The planned placement is at row 3, column 2. » Le composé explique le lien « The same offset should align the tile with the receiving cell at row 3, column 2 when the controlled piece reaches row 3, column 3. » La tuile passe de sous le pion à sa gauche. Dans `GABA-review.json`, ligne logique A30, comparer `choice.facts.at`, `next`, `pivot`, `placement` et `nextInteraction`. Le décalage est conservé jusqu'au dépôt. Le test l'interdit en présence d'une rotation intermédiaire.
- MIND L2 A9–13. La prévision de cinq réponses repose sur une règle. La validation en A12 fournit des marques compatibles avec dix règles. A13 compte seize réponses. Le nouveau Why nomme cette multiplicité à partir du nombre de règles réellement utilisées. Le lecteur doit encore deviner comment leurs réponses sont regroupées. Conserver l'orange sur cette transition et sur A37 en attendant la contre-épreuve. Les 93 lignes sont vérifiées sur le reçu, avec 26 Why et 18 Check modifiés. La revue détaillée conserve les décisions par champ.

## Suite précise

En GABA L6 A356, l'attente concerne les quatre tuiles de la colonne 2. Une seule change de couleur. Le reçu accepte l'observation de séparation tout en réfutant l'hypothèse de départ. Le Why A357 de cette source nomme la tuile tenue mais perd le motif du nouveau calcul et la longueur de 91 commandes. Relier au choix suivant les deux observations déjà retenues, vérifier la non-réutilisation de ce constat puis rejouer depuis L1 avec HANO et HPDL. Ensuite contrôler MIND A13 et A37 avec le regroupement des réponses par règle.
