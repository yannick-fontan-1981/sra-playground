# U888b · De trois mesures à un trajet prévu dès l'ouverture

[Gel](U888-protocole.md) · [Fiche N1, N2 et N3](distillation/SC25.md) · [40 parcours appariés](evidence/U888b-general.json.gz) · [Contrôles](evidence/U888b-cases.json.gz) · [270 niveaux](evidence/U888b-levels.json.gz) · [Croissance et liens](evidence/U888b-growth.json.gz)

**Réemploi hors de la situation révélatrice.** K instruit reconstitue le quatrième niveau de SC25 au premier geste. Une transformation d'échelle puis une libération à distance sont intégrées à une même prévision de 21 gestes. Les deux niveaux suivants utilisent aussi un déplacement non local. Les trois associations ont été mesurées séparément dans la même partie. La lecture et les familles de changements possibles ont été enseignées. Le gain concerne un départ de développement. Les deux nouveaux apports ne changent aucun autre parcours.

## Référence cumulative

| Même départ | Jeux terminés sur 40 | Niveaux sur 270 | Gestes |
| --- | ---: | ---: | ---: |
| K contemporain, cours vide | 15 | 119 | 4 087 |
| K précédent U886b | 27 | 189 | 4 883 |
| K instruit U888a | 28 | 195 | 5 008 |
| Nouvelle instance sans état de partie | 28 | 195 | 5 008 |
| Apports observateurs | 15 | 119 | 4 080 |
| Raccordement coupé | 15 | 119 | 4 087 |

Sur les 200 parcours appariés puis les 80 contrôles natifs, rejeu et lecture des coûts. Les 39 trajectoires autres que SC25 sont conservées geste par geste par rapport à U886b. Face au cours vide, 119 crédits préservés, 13 premières additions et 63 crédits ultérieurs rendus accessibles, sans compter ces derniers comme 63 transferts indépendants. Les droits restent limités aux 40 ouvertures.

## Où le raisonnement diffère

| Contrôle sur SC25 | Niveaux | Conséquence |
| --- | ---: | --- |
| Cours antérieur ou aucune des deux nouvelles clauses | 0 | Deux commandes directionnelles |
| Transformation sans possibilité de saisie | 0 | Même rupture initiale |
| Transcription seule | 3 | Les associations sont mesurées. Au geste 35 la recherche de déplacements ordinaires ne produit pas de suite complète |
| Deux clauses | 6 | 127 gestes et quinze réutilisations |
| Sans prémisse d'équivalence | 0 | La consultation échoue dès l'ouverture |
| Sans reprise après silence ou à pas uniforme | 0 | Arrêt après un ou six gestes |
| Sans visée, puis sans obstacle au signal dans un bras séparé | 2 et 3 | Deux moyens non vérifiés à distance |
| Sans possibilité inverse | 4 | La première croissance nécessaire manque |
| Sans rappel entre niveaux | 6 | 139 gestes, onze mesures d'association au lieu de trois |
| Ordre d'inscription inverse | 6 | Les 127 commandes couvrent les mêmes étapes, le premier clic diffère |

Interaction en niveaux des deux apports **6 − 3 − 0 + 0 = 3**. L'étape de consultation utilise l'équivalence et la transcription. La clause de recomposition intervient dans la génération des transitions planifiées. Compter uniquement les clauses de la preuve de consultation manquerait son effet. Programmer les relations possibles, faire constater leur activation et apprendre leur liaison sont trois opérations distinctes.

Les 18 applications comportent trois mesures et quinze réemplois. Les 75 poses intermédiaires annoncées concordent et les six crédits ferment le trajet attendu. Prévision réfutée au premier clic, traité par un seul nouvel essai. Les mêmes commandes sont produites par le direct, la consultation à plat et le préfixe réduit. L'ordre tardif de consultation ou la recherche limitée à une seule prémisse empêchent le départ.

**Un coût masqué par le score.** En ignorant la phase de l'agrandissement, les prévisions 82 et 110 sont démenties. K conserve l'objectif et change la suite calculée depuis le nouvel état. Les gestes finalement joués restent identiques. Le nombre total de développements atteint 9 117 contre 3 506. Une destination confondue au geste 113 entraîne 492 développements de plus sur le parcours. Les deux effets sont mesurés séparément. L'oubli utilise 3 375 développements et 169 628 transitions contre 3 506 et 181 946 avec rappel, malgré douze gestes de plus. L'économie de commandes n'est donc pas une économie uniforme de calcul.

A+B actif, 5 020 consultations, 555 621 développements, 456 recherches, 15 986 076 transitions, 338 investigations, 396 sondes, 119 224 tests et 32 branches au maximum. Temps complet p95 de 15,51 ms, pointe à 989 ms sur cette passe. Pas de conclusion de vitesse globale.

## Évolution du patrimoine

- G produit les séquences de saisie et les suites d'opérations depuis les effets mesurés. L'inverse est proposé par le programme et éprouvé lors de la reprise de taille.
- M retrouve la relation d'échelle dans la consultation. Elle sert dans DAME et SC25, où son retrait coûte six niveaux à chacun. Dans les deux cas l'application a été guidée. Les liens L23 et L24 concernent la même prémisse. La comparaison seule ne prouve aucune découverte autonome de cette filiation.
- R oppose une marque locale à une modification collective et rend visible l'essai à répéter. Une absence de changement ne justifie pas en général de répéter.
- E et HK. Les 900 formes sont conservées, dont 18 distinctes apparaissent dans les appels. Les 38 clauses comprennent deux nouvelles déclarations et une nouvelle chaîne de consultation enregistrée, sur 16 chaînes distinctes. La réutilisation des deux clauses ailleurs n'est pas acquise. Les liens L25 à L27 documentent les limites sur DAME, STCK et CONN.
- Audit inverse. Quatre premières ruptures sans opérateur ancré, trois sans différence atteignable et cinq coupures de capacité. AS66 donne l'occasion de chercher quand un mouvement cesse d'être une simple translation de l'acteur. En C séparé, poursuivre la sélection d'une expérience qui bénéficie aussi à une tâche future.

D et confirmations restent fermés. H, U447z, pilote, site et droits inchangés. Aucun apprentissage persistant entre parties natives. AC en pause.

## Vérifier la remise

Node 24. Les deux campagnes et le dossier source sont décrits dans le [protocole](U888-protocole.md). Les commandes suivantes relisent les archives et le registre.

```sh
node scripts/unified/transmission/transcription-results.mjs
node scripts/unified/transmission/transcription-growth.mjs
node --max-old-space-size=5120 scripts/unified/distillation-register.mjs
node --test --test-concurrency=1 tests/unified/cross-readings.test.mjs tests/unified/serial-exchange.test.mjs tests/unified/growth-inventory.test.mjs tests/unified/series-growth.test.mjs tests/unified/cohort-exchange.test.mjs tests/unified/cohort-growth.test.mjs tests/unified/composed-services.test.mjs tests/unified/projected-sequences.test.mjs tests/unified/pattern-growth.test.mjs tests/unified/invent-observations.test.mjs tests/unified/service-acquisition.test.mjs tests/unified/translated-actions.test.mjs tests/unified/transcription-growth.test.mjs tests/unified/disagreement-value.test.mjs tests/unified/useful-report.test.mjs
```
