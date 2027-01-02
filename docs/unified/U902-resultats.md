# U902b · Quand un service cesse d’être nécessaire

[Gel et reproduction](U902-protocole.md) · [Six départs et 25 contrôles](evidence/U902b-cases.json.gz) · [40 départs](evidence/U902b-general.json.gz) · [270 niveaux](evidence/U902b-levels.json.gz) · [Filiation et audit inverse](evidence/U902b-growth.json.gz) · [Fiche SS18](distillation/SS18.md)

**K instruit passe de 231 à 232 niveaux, toujours 33 jeux sur 40.** SS18 passe de deux à trois niveaux. Les 39 autres suites de commandes et leurs lectures restent identiques. Résultat de développement sur A+B. Le gain porte sur le cas qui a servi à formuler l’enseignement.

## Une modification avant le geste

À sa 136ᵉ décision, K dispose encore de 103 171 unités de calcul des transitions et comparaisons. Il a trois participants, trois destinations, plusieurs charges et des accès. Trois coupures spatiales exposent chacune un destinataire manquant. Deux passages supposent d’occuper des appuis. Un troisième demande qu’un emplacement soit libre.

Le premier mouvement envisagé, vers le haut, substitue un autre occupant au participant sur une condition. Après cette préparation, il reste à estimer le prix de la suite. Une requête porte sur le **reste à fournir**, en unité d’effort projeté. K retrouve dans l’index le nombre de destinataires interchangeables, la disponibilité présente, celle qui survivrait au départ des porteurs et le calcul de l’exposition puis de la charge vivante. Il écarte notamment une lecture antérieure du même service qui n’a pas la bonne portée temporelle. Le rapprochement des signes, les rôles et la combinaison autorisée sont fournis par le développeur. La demande numérique, les trois coupures, les échéances et la trajectoire sont construites localement. Aucun nom de méthode ni partenaire n’est passé dans la requête.

La continuation explore 35 états et 245 transitions. Elle note 153 configurations. Sur les couples configuration et accès, 161 comparaisons rencontrent une obligation déjà couverte malgré la fermeture et onze rencontrent un accès encore tributaire d’un participant. Ces compteurs portent sur les simulations. Les 33 gestes du projet sont ensuite émis et les 32 retours intermédiaires concordent avec les états calculés au départ. À chaque geste suivant K vérifie le reste du projet. Le dernier geste donne le crédit sans observation terminale exploitable pour la position.

| Accès local | Condition supposée | Seuil observé | Arrivée observée | Changement de condition |
|---|---|---:|---|---|
| 64 | Occupation de 207 et 211 | 145 | 146 sur 63 | 207 libéré au geste 148 |
| 330 | Occupation de 85 et 275 | 154 | 155 sur 350 | 85 libéré au geste 158 |
| 75 | Absence en 72 | 167 | Crédit au geste 168 | 72 libre à partir de 165 |

Les deux premières positions sont encore occupées sur toutes les lectures ultérieures du niveau. Il s’agit d’observations des corps. La polarité des conditions reste une inférence. La programmation d’un arbitre qui libérerait d’office un support à une date prévue serait plus forte que la preuve disponible ici.

## Ce qui change le résultat

| Variante sur SS18 | Niveaux | Gestes | Développements au choix 136 | Unités débitées au choix 136 |
|---|---:|---:|---:|---:|
| Cours précédent | 2 | 135 | 9 921 | 103 171 |
| Profils hérités seuls pour cette demande | 2 | 135 | 5 871 | 103 171 |
| Profil enrichi retrouvé, résultat retiré | 2 | 135 | 5 853 | 103 171 |
| Garder aussi les obligations acquittées | 2 | 135 | 562 | 103 163 |
| Retirer les deux prévisions de disponibilité | 2 | 135 | 539 | 103 169 |
| Ne consulter qu’après la première recherche | 2 | 154 | 2 953 | 71 565 |
| Profil complet dans la continuation | 3 | 171 | 36 | 42 795 |
| Retirer seulement le calcul après départ | 3 | 171 | 37 | 42 957 |
| Calcul direct équipé des mêmes hypothèses | 3 | 171 | 36 | 42 652 |

- **Le moment du raisonnement a un effet causal.** L’appel tardif trouve les mêmes 33 commandes. Après 19 d’entre elles il ne reste que 168 unités au geste 155, contre 28 938 avec l’appel précoce. Le contrôle de la suite s’arrête. La consultation limitée à la continuation suffit. Les coûts comprennent la perception, la préparation et la vérification du projet, avec le même plafond par niveau.
- **Le besoin doit rester révisable.** Le maintien indéfini échoue. Retirer la quantité encore due échoue également. Le demi-pas au seuil est dispensable. Retirer le résultat de la consultation ou le calcul de priorité annule le gain.
- **Le contrôle de disponibilité présente un recouvrement.** Soit la disponibilité courante, soit sa projection après départ suffit à retrouver le parcours. Les deux ensemble donnent 3 niveaux, chaque témoin isolé 3 et leur retrait conjoint 2, pour une interaction de −1. Ce résultat provient de deux moyens substituables pour ce crédit. Le retrait de la projection après départ coûte aussi un développement supplémentaire.
- **Le cours antérieur reste nécessaire.** La seule clause nouvelle et le cours vide donnent chacun 0. Le cours précédent donne 2, le cumul 3, interaction +1. Cinq clauses ensemble reproduisent la suite complète. La comparaison directe consomme 143 unités et onze tests de moins à la décision 136. L’expérience établit l’utilité du calcul et le fonctionnement de la recherche par effets. Elle n’établit aucune supériorité de l’index sur une réécriture équivalente.

## Coûts et portée

| Condition | Jeux sur 40 | Niveaux sur 270 | Gestes | Unités de calcul | Tests | CPU mesuré en s |
|---|---:|---:|---:|---:|---:|---:|
| Sans cours | 15 | 119 | 4 087 | 11 220 489 | 92 340 | 111,88 |
| Passive | 15 | 119 | 4 063 | 11 800 093 | 92 833 | 103,93 |
| Liaison retirée | 15 | 119 | 4 087 | 11 618 911 | 92 516 | 113,17 |
| U901b instruit | 33 | 231 | 5 637 | 19 231 812 | 127 048 | — |
| U902 instruit | 33 | 232 | 5 673 | 19 298 837 | 127 135 | 122,22 |
| Élève neuf avec le même cours | 33 | 232 | 5 673 | 19 298 837 | 127 135 | 124,53 |

Sur les cinq départs officiels, 33/33 en 864 gestes. Sur les 35 autres, 28 jeux et 199/237 en 4 809 gestes. Le cumulateur instruit compte 576 226 développements, 549 recherches, 397 enquêtes et 541 sondes. Maximum 32 branches. Sur 5 680 décisions ou abstentions, les 95ᵉ centiles atteignent 12,49 ms pour la décision et 22,47 ms pour le cycle mesuré, avec un maximum de 2,63 s. Les exécutions se chevauchent et ne permettent pas de classer les vitesses.

**Deux pertes évitées en restreignant le domaine.** Évaluer toute condition inversée, même liée à un autre passage de sens opposé, intervient trop tôt sur le deuxième niveau de SS18. Le résultat retombe à 1/8. Sur SS05, ce seul élargissement de l’examen préalable coûte deux niveaux, sans une seule demande de service complète. Après les mêmes 343 commandes, il reste 100 unités au lieu de 7 691. La version retenue conserve les huit niveaux. Sur les quatre autres contrastes, le cumul ne change aucun geste face à U901b.

## Ce que l'arbre a gagné

- Montée depuis l’enseignement de H, sous forme d’une propriété révisable de durée du besoin. Descente dans les comparaisons par effectif ou identité, pour une fourniture immédiate ou menacée par une réaffectation. Ces variantes sont différenciées hors jeu sur les 4 096 valuations. Une seule combinaison est retenue sur les départs natifs.
- Réemploi horizontal du comptage de U901. L’ancienne notion de visibilité s’applique toujours en amont. L’extension transversale porte sur le même index de services et le même compte de dépenses. Les pertes lors d’une ouverture trop large sont des contre-exemples pertinents pour R et M.
- 53 clauses au lieu de 52, 22 chaînes dans le relevé historique et 18 formes de l’atlas sur 900 dans les preuves. Les huit profils ne sont pas ajoutés au décompte des 900. Liens L117 à L137, avec les cas de non-usage et les comparaisons conditionnelles. Un seul des 40 départs déclenche cette requête, au troisième niveau de la source. La fécondité hors source du nouvel enseignement reste à établir.
- Sur les 270 lignes, 119 préservations face au K sans cours, 20 premiers ajouts, 93 crédits ultérieurs, sept premières ruptures et 31 niveaux non vus. Sur SS18, la première rupture passe du troisième au quatrième niveau. Trois gestes y sont exécutés. Une forme supposée participante disparaît et la lecture ne peut plus être ancrée.
- **N3 est ouvert.** L’effet de la consultation précoce sur le coût est démontré. La compétence réflexive à établir séparément est la réutilisation de la même règle par K pour décider quand il peut abandonner une prémisse de sa propre enquête.

## Vérifications et reprise

Deux séries, 350 parcours et 61 190 commandes rejouées. La série de 200 est figée en `773e2c000d4af6c8eb66699d7b34af4d25104eb4`. Le premier lancement des 150 contrastes n’a exécuté aucune partie, car deux noms contenaient des majuscules. La correction `0a2d0e9b8074ee536bcf92a926874de6ecca2d7c` ne touche qu’au lanceur de l’expérience et à son protocole. Le vérificateur exige l’identité complète du manifeste, de la salle isolée et du cours du bras commun. Les deux archives restent liées à leurs propres révisions.

```sh
node scripts/unified/transmission/expiry-teaching.mjs
node scripts/unified/transmission/expiry-results.mjs
node scripts/unified/transmission/expiry-growth.mjs
node --test --test-concurrency=1 tests/unified/serial-exchange.test.mjs tests/unified/cohort-exchange.test.mjs tests/unified/composed-services.test.mjs tests/unified/projected-sequences.test.mjs tests/unified/invent-observations.test.mjs tests/unified/translated-actions.test.mjs tests/unified/transport-obligations.test.mjs tests/unified/scope-experiments.test.mjs tests/unified/sustained-operation.test.mjs tests/unified/addressed-comparison.test.mjs tests/unified/recurring-witness.test.mjs tests/unified/carried-discrepancy.test.mjs tests/unified/collective-extent.test.mjs tests/unified/common-capability-recall.test.mjs tests/unified/conditional-supply.test.mjs tests/unified/contextual-influence.test.mjs tests/unified/cross-contributions.test.mjs tests/unified/label-induction.test.mjs tests/unified/order-withdrawals.test.mjs tests/unified/partial-observations.test.mjs tests/unified/periodic-encounter.test.mjs tests/unified/separable-effects.test.mjs tests/unified/sequence-coordination.test.mjs tests/unified/service-domains.test.mjs tests/unified/staged-assignments.test.mjs tests/unified/trial-bindings.test.mjs tests/unified/successive-effects.test.mjs tests/unified/attainment.test.mjs tests/unified/collection-growth.test.mjs tests/unified/successor-growth.test.mjs tests/unified/attainment-growth.test.mjs tests/unified/access-services.test.mjs tests/unified/window-growth.test.mjs tests/unified/duration-of-need.test.mjs tests/unified/expiry-growth.test.mjs
node --max-old-space-size=5120 scripts/unified/distillation-register.mjs
```

Les 207 tests de la série réussissent. Aucun nouveau lancement réservé, aucune mémoire issue d’une partie précédente ni de C. H, U447z, le pilote d’usage et le site sont préservés.
