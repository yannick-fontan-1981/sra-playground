# COLM et COMB · Retours de préparation et de visite

Ces propositions portent uniquement sur Observed. La décision d'affichage appartient au registre commun, champ par champ. Le [lecteur de retours](../../../../src/sic/observed-detail-confirmations.ts) ne reçoit ni texte hérité ni résultat du plan. Les [contrôles](common-integration/observed-detail-confirmations.test.mjs) couvrent les confirmations, les contradictions et les fins de niveau.

## COLM

Dans [la comparaison d'A68](../campaign-2/next-1-fields.json), un motif passait d'un pixel à un autre. Cette phrase ne permettait pas de vérifier le maintien de l'ordre et du reste du champ. Les faits de la ligne EXAMINE du [job 149453980468](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48630823520/job/149453980468) distinguent trois colonnes. Le groupe part de 4. Cette commande l'amène en 3. La colonne 2 appartient à la suite prévue.

> The group of 3 cells moved 1 column left from column 4 to column 3. The order of the cells stayed unchanged. The settled cells stayed in place.

La [projection native](../../../../src/sic/queued-placement.ts) remplace les seules cases du groupe dans une copie du champ. Le retour doit présenter une grille identique à cette projection précise. Le lecteur exige aussi le même ordre de valeurs, une colonne différente et une ligne par cellule. Une projection de pose, un réordonnement, un essai de direction ou une simple acceptation de commande ne suffisent pas. Le Why d'A68 perd encore la comparaison des moyennes et les directions de la règle de suppression. A42 dépend d'un autre test, où deux pièces ont bougé malgré la prévision.

## COMB

Le [relevé de 90 actions](../comb-field-review-d693e563.json) contient 77 confirmations de visite hors clôture. Pour chacune, la preuve acquise change d'empreinte et l'empreinte du reçu correspond à celle du tableau après le clic. Le numéro de contrôle, l'échantillon d'arrivée, les autres valeurs conservées et les deux compteurs concordent avec le retour hérité. Le départ permet désormais de vérifier aussi le sens du changement.

| Niveau | Actions proposées | Progression des visites | Cas révélateur |
| --- | --- | --- | --- |
| 2 | 9–14 | 1 à 7 sur 8 | A9 change le premier contrôle. Le candidat initial comptait 97 pixels. |
| 3 | 16–25 | 1 à 11 sur 12 | A19 teste le troisième contrôle. A23 atteint son troisième échantillon. |
| 4 | 27–40 | 1 à 15 sur 16 | A34 touche le quatrième contrôle pour la première fois dans ce niveau. |
| 5 | 42–63 | 1 à 23 sur 24 | A49 passe au deuxième échantillon du contrôle 4. A57 passe au troisième. |
| 6 | 65–89 | 1 à 26 sur 27 | A68 revient du troisième échantillon au premier. La combinaison est pourtant nouvelle. |

À A9, la composition proposée est la suivante.

> Control 1 changed from swatch 1 to swatch 2. The other controls kept their values. An unvisited card became active. The count of visited cards increased from 1 card to 2 of 8 cards.

La [vérification native](../../../../src/sic/visible-configuration-coverage.ts) compare le vecteur actif complet, les séquences de valeurs et l'ensemble des visites. Le catalogue contient une carte par combinaison. A12, 19, 30, 34, 49, 65, 67 et 73 essaient une séquence encore incertaine. La confirmation établit le changement reçu sans généraliser à tout le cycle. A1–8 relèvent d'autres producteurs. A15, 26, 41, 64 et 90 exigent la preuve animée de la dernière visite et la clôture officielle. Les positions futures des cartes restent hors de cette lecture.
