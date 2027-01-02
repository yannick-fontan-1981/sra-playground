# U876b · Une suite pour chaque effet encore possible

[Protocole et commandes](U876-protocole.md) · [Dossier RLAI N1 à N3](distillation/RLAI.md) · [Retraits](evidence/U876b-cases.json.gz) · [Départs A+B](evidence/U876b-general.json.gz) · [270 niveaux](evidence/U876b-levels.json.gz)

## Résultat natif de développement

**K instruit passe de 23 à 24 jeux terminés sur 40 et de 165 à 171 niveaux sur 270.** RLAI passe de zéro à six en 16 gestes. Les 39 autres suites sont identiques à celles de [U874](U874-resultats.md). Aucun changement du jury. Cette réussite locale ne compte pas comme découverte à l’aveugle.

| Version | Jeux | Niveaux | Gestes | Développements | Recherches | Transitions | Enquêtes | Sondes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| K vide | 15 | 119 | 4 087 | 456 684 | 289 | 11 220 483 | 208 | 287 |
| Enseignement précédent | 23 | 165 | 4 732 | 473 957 | 392 | 13 745 687 | 310 | 393 |
| Instruit | 24 | 171 | 4 746 | 474 011 | 408 | 13 935 954 | 318 | 396 |
| Consultation passive | 15 | 119 | 4 080 | 458 378 | 305 | 11 521 303 | 208 | 283 |
| Liaison retirée | 15 | 119 | 4 087 | 456 684 | 289 | 11 373 528 | 208 | 287 |
| Redémarrage | 24 | 171 | 4 746 | 474 011 | 408 | 13 935 954 | 318 | 396 |

La version instruite termine quatre des cinq admissions officielles, 27/33 niveaux, et vingt des trente-cinq autres, 144/237. Comparée au témoin vide, elle préserve 119 crédits, franchit neuf premières ruptures et ouvre 43 autres crédits. Elle laisse 16 situations ouvertes et 83 niveaux ultérieurs hors de portée. Aucune preuve supplémentaire de bénéfice sur le jury. Le suivi passif diffère du témoin vide sur deux parcours, dont LS20 avec sept gestes de moins. Retirer la liaison laisse une différence de parcours à nombre de gestes constant sur CATL.

Le temps CPU cumulé des processus K instruits atteint 130,1 s contre 120,2 s à vide sur cette collecte. P95 de délibération 10,87 ms, pointe 1 244,56 ms, pic mémoire rapporté 349 056 Kio. Au redémarrage de la même version, 133,1 s CPU et p95 10,11 ms. La variation des parcours et la concurrence machine interdisent d’isoler un effet de vitesse.

## Attributions

Sur RLAI, le lecteur déduit les groupes, les contributions possibles et les branches de continuation. Il apprend en cours de niveau quelle partie a produit l’effet. Il reçoit les deux hypothèses de [cours](instruction/supply.json) et les moyens algorithmiques d’en chercher les conséquences. L’interaction entre le droit d’utiliser la décomposition et le droit d’utiliser la récurrence vaut six niveaux. La demande composée exige les deux autorisations dans le programme. Ce croisement mesure aussi cette condition d’entrée programmée. Les retraits internes ci-dessous éclairent mieux la contribution de chaque calcul.

| Intervention | Crédits | Gestes | Premier problème constaté |
|---|---:|---:|---|
| Projet conditionnel complet | 6 | 16 | Aucune perte observée |
| Portée du gain limitée à une unité dans la comparaison | 0 | 2 | La mesure locale concurrente prend le premier geste |
| Branche unique avant les observations | 1 | 4 | Aucune suite commune au deuxième départ |
| Aucun resserrement des lois après mesure | 1 | 3 | La continuation doit servir des lois déjà démenties |
| Premier compartiment imposé | 1 | 3 | Changement de liaison |
| Dernier compartiment imposé | 4 | 11 | Changement de liaison |
| Réunion de tous les compartiments ajoutée aux lois | 0 | 2 | Aucune issue assurée pour toutes les lectures |
| Gain immédiat | 0 | 2 | Choix local inadapté |
| Gain immédiat, ordre inverse | 6 | 16 | Un autre départ suffit ici |
| Cumul seul, ordre habituel | 6 | 16 | Même parcours |
| Cumul seul, ordre inverse | 2 | 7 | Répétition au septième geste et retour à l’ouverture |
| Cumul ou inversion, ordre inverse | 6 | 16 | Septième geste modifié et crédit du troisième niveau |

Le premier choix sur RLAI passe d’un clic en (12, 39) à (54, 39). Les opérations de formation et le projet sont identiques quand on retire la portée à la comparaison. La première vérification avait exigé l’égalité des coûts du tour entier. Elle a révélé **dix transitions supplémentaires** après le choix actif, soit les six prévisions et les quatre contrôles de la commande effectivement retenue. L’examinateur vérifie séparément ce supplément et l’égalité du calcul préparatoire. Les parcours originaux sont conservés.

Sous ordre inverse, les six premières commandes sont identiques dans les deux versions. À la septième, la version cumulative tente (54, 39). La version prudente choisit (9, 39) et obtient le crédit. Le fait qu’une lecture soit compatible avec l’annulation est suffisant pour éviter le risque. La cause du retour à l’ouverture reste à identifier. Le calcul direct et la consultation à plat équipés des mêmes hypothèses reproduisent les commandes de la version active. Le contrôle direct consomme 268 776 transitions sur RLAI contre 269 848 pour K instruit. La contribution propre à l’organisation du patrimoine reste ouverte.

## Traçabilité

- 200 parcours sur les 40 admissions au gel `f7cb3d121e31602d0890e676a9942b5d629b115e`, puis 108 parcours ciblés au gel `86a066a958a695d465065f09105a091f4a30a450` après correction des noms des conditions de comparaison. Le [vérificateur commun](../../scripts/unified/transmission/matched.mjs) compare les deux manifestes et les conditions actives. Empreinte identique du code de l’élève `d50a83363da9f2bd8e8b7e0e6d7ca4b0d6cc5e90a70f5acbbc27359a51e0ce79`.
- **24 542 gestes rejoués** dans ces deux séries. Le [contrôle des arbres de décision](../../scripts/unified/transmission/supply-results.mjs) réinterprète les effets en ensembles, compare la consommation avec les lectures de K, traite séparément les transitions de crédit et vérifie le premier écart. Les états de branches qui ne se sont pas réalisés restent simulés.
- Vérification des archives avec `node --max-old-space-size=6212 scripts/unified/transmission/supply-results.mjs`. Les trois empreintes de synthèse commencent par `93bbb61f`, `161e54c0` et `95cb39b1`.

Les résultats appartiennent au développement de K. Le témoin H, U447z, le pilote par défaut et le site restent inchangés. Aucune restauration d’un savoir acquis en C dans une partie native.
