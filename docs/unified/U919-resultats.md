# U919b · Deux raisons de protéger une ressource

[Gel et hypothèses](U919-protocole.md) · [Résultats par demande et par bras](evidence/U919b-consultation.json.gz) · [Matrice des 32 spécialités](evidence/U919b-matrix.json.gz) · [Filiation](U918-resultats.md)

**Verdict en C isolé.** Donner au calcul d'affectation le droit de modifier la première consultation termine 116 dossiers de plus sur les 768 qu'un témoin payé jusqu'au premier désaccord. Les droits et l'ordre d'usage sont complémentaires quand une même origine se présente sous plusieurs noms. Ils sont en partie redondants pour les services restituables. La garantie utile est l'existence d'une affectation réalisable pour le reste des demandes. Son calcul par réservation successive n'est pas indispensable.

## Exemple reconstruit avant le retour

Série des origines indépendantes, indice 49, indices à partir de zéro. Les offres 0 et 4 dépendent de la même origine A. Les offres 1 et 2 dépendent de C, la 3 de B.

| Comparaison à établir | Offres accessibles | Origines possibles | Offre choisie | Essais qui séparent après réception |
| --- | --- | --- | ---: | --- |
| Première | 0, 1, 2, 4 | A, C | 1 | 3 |
| Deuxième | 4 | A | 4 | 1, 2, 3, 4 |
| Troisième | 3 | B | 3 | 0, 2, 3 |

L'offre 0 paraît suffisante pour la première comparaison. Après cet engagement, la deuxième n'a plus d'origine indépendante. Le calcul sur les seules étiquettes propose 0, 4 et 3, puis la vérification bloque la seconde lecture. La décision commune prend 1, garde 4 puis 3. À cet instant le contenu des cinq prévisions par comparaison est encore invisible. Les trois lectures établissent ensuite que **le seul essai 3 sépare les trois paires**. Le témoin payé privé d'autorité lit 0, puis s'arrête. Il ne peut inférer de cette première lecture qu'un essai unique suffira aux trois.

Coût comptable de cette situation, 741 unités de transition avec consultation des profils, 464 pour le retrait payé, 380 pour le premier choix local avec profils, 650 pour l'affectation simultanée et 817 par recalcul indépendant des résidus. Le changement porte sur le calcul à exécuter et sur la possibilité justifiée de choisir le test suivant. Il n'y a pas eu d'essai natif de cette décision.

## Comparaisons gelées

Les quatre familles sont générées avec le [SHA du protocole](https://github.com/yannick-fontan-1981/sra-playground/commit/11b673815a1f71eba0d53111359212437fd6fd1c). Les seize exemples initiaux sont exclus de ces résultats. Toutes les situations ont été soumises à treize bras. Les nombres désignent des dossiers terminés sur 192 par ligne. Les dossiers sans droit suffisant ou sans information complète sont comptés séparément. La colonne « Les deux nécessaires » exige l'échec des trois autres bras sur le même dossier.

| Usage | Présence + premier | Profils + premier | Présence + réservation | Profils + réservation | Interaction | Les deux nécessaires |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| N2 · Calendrier de services | 95 | 146 | 123 | 168 | −6 | 10 |
| N3 · Origines indépendantes | 39 | 92 | 44 | 149 | +52 | 52 |
| N3 · Couverture masquée | 29 | 41 | 36 | 71 | +23 | 23 |
| N3 · Réemploi autorisé | 133 | 170 | 156 | 177 | −16 | 6 |
| Total | 296 | 449 | 359 | 565 | +53 | 91 |

**N2.** Les 168 calendriers réalisables sont servis. Sur les 24 autres, sept présentent au moins un accès individuel pour chaque obligation. La pénurie est alors collective. La suppression de la restitution entre époques provoque 19 faux refus. L'assimilation d'une étiquette à une origine perd 43 dossiers.

**N3.** Sur 576 problèmes, 397 ensembles de comparaisons sont justifiés, dont 205 autorisent au moins un essai discriminant unique et 192 démontrent qu'aucun essai proposé ne suffit à lui seul. Sur les 179 restants, 111 pénuries résistent au graphe optimiste et 68 appellent une observation. Les liens à vérifier sont localisés. Leur acquisition ultérieure reste à éprouver. En obligeant deux conclusions dépendantes à consommer deux origines distinctes, ou à ne jamais réemployer un service libéré, le bras exclusif perd 22 dossiers de la dernière série.

**Un gain de conclusion avec moins de lectures.** Le choix local avec profils effectue 2 297 consultations, dont 606 restent dans des dossiers inachevés. La réservation complète en entreprend 2 130, toutes dans des dossiers achevés. L'avantage en dossiers sur le retrait payé se distribue en 22, 57, 30 et 7 sans perte. Parmi les 192 problèmes à origines indépendantes, la première consultation change 68 fois, avec 57 dossiers terminés en plus et 29 décisions d'expérience possibles en plus. Dans la série masquée, les réponses partielles d'un dossier ouvert peuvent rester utiles à une enquête ultérieure. Leur perte potentielle est encore à mesurer.

## Coût et alternatives

| Configuration | Dossiers clos | Expériences possibles | Unités de transition | Avant réception et contrôle | Plafond des appariements imputé | Tests débités |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Premier choix avec profils | 449 | 153 | 565 266 | 425 949 | 0 | 7 201 |
| Réservation payée sans autorité | 449 | 153 | 825 873 | 686 556 | 250 913 | 9 398 |
| Réservation et profils | 565 | 205 | 842 951 | 701 472 | 265 950 | 9 404 |
| Réservation guidée | 565 | 205 | 763 079 | 621 600 | 265 950 | 7 100 |
| Appariement simultané avec profils | 565 | 205 | 698 063 | 556 634 | 131 866 | 7 839 |
| Résidu recalculé avec profils | 565 | 205 | 885 080 | 743 601 | 293 735 | 10 126 |

L'enveloppe des appariements est incluse dans le coût avant contrôle. La phase de réception et de contrôle utilise le même compte. Pic de 16 branches sur 32 pour le bras libre, aucune coupure. L'appariement simultané économise 144 888 unités comptables face à la réservation successive. Il choisit une autre première offre dans 156 dossiers. L'ordre inverse des offres change la première consultation 438 fois sans perte de couverture. Inverser les producteurs de profils conserve les décisions. L'appel guidé et le recalcul direct retrouvent exactement les consultations du bras libre. Les profils ont une valeur face à leur retrait. Leur indexation n'a pas montré de supériorité propre face aux mêmes indications données directement.

Ces unités sont des majorants déclarés pour le noyau non instrumenté. Le relevé CPU du premier passage, avec les seize exemples, donne 111 ms pour le bras libre, 141 pour le simultané et 142 pour le recalcul. Une seule série chronométrée ne permet aucune conclusion de vitesse. Les plafonds initiaux sont identiques.

## Niveau de preuve

- **Filiation vérifiée.** Le noyau TS de l'essai historique est utilisé dans la salle de cette expérience. Le premier apport N3 est affecté à la ligne « éviter » dans la [matrice dérivée](evidence/U919b-matrix.json.gz). Cinq lignes sur 32 ont une pièce N2 et une a une pièce N3. Ces comptes ne mesurent aucune complétude.
- **Apport humain.** La traduction en témoins de preuve, les règles d'emploi, la liste des obligations, la propriété de disjonction et le catalogue de services sont fournis.
- **Construction exécutée.** Le lecteur interroge le catalogue par effet, lie les bénéficiaires et les époques, calcule la pénurie ou les réservations, acquiert les prévisions sélectionnées et reconstruit les possibilités de test.
- **Portée.** Les cas sont engendrés par les mêmes conventions de service. Aucune induction durable, attribution à la seule taille de l'atlas ou résolution indépendante d'un univers inconnu. H, le pilote par défaut, les mémoires natives, U447z et les jeux réservés sont inchangés. La priorité suivante est la survie des preuves lors de la réception et de la reprise, y compris le cas où réserver davantage est nuisible.

## Reproduction

~~~sh
node scripts/unified/relational/reservation-study.mjs --review
node scripts/unified/relational/reservation-study.mjs
node scripts/unified/relational/pico-consultation.mjs
node --test tests/unified/warrant-allocation.test.mjs
~~~

Deux passages identiques hors chronométrage. Empreinte des treize bras, exemples compris, `0ab7efd868e64843802ff1c0f58ebf3cb931e63ef679d858fdd06362449f5a67`. Le vérificateur extérieur réénumère les petites affectations, confirme les témoins de pénurie et recalcule les conséquences des consultations délivrées. Les sorties du générateur et de l'examinateur restent hors des imports du lecteur.
