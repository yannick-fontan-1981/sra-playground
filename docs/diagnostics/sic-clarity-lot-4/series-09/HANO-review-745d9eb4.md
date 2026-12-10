# HANO · Revue historique complète du reçu 745d9eb4

Les 60 actions des quatre niveaux ont été relues dans l’ordre, avec les trois champs anglais de chaque action et leur héritage. **28 Check de sélection sont candidats au blanc.** Les autres champs restent orange. Le nouveau correctif privé n’entre pas dans cette note.

| Portée | Why | Check | Observed | Note sur 5 |
| --- | ---: | ---: | ---: | ---: |
| 28 actions de la première revue | 0 | 14 | 0 | 3,2 |
| 32 actions ajoutées | 0 | 14 | 0 | — |
| 60 actions du reçu 745 | 0 | 28 | 0 | **3,0** |

Les nombres par champ comptent les candidats au blanc. Le registre reste inchangé. [La matrice des 180 verdicts](HANO-review-745d9eb4.json.gz) contient les deux textes complets, les faits, les preuves, les empreintes et les motifs individuels dans `games[0].rows`. Les 28 lignes antérieures, A1–6, A31–46 et A55–60, ont gardé les mêmes textes, preuves, images et 84 décisions. La relecture ajoute A7–30 et A47–54.

## Ce que le lecteur doit pouvoir retrouver

**Niveau 2, A7–16, actions locales 1–10.** Pour atteindre l’orange de 15 pixels à gauche, SIC écarte la verte de 7 pixels sur le deuxième support, puis la jaune de 11 pixels sur le troisième. L’orange rejoint la cible de droite en A12. Il faut reprendre d’abord la jaune, puis la verte. À A13, « Select the exposed member on support 3. » devient « Check whether the click selects the exposed piece at the selected support at pixel (39, 50). » C’est précisément le support à sélectionner. Le texte perd son numéro sans préciser qu’il est à droite de la paire centrale. Même problème à A15, à gauche de la paire en `(25,50)`. Les deux Check restent orange. La preuve vient de `supportPoints`, de la source et de la bande mesurée avant le clic, puis du contrôle de sélection.

**Niveau 3, A17–24, actions locales 1–8.** Le premier dépôt de la verte sur la cible est temporaire. La jaune rejoint le centre, puis la verte quitte la cible pour se poser dessus. La raison A21 compare correctement 7 à 11 pixels. Elle laisse à deviner que le support droit doit être libre pour recevoir la pièce de 15 pixels. Cette arrivée figure dans `route[1]` avant A21. Le retour A22 montre la cible vide. A23–24 y déposent l’orange. Le contrôle de sélection A21 gagne un repère net, « Select the exposed member on support 3. » devient « Check whether the click selects the exposed piece at the rightmost support at pixel (49, 50). » Ce Check est candidat au blanc indépendamment du Why.

**Niveau 4, A43–54, actions locales 13–24.** A43–44 déplacent la verte au centre et dégagent à gauche la rouge large de 19 pixels. A45–46 la placent sur la cible. La verte l’occupe temporairement en A47–48 tout en libérant la jaune au centre. La jaune passe à gauche en A49–50. Le départ de la verte en A51–52 laisse la rouge sur la cible. Le prochain transfert y dépose l’orange large de 15 pixels en A53–54. On peut suivre ce détour dans les configurations ci-dessous. À A52, « Check whether the arrangement of all supports matches the forecast. » ne donne aucune de ces dispositions.

| Après le dépôt | Gauche | Centre | Droite marquée | Lien à contrôler |
| --- | --- | --- | --- | --- |
| A44 | 19 | 15, 11, 7 | vide | La rouge est accessible. |
| A46 | vide | 15, 11, 7 | 19 | La base de la cible est en place. |
| A48 | vide | 15, 11 | 19, 7 | La jaune est accessible au centre. |
| A50 | 11 | 15 | 19, 7 | La jaune peut recevoir la verte. |
| A52 | 11, 7 | 15 | 19 | La cible reste occupée par la rouge. |
| A54 | 11, 7 | vide | 19, 15 | L’orange couvre la rouge. |

Les piles se lisent de bas en haut, en largeurs de pixels. Ces retours ont été mesurés sur les images publiques et rapprochés des projections `expected`. Les couleurs servent de repères visuels dans cette lecture. Le Why historique ne les énonce pas.

## Attribution des défauts et suites

Le producteur privé `src/sic/choice-ordered-support-rationale.ts` choisit les expressions « selected support », « remains empty », « with the declared order » et « matches the forecast ». Les remplacer est possible avec la grammaire existante. Le plan peut signaler un dépôt temporaire si la même largeur repart de la cible dans la route retenue. A21 libère une cible vide après le transfert. A51 dégage une pièce réceptrice qui reste sur la cible. Un test doit déplacer l’arrivée de la pièce large de 15 pixels dans la route et vérifier que la mention immédiate disparaît. La couleur utilisable est celle de `member.value`, déjà lue par `orderedSupportSelectionMatches`. Permuter la couleur sans modifier la largeur doit changer son nom.

Deux points relèvent du travail commun.

- Le rendu du plan ajoute une unité à chaque coordonnée de clic. A13 affiche « Issue Click at pixel (40, 51). » pour la commande brute `(39,50)`. Vérifier la convention une fois dans `input()` et `site()`, notamment aux bords. Le repère verbal départage les supports, même avec ce décalage.
- Les retours génériques perdent le rôle vérifié. A13 affirme qu’un nombre de pixels a changé, sans nommer la bonne pièce. A52 perd la confirmation de la disposition. À A60, « The winning animation shows all 4 pieces stacked from widest to narrowest on the marked support. The game recorded another completed level. » devient « SIC completed level 4. » Conserver l’héritage. Vérifier les quatre fins A6, A16, A30 et A60 avec puis sans image conforme. L’ordre de la pile ne doit être annoncé que si une image le montre.

## Note bornée et preuves

| Axe | Sur 5 | Justification |
| --- | ---: | --- |
| Clarté | 2 | Les trois positions habituelles se retrouvent. Le niveau à quatre supports révèle deux sélections ambiguës et les raisons restent longues. |
| Fidélité | 3 | Les largeurs et la cible sont correctes. « selected » et « remains empty » brouillent ce qui est déjà vrai avant le geste. |
| Enchaînement | 2 | La rouge dégagée explique A45. Les départs de la cible en A21 et A51 ne donnent pas la raison de ce détour. |
| Preuves | 3 | Les gardes et les images sont inspectables. Les résultats en pixels et la prévision générique demandent de refaire la comparaison. |
| Présence décisive | 5 | Les 33 moments mécaniques ont chacun les trois textes, leurs faits et une preuve antérieure. |

La moyenne des cinq axes suit `docs/diagnostics/sic-choice-rationale-109/explainability-rubric.md`. Les 30 variantes et les bornes des quatre niveaux produisent 33 moments distincts selon `choiceClauseShapeSha256` et `selectDecisiveMoments`. La note sur les 28 actions précédentes reste historique. La différence de portée exclut une comparaison de progression.

Le [reçu natif du job 148912676121](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48475744479/job/148912676121) porte sur `745d9eb4618e91b1188c01d86f503f8eb59ace42`. L’[artefact 16369221071](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48475744479/artifacts/16369221071) a pour SHA-256 `a8886c7e86fd247bc8ce8d7e90f89055862a6f7effb89a18f0791d4a6efa7894`. Les deux producteurs, le module de mesure, la grammaire et les scripts de calcul ont les mêmes empreintes Git au reçu et à la reprise `cb6c65ca`. Le reçu atteste le départ au niveau 1, quatre niveaux terminés et les mêmes trace, effets, préfixes et budgets que F.

La relecture a vérifié les 60 lignes natives par adresse et empreinte, les 360 chaînes, les 120 états publics et les 59 jonctions. Les 30 sélections ont un contrôle positif. Les 26 dépôts ordinaires ont une disposition confirmée. Pour les quatre changements de niveau ou de fin, `official_boundary` porte `matched: null`. Les images publiques d’indices 0, 2, 4 et 6 montrent chacune la pile complète. À A6, A16 et A30, la dernière image présente déjà le niveau suivant. Aucun test de l’interface ou changement d’admission n’est revendiqué.

## Reprise

Après gel du producteur privé, prendre le nouveau reçu HANO depuis le niveau 1. Comparer d’abord A13 et A15 aux deux supports centraux, puis A17–24 et A43–54 aux preuves de la route. Refaire les 180 verdicts sur le SHA effectivement rejoué et garder cette revue comme référence antérieure.
