# HANO · Revue finale sur a60842f2

**60 actions, 180 champs et une note de 4,0/5.** Les 60 Why et les 60 Check sont éligibles au blanc à l’intégration. Les 60 Observed gardent l’héritage orange. Aucune admission ni publication n’a été activée.

La [matrice complète](HANO-review-a60842f2.json.gz) conserve dans `games[0].rows` les deux textes anglais de chaque champ, le verdict motivé, les faits antérieurs au clic, le résultat, les empreintes et les indices globaux et locaux. La [revue de la série 09](../series-09/HANO-review-10fd60d6.md) garde les décisions précédentes.

## Ouvrir dans Playground

| Niveau | Actions globales | Actions dans le niveau | Ce que la personne doit retrouver |
| --- | --- | --- | --- |
| 1 | A1–6 | 1–6 | Le premier clic sélectionne une pièce. Seule sa confirmation autorise le second clic pour la déposer. |
| 2 | A7–16 | 1–10 | La verte est écartée sur le deuxième support, la jaune sur le troisième. Reprendre la jaune à A13, puis la verte à A15. |
| 3 | A17–24 | 1–8 | La jaune va au centre pour recevoir la verte. La cible se retrouve vide pour recevoir l’orange. |
| 4 | A33–46 | 3–16 | L’orange au centre recevra la jaune après un détour. Le déplacement de la verte rend ensuite la rouge accessible à gauche. |
| 4 | A47–54 | 17–24 | La jaune part à gauche pour recevoir la verte. La rouge reste à droite et peut alors recevoir l’orange. |
| 4 | A59–60 | 29–30 | La fin officielle et la pile ordonnée sont deux constats distincts. |

## Les dix Why modifiés

Les cinq transferts sont expliqués dès la sélection et à nouveau lors du dépôt, après confirmation de la sélection. L’indice 0 de `sourceFacts.route` désigne le transfert courant. La justification vient du premier dépôt futur sur cette pièce, puis de son départ prévu dans la même route. Aucune image postérieure n’entre dans le calcul.

| Paire de clics | Fait déjà retenu au premier clic | Vérification dans le parcours |
| --- | --- | --- |
| A19–20 | La jaune au centre doit recevoir la verte venant de droite, `route[1]`. | A21–22 libèrent la cible pour l’orange. |
| A33–34 | La jaune occupe provisoirement la cible pour recevoir la verte du centre, `route[1]`. | A35–36 déplacent la verte, le centre est libre. |
| A37–38 | L’orange au centre reçoit la jaune de droite dans `route[2]`. | A39–40 retirent d’abord la verte qui recouvre la jaune. A41–42 déposent la jaune au centre. |
| A41–42 | La jaune au centre peut accueillir la verte de gauche, `route[1]`. | A43–44 dégagent à gauche la rouge large de 19 pixels. |
| A49–50 | La jaune à gauche peut accueillir la verte venant de droite, `route[1]`. | A51–52 dégagent la rouge sur la cible. A53–54 posent l’orange dessus. |

À **A37**, l’héritage s’arrête à « The exposed piece is 15 pixels wide and support 2 is empty. » Le Why composé précise « This temporary placement enables a later transfer of the piece with a width of 11 pixels from the rightmost support onto the orange piece. » Le mot « later » compte. La jaune est encore sous la verte au moment de cette décision. Supprimer le transfert intermédiaire rend le sommet incompatible et supprime cette explication dans le test.

À **A13**, le Check « Select the exposed member on support 3. » devient « Check whether the click selects the yellow piece at the top of the stack at the rightmost support of the central pair at pixel (39, 50). » Il identifie la bonne pièce avant toute affirmation de déplacement. La couleur retenue est celle de la bande dont le moteur vérifie la sélection. Les quatre valeurs de la palette concordent avec les images et les mesures.

À **A60**, « The winning animation shows all 4 pieces stacked from widest to narrowest on the marked support. The game recorded another completed level. » devient « SIC completed level 4. » Observed reste orange. La pile rouge, orange, jaune, verte est visible de bas en haut aux images 0, 2, 4 et 6. Le verdict de frontière vaut `matched: null`. Les images apportent la preuve physique distincte de la fin officielle.

## Vérifications et note

La source est `a60842f246499e4317f9eb2f0bb7b9fe8f66c748`. Le [job 149171764116](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48552165913/job/149171764116) a validé TypeScript, les 68 tests de la série et le rejeu depuis L1. Les 4 niveaux sont terminés en 60 actions avec les mêmes trace, effets, préfixes et budgets que F. SHA-256 de l’[artefact 16408907021](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48552165913/artifacts/16408907021) `b2b8bd67b87de65dae35c65dcc87a121f55888886db3636fc427d432fd356090`.

Les dix nouveaux Why ont été comparés au texte hérité de chaque action. Les 170 autres jugements de la série 09 ont été reconduits après égalité des textes, preuves, faits, commandes, gardes et images publiques. Les contrôles indépendants ont vérifié les 60 lignes du journal par adresse et empreinte, les 360 chaînes, les 59 jonctions, les 30 sélections et les 30 configurations déposées. Les 26 dépôts ordinaires ont une garde positive. Les 4 fins A6, A16, A30 et A60 ont une animation conforme.

| Axe | Sur 5 | Pourquoi |
| --- | ---: | --- |
| Clarté | 4 | Les positions et couleurs permettent de retrouver chaque pièce. Plusieurs phrases de dépôt sont encore longues. |
| Fidélité | 4 | Les largeurs et les conditions de réception correspondent à la route retenue. La convention de coordonnées du plan reste à rapprocher. |
| Enchaînement | 4 | Le lecteur voit à quoi sert chaque support provisoire et ce qui se passe entre A37 et A42. Les résultats génériques interrompent encore cette lecture. |
| Preuves | 3 | La sélection et les piles sont contrôlables, mais les textes de résultat omettent l’effet physique. |
| Présence décisive | 5 | Les 44 moments, dont 42 variantes, ont le triplet, les faits et la preuve préalable. |

Le barème `docs/diagnostics/sic-choice-rationale-109/explainability-rubric.md` donne la même pondération aux cinq axes. Le nombre de variantes a changé avec les clauses. La hausse de la note vient du lien causal rétabli pour les cinq transferts.

## Reprise commune

Ouvrir d’abord L2 A13. Comparer le même point rendu par `input()` en `(40,51)` et par `site()` en `(39,50)`. La paire centrale et la couleur rendent la pièce identifiable. Harmoniser la convention une seule fois, puis contrôler A15 et un point de bord.

Pour Observed, vérifier A13 avec une sélection de même taille sur un autre support, A52 avec une erreur sur une pile non destinataire et A60 avec puis sans image conforme. Conserver l’héritage tant que la bonne sélection, le résultat du transfert ou l’ordre de la pile sont perdus. La vérification de l’interface reste commune.
