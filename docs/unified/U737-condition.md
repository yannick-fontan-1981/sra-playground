# U737 · À quel moment faut-il interroger le monde avant de choisir ?

[Mandat P3 à P5](GSA-unification-modelisation-raisonnement-decision.md) · [Point de départ U736](U736-besoins.md) · [Gel 5ec037a9d](https://github.com/yannick-fontan-1981/sra-playground/commit/5ec037a9dbc5437e1fbf7eb9ea60ec763bf4bc98) · [A+B](evidence/U737b-exchange-native.json.gz) · [C exposé](evidence/U737b-exchange.json.gz)

## La décision et sa portée

Un même principe sert à protéger la suite d'un trajet et celle d'un placement. La comparaison centrale demande quelles obligations restent réalisables. L'extension de K examine dans le cas des références imbriquées si la sortie d'un sous-programme doit nécessairement redonner la main à l'appelant. Un renvoi en fin de séquence ne laisse aucun travail à reprendre localement. C'est un critère suffisant dans les configurations traitées. Il ne reconnaît pas toutes les réalisations possibles.

Le générateur de substitutions ne fournit ici ni un premier geste, ni une séquence élue. Le modèle forme ses hypothèses depuis les domaines observés. Il regroupe les arrangements compatibles, en choisissant un représentant par classe de lectures. Si toutes les lectures subsistent sous un placement commun, il peut agir immédiatement. Sinon il évalue la possibilité d'une indication aux extrémités de la séquence visible. Il compare le prix d'un essai au nombre de manipulations restantes. Un essai de confirmation prématuré peut aussi ne rien montrer ou détruire la suite. La disponibilité et le sens d'un signal ne sont pas garantis.

Dans la première structure exposée, trois pièces demandent trois sélections, trois dépôts et une confirmation. Avec sept gestes l'essai coûte le dernier moyen de finir. Avec huit, une tentative avant le placement permet encore les trois transferts. Une marque à l'une ou l'autre extrémité modifie la suite. Si elle manque le modèle conserve le désaccord et accepte un pari. Un changement dans la seule barre de progression ne constitue pas une démonstration d'ordre. Dans la deuxième structure, une même affectation convient aux deux lectures. Le modèle commence par un transfert même s'il pourrait interroger.

La construction commune dans `strategies.mjs` regroupe les prochains gestes identiques, puis sépare les continuations uniquement sur les observations prévues. Chaque branche conserve pour chaque hypothèse couverte une trajectoire entière dans cette hypothèse. Un témoin en conflit avec un autre sur les effets du même préfixe sous la même loi est refusé. Les étapes sont recontrôlées à partir des gestes et des observations avant comparaison. Seul le premier geste est émis, la suite sera reconstruite. Le retrait du droit de choisir laisse le calcul de comparaison en place. Les relations spatiales, la syntaxe des pièces, l'idée d'une confirmation et les deux sens possibles sont des apports programmés. Aucun apprentissage d'une grammaire générale n'est établi.

## Les quarante départs de développement

| Condition | Jeux | Niveaux | Gestes | Choix entre gestes distincts |
|---|---:|---:|---:|---:|
| K de U729 | 5 | 34 | 415 | 324 |
| K avec la nouvelle construction | 5 | 34 | 416 | 308 |
| KD, calcul direct | 5 | 34 | 416 | 308 |
| Fournisseurs inversés, déclarations dupliquées et projets inversés | 5 | 34 | 416 | 308 |
| Retrait du classement et premier projet, chacun | 4 | 27 | 313 | 207 |
| Sans les deux relations ou seule analyse du travail en suspens | 5 | 34 | 415 | 307 |
| Seule enquête anticipée | 5 | 34 | 416 | 308 |

320 parcours, 3 120 gestes. A reste à 0/80, aucune émission. B donne 34/190 avec le modèle, sans gain ni perte face à K. Le résultat rappelle la limite du périmètre reconstruit. Le cumul R avait 95/270, le pilote H et le secours explicite U732 avaient 270/270. Les repères viennent de leurs essais respectifs. Aucun secours dans les huit bras ci-dessus.

Les 451 consultations de K incluent sept ouvertures partiellement interprétées sur 40 et six départs effectifs. 634 besoins, 1 606 projets admissibles, 308 occasions de choix sur 416 gestes. 389 prévisions confirmées, une contredite, 26 non mesurées. Maximum de 29 branches sur 32, aucune coupure. Les huit formes actives figurent dans le relevé de K. La permutation conserve les commandes sur les 40 départs. Le calcul direct retrouve aussi les preuves comparées après retrait des seules listes d'appels à l'atlas.

Le changement de trajectoire face à K se limite à SB26. Au geste 3 le représentant d'une classe d'arrangements commence par une autre pièce, à (27,58) au lieu de (43,58). Le premier essai d'indication arrive au geste 108. Huit arrangements se réduisent à deux classes, le solde permet 22 gestes et il en faut au moins 17. Un pixel change hors des extrémités. La prévision est contredite et les deux orientations sont conservées. Le même niveau est gagné en dépensant un geste de plus sur ce parcours.

Au retrait du seul droit de classement, les cinq premières divergences ont mêmes dépenses logiques et même nombre de branches avant émission. Elles surviennent aux gestes 1 de ZIPP, 8 de CAVA, 2 de DNOI et SYME, 10 de SB26. Le droit de comparaison préserve six niveaux de ZIPP et un de CAVA. Cet effet existait déjà. Les trois autres divergences ne changent aucun score.

Une consultation avec retour demande 7,33 ms en médiane, 17,66 au p95, 102,86 au maximum. P95 perception 8,22 et projection 2,38 ms. 17,01 s CPU dans le pilote pour K, 16,94 pour KD, pic du processus K 626 148 Kio. 2 445 développements, 43 parcours de recherche, 637 812 transitions ou contrôles débités, 60 620 tests, 72 investigations et 39 sondes cumulées. Les budgets sont renouvelés selon les frontières habituelles. Comparaisons simultanées sur la machine, sans revendication de vitesse.

## Placement synthétique déjà exposé

Le banc comporte 32 structures, chacune avec deux sens, deux conventions de retour, trois barres, deux possibilités de révélation et deux soldes. Les 1 536 présentations ne sont pas des univers indépendants. Les analyses portent sur la répartition équilibrée du banc, sans probabilité attribuée à une hypothèse dans le pilote.

| Analyse du travail restant | Essai d'indication | Réussites |
|---|---|---:|
| Non | Non | 864 |
| Oui | Non | 1 008 |
| Non | Oui | 939 |
| Oui | Oui | 1 140 |

L'interaction vaut +57. **54 épisodes dans 17 structures** sont gagnés seulement avec les deux opérations. Aucun épisode n'est perdu exclusivement avec les deux. Ces deux nombres utilisent la comparaison appariée avec chacun des trois autres bras. Les quatre conditions bénéficient du nouveau regroupement, ce qui explique que le premier bras ne soit pas l'ancien K.

| Accès à la mesure | Réussites | Essais d'indication |
|---|---:|---:|
| Budget juste | 504/768 | 0 |
| Marge mais silence | 252/384 | 324 |
| Marge et réponse distinctive | 384/384 | 324 |

Contre K de U736, 643 acquisitions dont 417 après absence totale de geste, 39 pertes et 497 succès communs. Les 39 pertes sont sur neuf structures, toutes sans réponse exploitable au budget disponible. Les 32 structures incluent toujours cinq réussies sous toutes les variantes. Le premier projet de U736 passait 720 épisodes, avec 465 gains et 45 pertes en passant à la nouvelle construction. Le pari déterministe a changé, y compris entre histoires où des vérités opposées restent indiscernables. Une réussite individuelle dans ces conditions ne prouve aucune connaissance de l'ordre.

La borne de 1 149 vient de l'énumération indépendante des mondes encore indistinguables et des arrangements recevables. L'écart de neuf tient à une structure où le troisième geste révise le projet après une affectation commune, sans information sur la nécessité d'un retour. Le nouveau projet exige un retour qui n'était pas requis par l'ancien. Une comparaison de couverture qui se limite aux deux sens de lecture compte ces deux situations comme équivalentes. Il faut contrôler le suivi de cette prémisse avant de conclure à une limite du raisonnement.

Le témoin du premier projet vérifié et le retrait du classement donnent chacun 972/1 536. Entre K et le retrait, les 720 premiers désaccords interviennent à égalité de dépenses logiques et de largeur. Le masquage de la lecture simulée donne 1 008, la prudence sans pari 564. La priorité à l'information, la permutation et KD atteignent 1 140. KD reproduit le contenu contrôlé des décisions sans l'index de l'atlas.

Les 22 344 gestes du modèle comprennent 1 764 occasions entre commandes distinctes. 24 108 projets admissibles. 21 624 retours concordants avec les prévisions physiques, 324 essais silencieux et 396 confirmations sans crédit. 17 branches au plus, aucune coupure. 496 224 développements, 3 072 recherches et 31 207 502 comparaisons ou transitions débitées. Temps interne avec retour en ms, médiane 5,62, p95 10,27 et maximum 79,39. P95 perception 3,54, projection 1,24. Le processus consomme 180 s CPU, 173 s écoulées avec les rejeux et 731 628 Kio au maximum sur ce premier bras. La lecture des preuves et l'archivage coûtent également du temps. Les statistiques de la colonne `times` incluent la copie d'examen avant l'action et excluent le retour. Les tableaux `inner` détaillent les calculs internes. Ne pas les additionner.

## Reproduction et limites

Node 24.22.1. 71 tests du modèle commun au gel. Huit conditions natives, onze synthétiques. Les 227 988 gestes synthétiques et 3 120 gestes natifs ont été rejoués. Le vérificateur synthétique impose une même décision sur chaque historique public identique dans chaque politique. Les quatre lots ont tourné en parallèle, en séparant les mêmes fichiers par condition. Le contrôle de droits vérifie la fermeture des dépendances du modèle et l'absence des propositions historiques. Un contrôle direct équivalent coûte parfois moins cher. L'effet mesuré concerne les relations utilisées, sans preuve d'une supériorité du catalogue lui-même.

```sh
node --test --test-concurrency=3 tests/unified/common-*.test.mjs
node scripts/unified/inquiry-native.mjs ../u-lab/U737a-native model,direct,unlinked,permuted,first,neither,tail,question 4
node scripts/unified/inquiry-study.mjs ../u-lab/U737a-c model,neither,information
node scripts/unified/inquiry-study.mjs ../u-lab/U737a-c tail,unlinked,first
node scripts/unified/inquiry-study.mjs ../u-lab/U737a-c question,blind,cautious
node scripts/unified/inquiry-study.mjs ../u-lab/U737a-c direct,permuted
```

Les commandes ci-dessus partent d'une copie propre du gel de code et visent des destinations neuves. À la révision des preuves, les deux commandes sans argument contrôlent les archives incluses. La création de l'archive native exige que les sources du modèle soient restées identiques au gel.

```sh
node scripts/unified/inquiry-native-verdict.mjs ../u-lab/U737-native.json.gz ../u-lab/U737a-native
node --max-old-space-size=5312 scripts/unified/inquiry-verdict.mjs ../u-lab/U737-exchange.json.gz ../u-lab/U737a-c
node scripts/unified/inquiry-native-verdict.mjs
node --max-old-space-size=5312 scripts/unified/inquiry-verdict.mjs
node --test --test-concurrency=1 tests/unified/common-inquiry-record.test.mjs
```

Aucune nouvelle famille réservée n'a été consultée. Aucun ajout au pilote complet, aucune candidature au jury. Les expériences suivantes devront distinguer une loi codée et un lien acquis, le gain sur des cas exposés et le transfert hors famille.
