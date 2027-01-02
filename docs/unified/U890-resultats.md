# U890b · Des principes de déplacement communs à deux représentations

[Gel](U890-protocole.md) · [Fiche AS66 par niveau](distillation/AS66.md) · [40 départs](evidence/U890b-general.json.gz) · [26 conditions](evidence/U890b-cases.json.gz) · [270 niveaux](evidence/U890b-levels.json.gz) · [Lectures du rejeu](evidence/U890b-observations.json.gz) · [Matrice et croissance](evidence/U890b-growth.json.gz)

**K instruit termine 29 des 40 jeux de développement et franchit 204 des 270 niveaux.** AS66 passe de zéro à neuf au départ du premier niveau. Les 39 autres trajectoires restent identiques à U888b, actions, retours publics et crédits compris. Aucun résultat indépendant sur le jury. Aucune promotion.

## Comparaison contrôlée

| Condition | Jeux terminés | Niveaux | Commandes |
|---|---:|---:|---:|
| Cours vide contemporain | 15 | 119 | 4 087 |
| Cours présent, observation passive | 15 | 119 | 4 080 |
| Raccordement interdit | 15 | 119 | 4 087 |
| [K instruit U888b](U888-resultats.md) | 28 | 195 | 5 008 |
| K instruit U890a | 29 | 204 | 5 063 |
| Nouveau départ sans mémoire préalable | 29 | 204 | 5 063 |

Révision [f2e348e35](https://github.com/yannick-fontan-1981/sra-playground/tree/f2e348e3580ef3237308cefb2b9a5336bbaf5282). 200 trajectoires appariées en 22 380 commandes et 104 parcours de retrait ou de comparaison en 6 441 commandes. Les 28 821 commandes ont été rejouées. Le redémarrage reproduit la décision et la prévision. Sur l'ensemble A+B actif, pic de 32 branches, 556 479 développements, 466 recherches, 17 034 245 unités du compteur de transitions, 119 999 tests, 406 sondes et 352 investigations. Les cumuls portent sur plusieurs niveaux. P95 des décisions observé à 10,73 ms, du cycle complet à 17,88 ms, pic à 1,23 s. Ces séries ont tourné concurremment. Aucune conclusion de vitesse globale.

Les 119 niveaux du cours vide sont conservés. Sur les 85 niveaux supplémentaires, 14 constituent le premier gain d'une partie et 71 sont ensuite accessibles. Les 87 niveaux avec usage d'un enseignement ne constituent pas 87 attributions causales.

## AS66

K achève le jeu en 66 commandes, contre 78 pour H. Les deux parcours diffèrent aux niveaux 3, 6, 7 et 8. Le capteur de K retrouve le cadre décalé et la maille de deux à quatre pixels. Les principes ont été fournis par le développeur. K a effectivement déterminé les places visées, les propriétés manquantes et les liaisons de service, envisagé les deux comportements de la frontière, projeté les effets temporels, puis généré et vérifié les itinéraires.

L'[examinateur](../../scripts/unified/transmission/impulse-readings.mjs) réutilise le repère du capteur initial et recompte directement les pixels des images stables en rejeu. Il confirme les 74 positions avec leur attribut sur 57 retours, et retrouve les 119 désaccords prévus avec des projections concurrentes, à raison d'une cellule témoin par contraste. Plusieurs contrastes peuvent porter sur la même commande. Les neuf crédits sont comptés à part. Les images intermédiaires de l'animation ne sont pas transmises.

| Variante | Niveaux | Commandes | Interprétation |
|---|---:|---:|---|
| Cours précédent, ou les deux apports retirés | 0 | 11 | L'opérateur de réception manque |
| Cadence seule | 0 | 11 | Aucun projet de réception déclenché |
| Réception seule | 2 | 11 | Prévision contradictoire au geste 7 |
| Réception et cadence | 9 | 66 | Interaction de sept niveaux sur ce parcours séquentiel |
| Sans continuité aux bords | 1 | 5 | La voie à bord fermé s'épuise au niveau 2 |
| Sans prolongement | 0 | 10 | Une seule unité parcourue par geste supposée |
| Sans commande simultanée | 3 | 15 | Deux rôles ne sont plus réunis |
| Sans transmission de propriété | 4 | 19 | Le moyen d'obtenir l'attribut manque |
| Sans restriction d'arrivée | 4 | 21 | Une arrivée incomplète est prise pour un but |
| Lecture des cases strictement uniformes | 3 | 16 | La seconde marque fait perdre le suivi |
| Ascendance seule, projection simple permise | 4 | 19 | Réparation de la dérive, puis absence d'itinéraire pour le nouvel attribut |
| Liaison calculée puis retirée | 4 | 19 | Même trajectoire que l'ascendance seule |
| Partenaires fournis, ordre de consultation inversé ou calcul direct | 9 | 66 | Trois contrôles distincts de même trajectoire |

L'interaction dépend de l'accès séquentiel aux niveaux. Elle ne signifie pas sept effets indépendants. Le retrait du prolongement fait aussi perdre quatre niveaux à DAME, celui de l'impression trois. Les contre-épreuves attribuent le besoin de ces hypothèses dans deux représentations. Elles n'identifient pas une acquisition autonome de l'analogie. Les deux déclarations nouvelles ne changent aucune trajectoire sur DAME, CONN et SC25. Un retrait transversal de la possibilité de proposer une suite entière arrête aussi CONN. Déplacer les propositions en fin de traitement annule les réussites de SC25 et CONN. Ces derniers effets ne sont pas imputés aux deux nouvelles déclarations.

## Ce qui est disponible, consulté et utile

Six profils programmés, indexés par service, précondition et risque. Chaque requête porte sur une occupation admissible, sans nom de partenaire. L'hypothèse d'occupation, le vocabulaire et les opérations physiques restent fournis. Le programme recompose quatre combinaisons de services différentes sur les neuf niveaux. Les partenaires correspondent à la conservation ou au changement d'attribut, avec référence fixe ou mobile. Le lien vers un effet limité au contact est rejeté pour une différence de durée. L'ordre inverse des profils conserve tous les gestes.

Le premier choix différent face au parent seul est le geste 7. La révision du mouvement autonome après ce geste suffit encore pour achever le troisième niveau. La recherche reprend au geste suivant sans nouvelle consultation. La perte déterminante intervient au niveau 5, où la propriété nécessaire à l'arrivée n'est pas encore portée. En retirant la liaison après son calcul, le lecteur ne peut pas former l'itinéraire qui aurait permis de l'essayer. Le calcul à raccordements fournis réussit aussi. L'index et la sélection coûtent ici 994 unités de transition, 54 tests et six branches supplémentaires au pic par rapport à ces raccordements.

| AS66 | Développements du trajet | Tous développements | Compteur de transitions | Pic |
|---|---:|---:|---:|---:|
| Raccordements fournis | 799 | 921 | 986 197 | 24 |
| Profils enrichis | 799 | 921 | 987 191 | 30 |
| Sans mémoire entre niveaux | 2 173 | 2 295 | 992 650 | 32 |
| Sans calcul des contrastes | 2 173 | 2 295 | 791 915 | 26 |

La reprise d'une préférence mesurée permet d'éviter 1 374 développements, soit 63,2 % sur la recherche du trajet. L'économie dans le compteur de transitions est de 0,55 % par rapport à l'oubli. Supprimer les contrastes permet ici de gagner à moindre coût sur ce dernier compteur. La prochaine expérience devra arbitrer le prix de la comparaison et son bénéfice futur.

## G, M, R, HK et croissance

- G construit les trajets, cherche une autre frontière et vérifie chaque place. 11 premières ruptures subsistent, trois sans opérateur ancré, trois sans différence atteignable et cinq à la limite du calcul. 55 niveaux plus tardifs n'ont pas été vus.
- M et E retrouvent les partenaires de quatre réalisations. Les six contrats sont disponibles et consultables, le candidat de service portant une phase incompatible est éliminé lorsqu'il est comparé. Un test construit substitue un partenaire supplémentaire sans en modifier la demande.
- R confronte les obligations de place, de durée et de correspondance aux retours. L'essai à hypothèse de déplacement élémentaire révise le modèle au premier geste et achève quatre niveaux. Le modèle complet n'a pas besoin de cette correction sur le parcours observé.
- HK suit les quarante clauses et les 17 chaînes de consultation distinctes. Le contrôle historique en compte 30 présentes comme prémisses de ces chaînes sur l'ensemble du panel. L'effet temporel ne figure pas dans la permission initiale de réception. Il apparaît dans la formation du projet. Les 900 formes de l'atlas sont conservées, 18 distinctes apparaissent dans les appels. Les six profils ne sont pas ajoutés à ce décompte.
- Liens L28 à L36 et audit inverse prolongés. La première rupture d'AS66 est levée. Reprendre DICO avec la question de la visibilité des contrastes. Les besoins N3 de portée et de réemploi restent ouverts. Aucune mémoire entre les parties, aucun apport de C, aucune ouverture supplémentaire, H, U447z, AC, défaut et site préservés.

## Vérification

Node 24. Les campagnes sont reproductibles depuis le [protocole](U890-protocole.md). Les commandes suivantes relisent les archives, testent les retraits et contrôlent un rejeu supplémentaire.

```sh
node scripts/unified/transmission/impulse-results.mjs
node scripts/unified/transmission/impulse-growth.mjs
node scripts/unified/transmission/impulse-readings.mjs
node --max-old-space-size=5120 scripts/unified/distillation-register.mjs
node --test --test-concurrency=1 tests/unified/cross-readings.test.mjs tests/unified/serial-exchange.test.mjs tests/unified/growth-inventory.test.mjs tests/unified/series-growth.test.mjs tests/unified/cohort-exchange.test.mjs tests/unified/cohort-growth.test.mjs tests/unified/composed-services.test.mjs tests/unified/projected-sequences.test.mjs tests/unified/pattern-growth.test.mjs tests/unified/invent-observations.test.mjs tests/unified/service-acquisition.test.mjs tests/unified/translated-actions.test.mjs tests/unified/transcription-growth.test.mjs tests/unified/disagreement-value.test.mjs tests/unified/useful-report.test.mjs tests/unified/prospective-inquiry.test.mjs tests/unified/forecast-report.test.mjs tests/unified/transport-obligations.test.mjs tests/unified/impulse-growth.test.mjs
```
