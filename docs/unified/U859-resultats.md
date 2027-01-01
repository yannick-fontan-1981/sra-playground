# U859b · Fin de l’interférence de score en lecture passive

[Protocole](U859-protocole.md) · [Fiche LOGI](distillation/LOGI.md) · [HK](U850-distillation.md) · [Séries complètes](evidence/U859b-general.json.gz) · [Retraits](evidence/U859b-cases.json.gz) · [Matrice](evidence/U859b-levels.json.gz)

Sur les 40 développements, le contrôle passif retrouve **15 jeux et 119 niveaux**. Il avait perdu les deux crédits de LOGI au gel U858b. Il conserve désormais les quinze gestes du témoin sur cette ouverture. La différence de sept commandes sur LS20 subsiste sans perte de crédit. L’élève actif conserve exactement ses 40 trajectoires, **18 jeux et 135 niveaux** en 4 453 gestes, sans perte face au témoin. Une preuve et son coût changent sur LOGI. Le comptage total augmente de quatre développements et 22 transitions, car un calcul auparavant empêché peut de nouveau avoir lieu. H demeure à 40 jeux et 270 niveaux en 7 078 gestes. Cette campagne n’ajoute ni crédit actif, ni leçon, ni preuve d’acquisition durable.

## Ce que démontre le retrait

| Sur LOGI | Sans prévision du test commun | Avec prévision du test commun |
|---|---:|---:|
| Passif, sans protection de la réception | 0 en 2 gestes | 0 en 2 gestes |
| Passif, avec protection de la réception | 1 en 10 gestes | 2 en 15 gestes |
| Actif, sans protection de la réception | 6 en 26 gestes | 6 en 26 gestes |
| Actif, avec protection de la réception | 6 en 26 gestes | 6 en 26 gestes |

L’interaction entre protection du retour et estimation de la commande commune est de **+1 niveau en passif** et de zéro en actif. Les autres ouvertures ciblées n’ajoutent rien à cette interaction. L’interprétation vaut pour ce conflit de budget. La protection reste une procédure fournie qui s’active sur une situation reconnue par le moteur.

- **G.** En passif, huit interventions d’un autre projet alimentent une prévision ponctuelle, aux gestes 3, 4, 7, 8, 9, 11, 12 et 15. Une seule recherche est débitée à chaque fois, celle du projet agissant. Sans cette possibilité le calcul s’arrête faute de recherche après le dixième geste. Le lecteur actif emploie zéro fois cette économie, car sa proposition ou son historique diffère. [Comparaison des 648 prévisions élémentaires](../../tests/unified/receipt-room.test.mjs).
- **M.** Une preuve en quatre étapes est revérifiée au deuxième geste dans les deux conditions. En passif, 21 branches avant retour au lieu de 27. En actif, 20 au lieu de 26. La disponibilité de la preuve ne permet pas de réutiliser un ancien geste ni de retenir une prémisse devenue fausse. La vérification seule associée à la prévision commune rend les deux crédits mais change la fin du parcours, avec 14 gestes.
- **R.** Les lectures d’un autre projet ne sont utiles que si les comparaisons restent payables après la commande. Avec réservation et prévision commune, même en retirant la vérification de la preuve, le témoin est retrouvé en quinze gestes. Ce constat limite l’attribution à la preuve mémorisée. Il suffit de préserver l’occasion de réviser le modèle.

Les 422 consultations mesurées de l’extension prennent 255,67 ms au total, médiane 0,204 ms, p95 2,635 ms et maximum 21,921 ms. Le profil de ressources demeure distinct de celui du témoin, y compris en passif. Aucune économie générale de temps n’est établie.

## Mesures sur 40 départs

Cinq séries appariées, 21160 gestes rejoués. Le précédent K isolé U851b est la référence des colonnes +, − et Identiques. L’égalité porte sur la trajectoire du jeu. Temps en ms, chargement médian du lecteur et durée de décision avant émission. Pic de mémoire en Kio. CPU cumulé des processus. Les exécutions concurrentes limitent la comparaison des durées. Les refus de dépense ne donnent aucun dépassement du plafond de 32 branches.

| Variante | Jeux | Niveaux | Gestes | + | − | Identiques | Nœuds | Transitions | Coupures | CPU | Chargement médian | Choix médian | p95 | max | Pic |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| empty | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11220483 | 3 | 103435 | 386.2 | 3.69 | 8.36 | 1456.1 | 351464 |
| active | 18 | 135 | 4453 | 16 | 0 | 37 | 472660 | 12978239 | 3 | 103853 | 403.3 | 3.55 | 8.34 | 1090.5 | 352028 |
| passive | 15 | 119 | 4080 | 0 | 0 | 39 | 458354 | 11473119 | 3 | 100686 | 406.7 | 3.57 | 7.89 | 1527.7 | 365016 |
| unlinked | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11335772 | 3 | 106277 | 424.5 | 3.79 | 8.11 | 1343.8 | 334656 |
| restart | 18 | 135 | 4453 | 16 | 0 | 37 | 472660 | 12978239 | 3 | 111089 | 425.4 | 3.54 | 8.43 | 1399.5 | 338376 |

| Source de développement | K sans leçon | K instruit | H conservé |
|---|---|---|---|
| 5 officiels locaux | 3 jeux, 21/33, 415 gestes | 4 jeux, 27/33, 739 gestes | 5 jeux, 33/33 |
| 35 créations | 12 jeux, 98/237, 3672 gestes | 14 jeux, 108/237, 3714 gestes | 35 jeux, 237/237 |

## Contrôles ciblés

2732 gestes rejoués sur six cas de développement. Les deltas de cette table se rapportent à l’élève instruit précédent. La colonne Formation agrège les compteurs de perception, de mobilisation et de construction enregistrés par l’extension avant décision. Les nœuds et les transitions couvrent le moteur entier. Les mesures n’impliquent aucun avantage sur le coût tant que les suites obtenues diffèrent.

| Variante | Niveaux | Gestes | + | − | Choix avec l’extension | Formation | Nœuds | Transitions | CPU ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| previous | 20 | 488 | 0 | 0 | 373 | 380728 | 16663 | 2104189 | 12105 |
| joined | 20 | 488 | 0 | 0 | 373 | 380728 | 16667 | 2104211 | 13058 |
| observer | 2 | 102 | 0 | 18 | 0 | 46724 | 2148 | 443843 | 7619 |
| protected | 3 | 110 | 0 | 17 | 0 | 77990 | 2269 | 522192 | 7415 |
| wait | 2 | 102 | 0 | 18 | 0 | 46724 | 2148 | 443843 | 6744 |
| reserved | 4 | 115 | 0 | 16 | 0 | 102929 | 2361 | 599235 | 7915 |
| reused | 4 | 114 | 0 | 16 | 0 | 102647 | 2349 | 592703 | 7934 |
| both | 4 | 115 | 0 | 16 | 0 | 102929 | 2361 | 599091 | 7978 |
| withheld | 4 | 122 | 0 | 16 | 0 | 96283 | 691 | 461744 | 7463 |
| explicit | 20 | 488 | 0 | 0 | 373 | 380728 | 16667 | 2104211 | 11868 |
| gradual | 20 | 488 | 0 | 0 | 373 | 380728 | 16663 | 2104189 | 11479 |

## Vérification et reprise

[Gel 2be73bceb](https://github.com/yannick-fontan-1981/sra-playground/commit/2be73bceb695ebb4f1d005a6e8a4923dde4c241f) · [Conditions](../../scripts/unified/transmission/receipt.mjs) · [Assertions](../../scripts/unified/transmission/receipt-results.mjs). Les 89 tests du périmètre passent. Les 266 exécutions comprennent 23 892 gestes rejoués. Relecture avec Node 24.

```powershell
node --max-old-space-size=6212 scripts/unified/transmission/receipt-results.mjs
```

Le prochain bilan inventorie passivement le capital au [repère U858b](U858-resultats.md) en séparant les versions, la mobilisation et les preuves d’apprentissage. Les calculs exploratoires de classification restent hors du gel. Aucune déduction de transfert natif ni d’acquisition durable à partir de la seule vérification d’un chemin de raisonnement. Les expériences de mémoire interparties restent en C isolé. Maintien des droits, exclusions, pilote par défaut, H et U447z.
