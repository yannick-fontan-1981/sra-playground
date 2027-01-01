# U870b · Une loi de portée peut être retrouvée avant le premier clic

[Gel](U870-protocole.md) · [Fiche THER](distillation/THER.md) · [A+B](evidence/U870b-general.json.gz) · [Retraits](evidence/U870b-cases.json.gz) · [Niveaux](evidence/U870b-levels.json.gz)

**Sur les 40 ouvertures de développement, K instruit termine 22 jeux et 159 niveaux.** Face à [U868b](U868-resultats.md), THER passe de zéro à six, les 39 autres trajectoires sont identiques. Le premier crédit rend les cinq suivants accessibles. Les 119 crédits de K sans leçons sont conservés. Sept premiers écarts débloquent au total 33 crédits en aval. Dix-sept tentatives restent ouvertes, une observation sans commande, 93 niveaux non atteints. Aucune extension au jury.

| Lecteur | Jeux | Niveaux | Commandes | Développements | Transitions | Pic de branches |
|---|---:|---:|---:|---:|---:|---:|
| H, référence archivée | 40 | 270 | 7 078 | — | — | — |
| K, cours vide | 15 | 119 | 4 087 | 456 684 | 11 220 483 | 31 |
| K, avis passif | 15 | 119 | 4 080 | 458 370 | 11 507 017 | 31 |
| K, liaison retirée | 15 | 119 | 4 087 | 456 684 | 11 365 195 | 31 |
| K, cours complet | 22 | 159 | 4 687 | 473 821 | 13 473 060 | 32 |
| Redémarrage | 22 | 159 | 4 687 | 473 821 | 13 473 060 | 32 |

Les cinq ouvertures officielles locales donnent 4 fins et 27/33. Les 35 créations donnent 18 fins et 132/237. Le lecteur actif consomme 386 recherches, 296 enquêtes, 379 sondes et 114 354 vérifications. Consultation p95 à 9,06 ms, maximum 1 055 ms, pic résident 353 496 Kio. Au second passage, 9,24 ms et 1 719 ms. Passage à blanc 8,77 ms et 1 852 ms. Charge simultanée, durées indicatives. Le retrait d’autorité conserve les scores du témoin mais change notamment LS20 de sept gestes. Il faut donc aussi conserver le témoin sans consultation.

## Ce qui change sur THER

- **G**. Le pointage sur (35,35) remplace une opération de direction. Le champ reconstruit comporte trois chaînes. Satisfaire simultanément les quantités par colonne (1,2,1) et par ligne (0,1,3) impose un, deux et un sites depuis les origines. La stratégie par points exige au moins quatre commandes, contre trois pour le projet retenu.
- **M**. La consultation recompose les deux conditions de possibilité, bornes communes et portion atteinte. La recherche écarte l’autre sens et le remplissage entier comme projets incapables de satisfaire les deux marges. Elle conserve ces lois physiques comme rivales. Une convention de direction favorable suffit sur ces exemples. Avec l’a priori inversé, imposer la première loi conduit à zéro crédit, comparer les lois rétablit les six. Le calcul direct équipé retrouve les choix.
- **R**. Avant le premier geste, les quatre étendues prévoient les sites {4,7}, {1,4}, {4} ou {1,4,7}. Le changement observé est {4,7}. L’autre clic utile, en (21,49), laisserait deux hypothèses. Sur le deuxième niveau la première réponse laisse effectivement deux hypothèses et la seconde les départage. Au total, 44 nouveaux sites vérifiables en 19 retours, six crédits séparés.
- **H → K et E**. Le répartiteur de MIND accepte des contributions multiples. Aucun plan, ordre de points ou exemple de H n’est accessible au lecteur. La relation entre une maille, des décomptes et des chemins est une proposition du développeur. Son instanciation et ses révisions sont locales. Le transfert concerne un calcul partagé. Il n’y a pas d’apprentissage persistant en natif.

## Mesurer sans détour

| Traitement sur THER | Crédits | Gestes | Développements | Transitions | Sondes |
|---|---:|---:|---:|---:|---:|
| Cours précédent, ou retrait des deux ajouts | 0 | 2 | 9 | 36 757 | 2 |
| Premier axe seul | 2 | 8 | 194 | 55 060 | 4 |
| Second axe seul | 0 | 3 | 20 | 20 516 | 1 |
| Effet ponctuel imposé | 0 | 1 | 16 | 14 536 | 0 |
| Priorité opposée imposée | 0 | 2 | 11 | 39 464 | 2 |
| Orientation favorable imposée, rivaux retirés | 6 | 25 | 355 | 136 907 | 1 |
| Première direction pour le plan, rivaux mesurés | 6 | 25 | 355 | 129 325 | 7 |
| Comparaison des lois, ordre de construction conservé | 6 | 25 | 578 | 152 048 | 10 |
| Comparaison et classement, y compris sous priorité inversée | 6 | 25 | 578 | 142 788 | 7 |
| Consultation directe à savoir égal | 6 | 25 | 578 | 141 013 | 7 |

Les deux déclarations isolées donnent zéro. L’interaction vaut +6 crédits si l’on exige leur liaison pour former le projet. Cette condition d’accès est programmée. Les retraits fonctionnels d’un axe, le retrait de la portée collective et l’inversion renseignent davantage sur le contenu. Classer les tests économise trois sondes et 9 260 unités de transition à nombre de commandes constant. Comparer les orientations coûte 223 développements de plus que suivre toujours la bonne direction. Ce surcoût protège contre une préférence initiale mal orientée, sans avantage de résolution face à la convention favorable sur ces six niveaux.

## Vérification

[Contrôleur](../../scripts/unified/transmission/extent-results.mjs) · `node --max-old-space-size=6212 scripts/unified/transmission/extent-results.mjs`. Les deux séries comprennent 200 et 68 trajectoires rejouées, **23 785 commandes**. Le contrôleur cumule séparément les contributions par axe, vérifie les prédictions avant choix, les révisions après réception, les crédits et les préservations antérieures dont le recensement indépendant de MIND. Les parcours de redémarrage concordent. Le verdict concerne les données déjà exposées. H, U447z, le pilote, le site et les droits restent inchangés.
