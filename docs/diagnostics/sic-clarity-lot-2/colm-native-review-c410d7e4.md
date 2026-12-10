# COLM — revue native complète, source c410

## Résultat vérifié et portée

**103 actions, six niveaux, trace et préfixes identiques à F. Note dynamique : 3,0/5.** Cette note porte sur `c410d7e48445083be6e8b3c3903ab8e19637667c`, run `48476486819`, artefact `16368138820` (`sha256:db2b74fef99bf113a16daa0f10798531e2b12518185709abf834b58ff644d969`). Elle ne crédite pas les corrections proposées après cette lecture.

Les 103 actions ont été relues dans l’ordre : 309 jugements distincts Why/Check/Observed, avec comparaison à l’hérité sur la même action. Dix comparaisons de preuve ont été examinées visuellement, ainsi que l’image de retour A42 et les huit images publiques de l’animation A103. L’export distant `48486786372`, job `148947548782`, relit cet artefact ; il ne rejoue pas le jeu. Aucune inspection live du Playground publié.

[Le registre complet](colm-actions-c410d7e4.json) conserve les textes, faits, références, empreintes, offsets d’artefact, verdicts, raisons et limites pour chaque action. Les listes Observed sont des alternatives exclusives, jamais une concaténation du rendu Playground.

| Champ | Proposition blanche sur les actions relues | Héritage orange |
| --- | ---: | ---: |
| Why | 15 | 88 |
| Check | 78 | 25 |
| Observed | 0 | 103 |

Aucun registre commun d’admission n’est modifié. « Proposition blanche » signifie que le champ lu est plus clair, fidèle et traçable ; cela ne vaut pas admission de toutes les variantes.

## Ce que le lecteur doit encore deviner

Le progrès le plus net vient de Check : le groupe de trois cellules, sa colonne, chaque couleur après réordonnancement, l’arrivée prévue et le champ déjà posé sont distingués. Why conserve les continuations et compare les prévisions, mais perd encore plusieurs liens décisifs.

- **A1–5 : ce qu’il faut apprendre.** Le candidat indique la première commande encore non mesurée et le groupe. Sauf A2, il ne reprend plus les trois possibilités utiles : déplacement, changement d’ordre ou achèvement du placement. A2 explique correctement la répétition : deux ordres restent compatibles.
- **A8 : le changement d’ordre.** L’hérité nomme jaune/vert/jaune → jaune/jaune/vert. Le candidat dit seulement « changes the order ». Les couleurs précises de Check n’effacent pas cette perte dans Why.
- **A9 : pourquoi poser sans gain immédiat.** Why prévoit neuf effacements sur trois groupes, Check prévoit zéro immédiatement. Le rôle de préparation pour les deux groupes suivants n’est pas exprimé. La formulation de l’arrivée l’associe aussi à la rangée 1 du groupe, alors que `display.landing[0].cell=[3,4]` signifie rangée 5, colonne 4.
- **A18 et A68 : pourquoi ce départ à égalité.** Les minimums sont égaux, mais les moyennes diffèrent : 13 contre 12,5 à A18 ; 12 contre 11 à A68. Le candidat ne nomme pas cette différence. La grammaire commune doit exprimer la moyenne et sa portée ; la rebaptiser somme serait faux.
- **A38–43 : quelle hypothèse vient d’échouer.** Les essais sur une paire puis les approches de contact utilisent des producteurs communs. A40–42 sont explicitement `refuted` avec `matched=null`. Le retour déplace à la fois la partie et l’acteur alors que la partie devait rester fixe. Les candidats Observed perdent cette comparaison ; A43 reprend le modèle de groupe sans rendre ce changement intelligible.
- **A59 : qui est à égalité.** Le candidat conserve l’ordre de recherche, mais omet le concurrent Right, pourtant retenu dans `alternativeStart`.
- **A73 : un placement sans déplacement.** Le groupe occupe déjà l’arrivée rangée 1, colonne 2. Le geste achève son placement et fait apparaître le groupe suivant. Why ne peut pas présenter cet événement comme un mouvement vers une autre position.
- **A90–103 : quand observer un effacement inconnu.** Les horizons de la file prévoient des gains, mais les certificats ne donnent pas de compte immédiat. Check ne doit pas supposer un événement avec « before the clear ». A103 confirme l’achèvement officiel, tandis que son animation fournit aussi l’arrivée et huit effacements, absents des candidats Observed.

Les 27 réordonnancements perdent l’ordre avant/après dans Why. Les 32 réceptions emploient l’arrivée ambiguë. Dix réceptions annoncent « before the clear » malgré zéro prévu ; six autres le font sans projection immédiate. Neuf actions de producteurs communs n’ont aucun Check composé.

## Exemples sur la même action et preuve

| Action/champ | Hérité | Candidat c410 | Verdict et ancrage |
| --- | --- | --- | --- |
| A6 Why | Déplacer de colonne 4 vers 3, planifier les prévisions comparées | Groupe et colonnes explicités ; prévision minimale 12 contre 11 | Proposition blanche : colonnes, gain et option comparée sont retenus dans les faits avant le geste. |
| A8 Why | « Change the group from yellow, green, yellow to yellow, yellow, green… » | « Up changes the order of the group… » | Orange : `beforeValues=[11,14,11]`, `afterValues=[11,11,14]` contiennent le détail perdu. |
| A9 Check | Le groupe doit se poser ; zéro effacement immédiat | Couleurs localisées, puis « before the clear » et zéro effacement | Orange : `immediateClears=[0]` ; crop et reçu distinguent arrivée et absence d’effacement. |
| A20 Check | Réception et prévisions immédiates non concordantes | Arrivée localisée, couleurs, fourchette de trois à cinq effacements | Proposition blanche : `immediateClears=[3,5]` reste une attente ; le reçu mesure cinq. |
| A42 Observed | La partie et l’acteur bougent à gauche ; seule la partie contredit sa position prévue | Un motif se déplace, ou le retour contredit la prédiction | Orange pour chaque alternative : le reçu détaille les deux positions, et `experimentVerdict=refuted`. |
| A103 Observed | Arrivée du groupe, huit cellules effacées, niveau terminé | « SIC completed level 6. » | Orange : une fin officielle ne conserve pas les preuves physiques de l’animation du même niveau. |

## Parcours ordonné

| Niveau | Actions | Lecture |
| --- | --- | --- |
| 1 | A1–17 | Acquisition des commandes, levée d’ambiguïté A2, premiers plans, zéro immédiat A9/A14, première fin. |
| 2 | A18–34 | Départage par moyenne A18 ; retour de cinq effacements A20 ; règle mesurée et préparations sans gain immédiat. |
| 3 | A35–54 | Essais communs A38–39, trois réfutations A40–42, reprise A43 et placements jusqu’à la fin. |
| 4 | A55–77 | Nouvelle paire immobile A55–58, égalité complète A59, moyenne A68, arrivée sans mouvement A73. |
| 5 | A78–87 | Préparation sur plusieurs groupes et retour final de onze effacements. |
| 6 | A88–103 | Horizon sur six puis moins de groupes ; comptes immédiats absents ; animation finale de huit effacements. |

## Preuves examinées

Les colonnes B/R des planches montrent les plateaux publics complets avant/retour ; P/Q montrent les crops réellement attachés à la preuve native. Leur portée est différente.

![COLM A1 A7 A9 A18](colm-c410-A1-18.png)

Les crops 5×15 d’A1/A18 rendent les ordres de couleurs lisibles, mais ne contiennent pas le champ posé nécessaire au contrôle d’invariance. Les crops de réception 28×33 montrent le champ ; leur image finale peut déjà contenir le groupe suivant, d’où l’importance de l’animation.

![COLM A20 A21 A42 A43](colm-c410-A20-43.png)

A42 illustre un déplacement local ; le texte doit encore relier ce motif aux deux objets de l’hypothèse. A43 ne prouve pas à lui seul pourquoi SIC change de modèle.

![COLM A73 A103](colm-c410-A73-103.png)

![COLM A103 animation](colm-c410-A103-animation.png)

À A73, la même position du groupe devient posée. À A103, les huit images restent dans le niveau 6 : arrivée, flashes, puis champ final. Une image de fin ne remplace pas la description de ce retour.

## Note sur 5

| Axe | Note | Motif |
| --- | ---: | --- |
| Clarté | 2,5 | Objets et Check précis ; pertes d’ordre, arrivée ambiguë, critères communs opaques. |
| Fidélité | 3,0 | Faits et liens exacts ; réserves sur les promesses temporelles et le mouvement inventé à A73. |
| Enchaînement | 2,5 | Continuations liées, mais préparation sans gain immédiat et changement de modèle encore implicites. |
| Preuves | 3,0 | 103 certificats et leurs liens vérifiés, dix comparaisons et deux animations examinées ; portée locale des crops déclarée. |
| Couverture décisive | 4,1 | **22/27** moments ont le triplet candidat, les faits et une preuve préalable. |

Calcul : `(2.5 + 3 + 2.5 + 3 + 4.1) / 5 = 3.02 → 3.0`. Quinze variantes, les entrées/fins et les retours adverses définissent les 27 moments. A38, A40, A41, A42 et A55 manquent d’un Check composé. Les réfutations avec `matched=null` sont comptées. La présence mécanique ne qualifie pas sémantiquement les phrases orange. La note historique F **1,6** n’est pas réécrite.

## Reprise exacte

Le [paquet correctif propre](colm-corrections-c410.md) est séparé de cette revue : couleurs avant/après, arrivée réelle, achèvement sans déplacement, moment d’observation, rôle des groupes suivants et identité du concurrent. Le typage, les 15 tests ciblés et le rejeu depuis le niveau 1 restent à effectuer sur le SHA du correctif ; aucun résultat local n’est inventé pendant la coupure du runtime.

Après son rejeu, ouvrir COLM dans Playground : **A1, A8, A9, A20, A59, A73, A90, A103**. Pour l’intégration commune, ouvrir la séquence **A38 → A39 → A40 → A41 → A42 → A43**, puis A55–58. Comparer séparément Why, Check et chaque candidat Observed à l’hérité et aux faits ; conserver l’orange pour les dépendances encore ouvertes.
