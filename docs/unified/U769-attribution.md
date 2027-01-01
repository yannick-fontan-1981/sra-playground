# U769b · Quelles propositions ont fait la différence sur les 40 réussites historiques ?

[Mandat](GSA-distillation-bidirectionnelle.md) · [Protocole gelé](U769-protocole.md) · [Registre par jeu](distillation/registre.md) · [Preuves](evidence/U769b-authority.json.gz) · [Vérificateur](../../scripts/unified/historical-verdict.mjs)

H reproduit les 40 victoires, les 270 niveaux, les 7 078 gestes et chaque dossier de décision U722b. Sur 67 retraits fixés avant expérience, 61 font disparaître la relation élue. Parmi eux 39 coûtent au moins un niveau, sur 31 jeux et 21 relations. Dans les 22 autres, huit réduisent le nombre de gestes, sept le maintiennent et sept l’augmentent. Les six cas restants sont des témoins négatifs. Une perte mesure ici la dépendance à un droit de proposition dans cette politique et avec ce budget. Elle ne prouve ni que tout solveur en a besoin, ni qu’un calcul de cette famille a disparu.

| Développement | Jeux | Paires | Relation disparue | Geste ou arrêt différent | Perte de niveau | Jeux affectés |
|---|---:|---:|---:|---:|---:|---:|
| A | 10 | 22 | 16 | 13 | 9 | 8 |
| B | 30 | 45 | 45 | 45 | 30 | 23 |

Le groupe 42 est présent en A et en B. Il ne s’agit pas de deux échantillons indépendants. Aucun cas du jury. Dans 16 paires le premier changement de relation précède la première différence de commande. Dans trois autres, le décideur change avec des gestes et des retours identiques. Six fois le dossier entier est identique. Aucun score n’est additionné entre retraits du même jeu.

## Ce que le retrait établit

- Le mouvement relatif manque dans huit des onze essais qui le privent de nomination. Sur SS07 il reste deux niveaux, sur SS10 aucun. Sur DIM6 la relation ne gouvernait que deux gestes et son retrait ne change aucune commande. Le contact, lui, change le niveau atteint dès le premier départ. Il faut distinguer la fonction, son porteur et le moment où ce porteur peut changer. [Retour dans K et contre-exemple](distillation/DIM6.md).
- Sur LS20, le retrait du changement de propriété agit sur le raisonnement au geste 17 et sur la commande au geste 21. Il reste un niveau sur sept. Priver la découverte de nomination économise 18 gestes au dernier niveau, alors que la même intervention coûte un niveau sur LS19. Chercher ce qu’une exploration peut encore départager avant de payer le détour.
- La perte de vitesse peut être substantielle à score égal. Sur LOGI le recours aux itinéraires fait passer le coût de 239 à 16 gestes. Sur CATL et HOLE son retrait économise quatre et un gestes. Cette famille ne peut pas bénéficier d’une priorité inconditionnelle.
- Dans les quatre retraits de la mise en correspondance, les 75 commandes de FT09 deviennent 74 décisions d’accès et une sonde. Sur DNOI, RLAI et SYME, le même mécanisme prend 54, 16 et 72 décisions. Les quatre jeux sont encore terminés. Le [filtre ordinaire](../../src/gsa/factors/relations.mjs#L245) précède des [décisions de secours](../../src/gsa/factors/agent.mjs#L1431). Les six retraits nommés access laissent leurs 211 décisions et tous leurs dossiers identiques. Ces retraits ne testent donc pas une suppression effective de ce secours.

## Comment lire chaque fiche

Les numéros de gestes partent de 1 au début du jeu. La colonne Relation donne le premier changement de relation sur le préfixe commun. La suivante donne le premier geste ou arrêt différent avec la substitution à cet instant. Avant ce geste, chaque action et chaque image publique sont vérifiées identiques. Le nom lié renvoie à un producteur ou à la fonction commune, plusieurs producteurs pouvant partager le même nom. Les commandes chiffrées désignent une action native, les couples une position de clic. CPU en secondes par processus. Les écarts de temps sur un seul passage concurrent ne sont pas une mesure de vitesse robuste.

Les fiches désignent la première condition à éprouver. Pour la montée, conserver la version H, séparer les calculs de l’élection, isoler la condition identifiée et la tester sur une autre situation. Pour la descente, faire produire le projet à partir des seuls faits et des besoins, puis retirer le lien effectif et tester le cas où il faut s’abstenir. Le calcul direct et la règle simple restent nécessaires. Les autres versions ont leurs propres verdicts dans le registre. Aucun parent n’a été modifié par cet audit.

## AMZE

B · groupe 75 · H 6/6 en 34 gestes · 4,00 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [itinerary](../../src/gsa/factors/courses.mjs) · cours conditionnel | 34 → 0 | 1 · itinerary → responseTo | 1 (N1) · (19,31) → (17,19) · itinerary → responseTo | 0/6 | 80 | 6,30 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Vérifier la validité du prochain pas et la ressource à préserver, y compris quand le plus court trajet la consomme.

## AS66

B · groupe 15 · H 9/9 en 78 gestes · 12,80 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [field](../../src/gsa/factors/field-study.mjs) · loi de déplacement | 78 → 0 | 1 · field → response | 4 (N2) · 4 → 3 · field → response | 4/9 | 137 | 15,64 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Confronter deux causes du même déplacement à une immobilisation prédite par une seule.

## CATL

B · groupe 19 · H 6/6 en 52 gestes · 5,09 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [induction](../../src/gsa/factors/examples.mjs) · induction par contexte | 48 → 0 | 2 · induction → responseTo | 2 (N1) · (43,52) → (10,7) · induction → responseTo | 0/6 | 13 | 3,27 |
| [itinerary](../../src/gsa/factors/courses.mjs) · cours conditionnel | 4 → 0 | 1 · itinerary → induction | 1 (N1) · (16,52) → (43,52) · itinerary → induction | 6/6 | 48 | 5,72 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Éprouver une même géométrie sous deux conventions de lecture distinctes.

## CATR

B · groupe 24 · H 6/6 en 33 gestes · 5,56 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [contributions](../../src/gsa/factors/superposition.mjs) · effet conjoint de réglages | 33 → 0 | 1 · contributions → responseTo | 1 (N1) · (31,47) → (22,29) · contributions → responseTo | 0/6 | 80 | 5,75 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Faire varier une contribution avec et sans dépendance à un autre réglage.

## CAVA

B · groupe 39 · H 6/6 en 84 gestes · 5,92 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [contact](../../src/gsa/factors/relations.mjs) · contact projeté | 84 → 0 | 1 · contact → responseTo | 2 (N1) · (27,49) → (13,49) · contact → responseTo | 0/6 | 12 | 2,23 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Comparer le même contact comme but, moyen et empêchement avec des coûts de détour distincts.

## CONN

B · groupe 61 · H 6/6 en 41 gestes · 7,08 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [occupation](../../src/gsa/factors/occupation.mjs) · prolongement d’une disposition | 41 → 0 | 1 · occupation → responseTo | 1 (N1) · (15,13) → (5,34) · occupation → responseTo | 3/6 | 265 | 15,33 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Distinguer la condition minimale et la répétition déjà présente avant toute action.

## DAME

B · groupe 55 · H 6/6 en 59 gestes · 6,28 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [lineContact](../../src/gsa/factors/contact-study.mjs) · sélection et portée | 59 → 0 | 1 · lineContact → responseTo | 1 (N1) · (24,26) → (38,43) · lineContact → responseTo | 0/6 | 12 | 2,45 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Comparer une sélection qui révèle les adresses avec une sélection qui déplace aussi un porteur.

## DICO

B · groupe 23 · H 6/6 en 62 gestes · 13,02 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [diagnosis](../../src/gsa/factors/diagnosis.mjs) · réponse transitoire | 62 → 0 | 1 · diagnosis → responseTo | 1 (N1) · (6,3) → (23,26) · diagnosis → responseTo | 2/6 | 93 | 8,56 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Opposer une réponse provisoire informative à un changement sans conséquence stable.

## DIM6

A · groupe 68 · H 8/8 en 279 gestes · 28,36 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [access](../../src/gsa/factors/relations.mjs) · accès après arbitrage | 191 → 191 | identique | aucun écart | 8/8 | 279 | 26,81 |
| [contact](../../src/gsa/factors/relations.mjs) · contact projeté | 53 → 0 | 16 · contact → response | 20 (N1) · 3 → 1 · contact → access | 0/8 | 80 | 9,59 |
| [registration](../../src/gsa/factors/alignment.mjs) · alignement récurrent | 12 → 0 | 29 · registration → access | aucun écart | 8/8 | 279 | 27,28 |
| [relative](../../src/gsa/factors/relational-motion.mjs) · mouvement relatif | 2 → 0 | 69 · relative → access | aucun écart | 8/8 | 279 | 27,58 |
| [response](../../src/gsa/factors/relations.mjs) · sonde de déplacement | 7 → 0 | 12 · response → access | 32 (N1) · 1 → 4 · access → access | 8/8 | 277 | 27,42 |
| [transformation](../../src/gsa/factors/accord.mjs) · changement de propriété | 14 → 0 | 7 · access → contact | aucun écart | 8/8 | 279 | 27,08 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Comparer le même contact comme but, moyen et empêchement avec des coûts de détour distincts.

## DNOI

B · groupe 58 · H 6/6 en 59 gestes · 5,84 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [reconciliation](../../src/gsa/factors/insets.mjs) · contraintes de correspondance | 59 → 0 | 1 · reconciliation → access | 4 (N2) · (25,53) → (25,11) · reconciliation → access | 6/6 | 61 | 5,66 |

**Vers le parent.** Hypothèse, secours à distinguer. **Vers un descendant.** Réemploi à tester. Dissocier une valeur absolue d’une relation à un exemple et isoler le secours.

## FITE

B · groupe 14 · H 6/6 en 49 gestes · 7,92 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [endurance](../../src/gsa/factors/survival.mjs) · danger en mouvement | 47 → 0 | 1 · endurance → response | 1 (N1) · 4 → 1 · endurance → response | 6/6 | 105 | 13,25 |

**Vers le parent.** Hypothèse, secours à distinguer. **Vers un descendant.** Réemploi à tester. Comparer l’attente et le départ à durée égale avec une menace autonome.

## FT09

B · groupe 66 · H 6/6 en 75 gestes · 5,88 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [reconciliation](../../src/gsa/factors/insets.mjs) · contraintes de correspondance | 75 → 0 | 1 · reconciliation → access | 43 (N5) · (24,6) → (40,46) · reconciliation → access | 6/6 | 75 | 7,08 |

**Vers le parent.** Hypothèse, secours à distinguer. **Vers un descendant.** Réemploi à tester. Dissocier une valeur absolue d’une relation à un exemple et isoler le secours.

## HOLE

B · groupe 34 · H 6/6 en 71 gestes · 9,23 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [assignment](../../src/gsa/factors/topology.mjs) · séparation topologique | 70 → 0 | 2 · assignment → responseTo | 2 (N1) · (22,59) → (2,6) · assignment → responseTo | 0/6 | 10 | 2,36 |
| [itinerary](../../src/gsa/factors/courses.mjs) · cours conditionnel | 1 → 0 | 1 · itinerary → assignment | 1 (N1) · (14,10) → (22,59) · itinerary → assignment | 6/6 | 70 | 8,72 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Opposer une frontière nécessaire à deux régions seulement contiguës.

## LOGI

B · groupe 70 · H 6/6 en 16 gestes · 2,77 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [itinerary](../../src/gsa/factors/courses.mjs) · cours conditionnel | 16 → 0 | 1 · itinerary → responseTo | 1 (N1) · (49,50) → (47,41) · itinerary → responseTo | 6/6 | 239 | 12,45 |

**Vers le parent.** Hypothèse, secours à distinguer. **Vers un descendant.** Réemploi à tester. Vérifier la validité du prochain pas et la ressource à préserver, y compris quand le plus court trajet la consomme.

## LS19

B · groupe 66 · H 8/8 en 336 gestes · 55,41 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [contact](../../src/gsa/factors/relations.mjs) · contact projeté | 4 → 0 | 3 · contact → response | 4 (N1) · 1 → 3 · contact → response | 8/8 | 338 | 52,08 |
| [discovery](../../src/gsa/factors/survey.mjs) · nouveau point de vue | 22 → 0 | 280 · discovery → response | 283 (N8) · 2 → 3 · discovery → contact | 7/8 | 342 | 50,38 |
| [response](../../src/gsa/factors/relations.mjs) · sonde de déplacement | 11 → 0 | 1 · response → access | 1 (N1) · 4 → 1 · response → access | 8/8 | 341 | 54,14 |
| [transformation](../../src/gsa/factors/accord.mjs) · changement de propriété | 299 → 0 | 6 · transformation → correspondence | 10 (N2) · 4 → 3 · transformation → contact | 1/8 | 45 | 4,28 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Inverser la dépendance entre accès à une opération et propriété nécessaire à la suite.

## LS20

B · groupe 66 · H 7/7 en 411 gestes · 53,25 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [contact](../../src/gsa/factors/relations.mjs) · contact projeté | 9 → 0 | 4 · contact → response | 5 (N1) · 3 → 4 · contact → response | 0/7 | 20 | 2,64 |
| [correspondence](../../src/gsa/factors/relations.mjs) · atteinte d’une cible liée | 5 → 0 | 12 · correspondence → response | 12 (N1) · 1 → 4 · correspondence → response | 0/7 | 20 | 3,06 |
| [discovery](../../src/gsa/factors/survey.mjs) · nouveau point de vue | 21 → 0 | 309 · discovery → contact | 309 (N7) · 2 → 3 · discovery → contact | 7/7 | 393 | 44,66 |
| [response](../../src/gsa/factors/relations.mjs) · sonde de déplacement | 15 → 0 | 1 · response → access | 1 (N1) · 2 → 1 · response → access | 3/7 | 155 | 11,83 |
| [transformation](../../src/gsa/factors/accord.mjs) · changement de propriété | 361 → 0 | 17 · transformation → correspondence | 21 (N2) · 4 → 2 · transformation → response | 1/7 | 72 | 7,66 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Comparer le même contact comme but, moyen et empêchement avec des coûts de détour distincts.

## MEMO

B · groupe 77 · H 6/6 en 60 gestes · 3,84 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [itinerary](../../src/gsa/factors/courses.mjs) · cours conditionnel | 60 → 0 | 1 · itinerary → responseTo | 1 (N1) · (32,30) → (31,30) · itinerary → responseTo | 0/6 | 15 | 3,13 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Vérifier la validité du prochain pas et la ressource à préserver, y compris quand le plus court trajet la consomme.

## MIND

B · groupe 62 · H 6/6 en 80 gestes · 3,73 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [binding](../../src/gsa/factors/inferences.mjs) · liaison d’une commande | 79 → 0 | 2 · binding → responseTo | 2 (N1) · (4,54) → (4,46) · binding → responseTo | 0/6 | 13 | 2,98 |
| [responseTo](../../src/gsa/factors/relations.mjs) · sonde adressée | 1 → 0 | 1 · responseTo → activation | 1 (N1) · (4,54) → 5 · responseTo → activation | 0/6 | 1 | 1,72 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Éprouver la stabilité du lien après permutation des destinataires.

## REWI

B · groupe 17 · H 6/6 en 18 gestes · 4,14 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [itinerary](../../src/gsa/factors/courses.mjs) · cours conditionnel | 18 → 0 | 1 · itinerary → responseTo | 1 (N1) · 5 → (39,48) · itinerary → responseTo | 0/6 | 80 | 7,81 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Vérifier la validité du prochain pas et la ressource à préserver, y compris quand le plus court trajet la consomme.

## RLAI

B · groupe 22 · H 6/6 en 16 gestes · 3,53 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [reconciliation](../../src/gsa/factors/insets.mjs) · contraintes de correspondance | 16 → 0 | 1 · reconciliation → access | 8 (N4) · (9,54) → (24,37) · reconciliation → access | 6/6 | 16 | 2,94 |

**Vers le parent.** Hypothèse, secours à distinguer. **Vers un descendant.** Réemploi à tester. Dissocier une valeur absolue d’une relation à un exemple et isoler le secours.

## SB26

B · groupe 66 · H 8/8 en 124 gestes · 7,58 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [distribute](../../src/gsa/factors/commitments.mjs) · distribution sous contraintes | 123 → 0 | 2 · distribute → reset | 2 (N1) · (28,29) → reset · distribute → reset | 0/8 | 80 | 5,91 |
| [responseTo](../../src/gsa/factors/relations.mjs) · sonde adressée | 1 → 0 | 1 · responseTo → activation | 1 (N1) · (19,58) → 5 · responseTo → activation | 0/8 | 65 | 3,00 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Comparer une distribution commune à plusieurs interprétations et un choix local irréversible.

## SC25

B · groupe 66 · H 6/6 en 127 gestes · 13,55 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [diagram](../../src/gsa/factors/writing.mjs) · signe et intervention | 127 → 0 | 1 · diagram → responseTo | 1 (N1) · (30,50) → (25,55) · diagram → responseTo | 0/6 | 22 | 3,83 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Comparer deux signes de même forme dont l’un réagit après un délai.

## SEQN

B · groupe 38 · H 6/6 en 47 gestes · 7,28 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [itinerary](../../src/gsa/factors/courses.mjs) · cours conditionnel | 47 → 0 | 1 · itinerary → response | 1 (N1) · 1 → 4 · itinerary → response | 1/6 | 86 | 9,41 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Vérifier la validité du prochain pas et la ressource à préserver, y compris quand le plus court trajet la consomme.

## SERI

B · groupe 44 · H 6/6 en 24 gestes · 5,17 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [completeValue](../../src/gsa/factors/missing.mjs) · valeur manquante | 24 → 0 | 1 · completeValue → contact | 1 (N1) · (41,54) → (37,5) · completeValue → contact | 0/6 | 80 | 19,28 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Comparer une édition à distance et une édition sous le foyer actif.

## SKBN

B · groupe 5 · H 6/6 en 114 gestes · 14,83 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [contact](../../src/gsa/factors/relations.mjs) · contact projeté | 2 → 0 | 3 · contact → response | 3 (N1) · 1 → 3 · contact → response | 6/6 | 157 | 17,88 |
| [dependent](../../src/gsa/factors/companion.mjs) · placement conjoint | 109 → 0 | 6 · dependent → response | 9 (N1) · 3 → 4 · dependent → contact | 6/6 | 124 | 16,47 |
| [response](../../src/gsa/factors/relations.mjs) · sonde de déplacement | 2 → 0 | 1 · response → access | 1 (N1) · 3 → 1 · response → access | 6/6 | 112 | 14,34 |

**Vers le parent.** Hypothèse, secours à distinguer. **Vers un descendant.** Réemploi à tester. Tester la dissociation temporaire de deux participants et la reprise de leur relation.

## SS02

B · groupe 42 · H 8/8 en 444 gestes · 113,75 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [dependent](../../src/gsa/factors/companion.mjs) · placement conjoint | 312 → 0 | 95 · dependent → response | 96 (N4) · 1 → 2 · dependent → response | 3/8 | 190 | 59,41 |
| [relative](../../src/gsa/factors/relational-motion.mjs) · mouvement relatif | 132 → 0 | 1 · relative → coupled | 52 (N3) · 4 → 1 · relative → coupled | 2/8 | 98 | 34,48 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Chercher si la fonction exige le même porteur ou seulement une position relative préservée.

## SS03

A · groupe 42 · H 8/8 en 475 gestes · 53,70 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [access](../../src/gsa/factors/relations.mjs) · accès après arbitrage | 3 → 3 | identique | aucun écart | 8/8 | 475 | 58,37 |
| [relative](../../src/gsa/factors/relational-motion.mjs) · mouvement relatif | 472 → 0 | 1 · relative → coupled | 1 (N1) · 1 → 2 · relative → coupled | 7/8 | 501 | 66,30 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Chercher si la fonction exige le même porteur ou seulement une position relative préservée.

## SS04

A · groupe 42 · H 8/8 en 402 gestes · 34,91 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [contact](../../src/gsa/factors/relations.mjs) · contact projeté | 8 → 0 | 2 · contact → relative | 2 (N1) · 2 → 4 · contact → relative | 8/8 | 397 | 34,50 |
| [relative](../../src/gsa/factors/relational-motion.mjs) · mouvement relatif | 394 → 0 | 1 · relative → coupled | 1 (N1) · 1 → 4 · relative → coupled | 8/8 | 397 | 41,11 |

**Vers le parent.** Hypothèse, secours à distinguer. **Vers un descendant.** Réemploi à tester. Chercher si la fonction exige le même porteur ou seulement une position relative préservée.

## SS05

A · groupe 42 · H 8/8 en 379 gestes · 47,64 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [relative](../../src/gsa/factors/relational-motion.mjs) · mouvement relatif | 379 → 0 | 1 · relative → coupled | 280 (N7) · 4 → 2 · relative → coupled | 8/8 | 379 | 50,80 |

**Vers le parent.** Hypothèse, secours à distinguer. **Vers un descendant.** Réemploi à tester. Chercher si la fonction exige le même porteur ou seulement une position relative préservée.

## SS06

A · groupe 42 · H 8/8 en 346 gestes · 71,66 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [access](../../src/gsa/factors/relations.mjs) · accès après arbitrage | 10 → 10 | identique | aucun écart | 8/8 | 346 | 74,33 |
| [relative](../../src/gsa/factors/relational-motion.mjs) · mouvement relatif | 336 → 0 | 1 · relative → coupled | 1 (N1) · 2 → (12,30) · relative → coupled | 2/8 | 214 | 51,86 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Chercher si la fonction exige le même porteur ou seulement une position relative préservée.

## SS07

A · groupe 42 · H 8/8 en 569 gestes · 77,27 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [relative](../../src/gsa/factors/relational-motion.mjs) · mouvement relatif | 569 → 0 | 1 · relative → access | 1 (N1) · 1 → (15,18) · relative → access | 2/8 | 135 | 21,36 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Chercher si la fonction exige le même porteur ou seulement une position relative préservée.

## SS08

A · groupe 42 · H 8/8 en 279 gestes · 39,02 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [access](../../src/gsa/factors/relations.mjs) · accès après arbitrage | 1 → 1 | identique | aucun écart | 8/8 | 279 | 39,11 |
| [relative](../../src/gsa/factors/relational-motion.mjs) · mouvement relatif | 278 → 0 | 1 · relative → coupled | 1 (N1) · 4 → (30,21) · relative → coupled | 4/8 | 262 | 49,52 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Chercher si la fonction exige le même porteur ou seulement une position relative préservée.

## SS09

A · groupe 42 · H 8/8 en 393 gestes · 67,34 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [access](../../src/gsa/factors/relations.mjs) · accès après arbitrage | 4 → 4 | identique | aucun écart | 8/8 | 393 | 67,03 |
| [relative](../../src/gsa/factors/relational-motion.mjs) · mouvement relatif | 388 → 0 | 1 · relative → coupled | 1 (N1) · 1 → 5 · relative → coupled | 0/8 | 184 | 26,92 |
| [response](../../src/gsa/factors/relations.mjs) · sonde de déplacement | 1 → 0 | 178 · response → responseTo | 178 (N6) · 4 → (21,30) · response → responseTo | 5/8 | 321 | 57,67 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Chercher si la fonction exige le même porteur ou seulement une position relative préservée.

## SS10

A · groupe 42 · H 8/8 en 618 gestes · 89,05 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [access](../../src/gsa/factors/relations.mjs) · accès après arbitrage | 2 → 2 | identique | aucun écart | 8/8 | 618 | 96,25 |
| [relative](../../src/gsa/factors/relational-motion.mjs) · mouvement relatif | 616 → 0 | 1 · relative → responseTo | 1 (N1) · 1 → (26,23) · relative → responseTo | 0/8 | 160 | 12,91 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Chercher si la fonction exige le même porteur ou seulement une position relative préservée.

## SS18

A · groupe 42 · H 8/8 en 425 gestes · 101,13 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [relative](../../src/gsa/factors/relational-motion.mjs) · mouvement relatif | 425 → 0 | 1 · relative → coupled | 1 (N1) · 2 → 1 · relative → coupled | 1/8 | 121 | 58,28 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Chercher si la fonction exige le même porteur ou seulement une position relative préservée.

## STCK

B · groupe 27 · H 6/6 en 41 gestes · 4,47 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [orderedResponses](../../src/gsa/factors/register-study.mjs) · ordre des effets | 41 → 0 | 1 · orderedResponses → responseTo | 1 (N1) · (5,50) → (4,38) · orderedResponses → responseTo | 0/6 | 8 | 2,11 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Vérifier si permuter les interventions commute ou modifie la prochaine commande utile.

## SYME

B · groupe 59 · H 6/6 en 78 gestes · 6,74 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [reconciliation](../../src/gsa/factors/insets.mjs) · contraintes de correspondance | 78 → 0 | 1 · reconciliation → access | 1 (N1) · (13,23) → (37,5) · reconciliation → access | 6/6 | 78 | 6,44 |

**Vers le parent.** Hypothèse, secours à distinguer. **Vers un descendant.** Réemploi à tester. Dissocier une valeur absolue d’une relation à un exemple et isoler le secours.

## THER

B · groupe 35 · H 6/6 en 25 gestes · 3,81 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [itinerary](../../src/gsa/factors/courses.mjs) · cours conditionnel | 25 → 0 | 1 · itinerary → responseTo | 1 (N1) · (35,35) → (31,49) · itinerary → responseTo | 1/6 | 123 | 7,61 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Vérifier la validité du prochain pas et la ressource à préserver, y compris quand le plus court trajet la consomme.

## TR87

B · groupe 66 · H 6/6 en 154 gestes · 18,28 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [coincidence](../../src/gsa/factors/relations.mjs) · coïncidence de positions | 3 → 0 | 26 · coincidence → completeValue | 26 (N2) · 4 → 3 · coincidence → completeValue | 6/6 | 149 | 20,59 |
| [completeValue](../../src/gsa/factors/missing.mjs) · valeur manquante | 151 → 0 | 1 · completeValue → response | 1 (N1) · 1 → 3 · completeValue → response | 0/6 | 32 | 5,84 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Comparer une édition à distance et une édition sous le foyer actif.

## ZIPP

B · groupe 25 · H 6/6 en 101 gestes · 7,50 s CPU.

| Retrait | Élections avant → après | Relation | Geste ou arrêt | Niveaux | Gestes | CPU |
|---|---:|---|---|---:|---:|---:|
| [itinerary](../../src/gsa/factors/courses.mjs) · cours conditionnel | 101 → 0 | 1 · itinerary → responseTo | 1 (N1) · (32,12) → (32,11) · itinerary → responseTo | 0/6 | 80 | 7,55 |

**Vers le parent.** Dépendance sur source, parent à tester. **Vers un descendant.** Réemploi à tester. Vérifier la validité du prochain pas et la ressource à préserver, y compris quand le plus court trajet la consomme.

## Reproduction et limites

Sous Node 24.22.1, la campagne utilise quatre processus de travail, avec un processus neuf par parcours. Révision de calcul `05206bcb52eb3edb752bc95aad8ee21d6a1451db`. Les 107 rejeux contrôlent les 18 368 gestes dont 29 annulations et neuf remises à zéro. Le coût CPU cumulé des pilotes atteint 2578,59 s, dont 1028,31 s pour H. Le maximum d’un processus atteint 1717,5 Mio. Les durées par geste et les branches du solveur historique ne sont pas disponibles dans cette projection. Les preuves conservent coûts, empreintes des déclarations complètes, gestes, retours, origine élue par geste et références des rejeux physiques. Les déclarations intégrales des variantes requièrent la réexécution de la campagne.

```sh
# Dans une copie propre du gel U769a, vers un nouveau dossier
node scripts/unified/historical-withdrawals.mjs ../u-lab/U769-historical 4
# Depuis la version des preuves, si les originaux locaux sont disponibles
node scripts/unified/historical-verdict.mjs ../u-lab/U769-historical
# Vérifications sur les preuves distribuées
node scripts/unified/historical-verdict.mjs
node scripts/unified/historical-report.mjs
node --test tests/unified/common-historical-verdict.test.mjs
```

Une nouvelle campagne a ses propres coûts et empreintes brutes. Lui donner un autre fichier de sortie en deuxième argument du vérificateur. Les gestes doivent concorder avec le témoin. Pour relancer séparément les rejeux physiques de l’archive, passer `--replay` au vérificateur.
