# U841b · R change deux décisions, la convention fixe suffit ici

[Protocole](U841-protocole.md) · [Source 6a4a2b204](https://github.com/yannick-fontan-1981/sra-playground/commit/6a4a2b204930af7d27e74b3d0f624854fc617bbf) · [Archive](evidence/U841b-native.json.gz) · [Examen](../../scripts/unified/expectation-results.mjs)

**Une seule rupture rapporte un niveau, le deuxième de MEMO.** Le témoin sans nouvel apport atteint 15 jeux sur 40 et 115 niveaux sur 270. Avec les attentes et la composition, 15 et 116. Aucune perte de crédit ni nouveau jeu terminé. Le témoin fixe atteint lui aussi 116 en huit gestes de moins. Les quatre bras partagent le suivi de fraîcheur et la structure de question. Ils restent expérimentaux sur A+B déjà travaillés, sans droit sur D.

## Croisement

| M | R | Jeux | Niveaux | Gestes | Transitions | Sur les 20 |
|---|---|---:|---:|---:|---:|---:|
| 0 | 0 | 15 | 115 | 4 025 | 11 025 765 | 3 crédits |
| 1 | 0 | 15 | 115 | 4 025 | 11 033 772 | 3 crédits |
| 0 | 1 | 15 | 116 | 4 040 | 11 030 245 | 4 crédits |
| 1 | 1 | 15 | 116 | 4 048 | 11 040 724 | 4 crédits |

L’interaction en crédits vaut 116 − 115 − 116 + 115 = **0**, également nulle pour chacun des 40 départs. Avec R, la composition ajoute huit gestes sur LS19 et change le parcours de CATL sans gain. Sa contribution à la résolution dans ce croisement est donc nulle. Le bras 01 sait exploiter la régularité directement et reconnaître une récurrence répétée en une étape.

## Les deux décisions sur MEMO

1. Avant le geste 11, le premier de la deuxième disposition, une série présente dix éléments régulièrement espacés. Les bandes se ressemblent sur plusieurs caractéristiques observées. Possibilités concurrentes, plusieurs commandes, une indication de progression ou un décor. La question porte sur l’effet du contact avec un membre. Une offre hors de ces bandes est disponible. Le clic prévu en (29,61) devient (32,30). Le premier ne change rien dans le témoin passif, le second modifie 98 pixels dont 17 dans la zone mesurée. En retirant le droit de changer le choix après calcul de la prévision, même préfixe et empreinte `491060abbf2bb364c6df5eb59a2ca9a9f200a4c7acd62dd526917435c9333af0`.
2. À la réception 12, la marque manque, mais une seule origine est compatible avec la correspondance. La fonction a-t-elle survécu au porteur précédent ? Du premier épisode sont restés une classe de mouvement, trois confirmations et quatre correspondances. Le lecteur lie (30,12) à la position (33,48). Le retrait du droit de réutiliser cette conclusion garde le calcul effectué et son coût puis arrête la suite. Empreinte du contrôle `b17514a3279129517cbe44b4c6ec3b3dfbae9304fdcd491a1af0724c6128c1c6`.
3. À la réception 18, le motif ancien réapparaît en (34,12) sans être encore présent en (34,48) sur l’image précédente. Au geste 19, le clic en (50,32) conserve le suivi. Utiliser le motif ancien fait choisir (34,12) et perdre le deuxième crédit. Celui-ci intervient au geste 20 avec le contrôle temporel. Ensuite cinq gestes sans nouveau crédit.

Sans les deux raccourcis déclarés, M assemble deux chaînes. D’abord, séparation spatiale et répétition soutiennent une série interprétable comme indicateur et une distinction entre populations. Ensuite, déplacement d’une origine sans rivale et même type d’effet dans un autre épisode soutiennent un porteur remplaçable et une nouvelle opération. Retirer la composition **après privation des raccourcis** fait alors perdre un crédit. Sur le programme complet, les raccourcis ou la convention fixe suffisent. Aucun avantage propre de la profondeur des chaînes ni du volume de l’atlas sur les témoins équipés.

## Déclenchements inutiles et limites de mesure

| Situation | Effet mesuré et verdict |
|---|---|
| CATL, geste 1 | Les deux clics laissent la zone immobile. L’attente peut être compatible sans rendre le choix meilleur. |
| LS19, gestes 13 et 27 | La première préférence éloigne d’une destination proche d’une bande. Les deux mouvements sont possibles et le premier n’atteint pas l’adresse supposée. La prévision à un geste est prématurée. Le surcoût atteint huit gestes. |
| AS66, gestes 5 et 6 | À la première divergence aucune des deux commandes ne déplace le porteur. L’adresse n’est pas atteinte. Trois gestes supplémentaires. |
| LOGI et STCK | Des conclusions composées ne suffisent pas à remplacer le choix. Aucun crédit. |

Conserver les deux effets séparés. Une indication qui ressemble à une bande de progression ne dit rien à elle seule de la praticabilité d’un passage voisin. Réserver cette inférence aux cas où une action atteint réellement son objet, ou différer la lecture jusqu’à l’arrivée. Tester en C une convention visuelle trompeuse et un ancien porteur qui revient sans récupérer son rôle.

## Témoins complets

Les gains et pertes sont relatifs à U839, les égalités de parcours à 11. Les colonnes de questions, chaînes de plus d’une relation et préférences effectivement remises concernent les 20 départs G3. Le contrôle first modifie la comparaison globale, donc ses pertes sur les autres départs ne mesurent pas le seul effet des conventions.

| Variante | Jeux | Niveaux | Gestes | Niveaux G3 | Gestes G3 | Questions | Chaînes | Préférences | Gains | Pertes | Égaux /40 | Branches max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 15 | 116 | 4048 | 4 | 170 | 32 | 7 | 6 | 1 | 0 | 40 | 31 |
| plain | 15 | 115 | 4025 | 3 | 147 | 24 | 0 | 0 | 0 | 0 | 36 | 30 |
| join | 15 | 115 | 4025 | 3 | 147 | 24 | 0 | 0 | 0 | 0 | 36 | 31 |
| expect | 15 | 116 | 4040 | 4 | 162 | 33 | 0 | 4 | 1 | 0 | 38 | 30 |
| prior | 15 | 115 | 4025 | 3 | 147 | 0 | 0 | 0 | 0 | 0 | 36 | 30 |
| watch | 15 | 115 | 4025 | 3 | 147 | 24 | 7 | 0 | 0 | 0 | 36 | 31 |
| choice | 15 | 115 | 3999 | 3 | 121 | 18 | 4 | 0 | 0 | 0 | 36 | 31 |
| recall | 15 | 115 | 4035 | 3 | 157 | 23 | 7 | 6 | 0 | 0 | 39 | 31 |
| assembly | 15 | 115 | 4025 | 3 | 147 | 24 | 7 | 0 | 0 | 0 | 36 | 31 |
| alone | 15 | 115 | 4035 | 3 | 157 | 22 | 7 | 6 | 0 | 0 | 39 | 31 |
| transfer | 15 | 115 | 4025 | 3 | 147 | 1 | 0 | 0 | 0 | 0 | 36 | 30 |
| forget | 15 | 115 | 4035 | 3 | 157 | 23 | 7 | 6 | 0 | 0 | 39 | 31 |
| stale | 15 | 115 | 4045 | 3 | 167 | 32 | 7 | 6 | 0 | 0 | 39 | 31 |
| largest | 15 | 115 | 4036 | 3 | 158 | 26 | 7 | 5 | 0 | 0 | 39 | 31 |
| long | 15 | 116 | 4048 | 4 | 170 | 32 | 25 | 6 | 1 | 0 | 40 | 31 |
| short | 15 | 115 | 4025 | 3 | 147 | 24 | 0 | 0 | 0 | 0 | 36 | 30 |
| constant | 15 | 116 | 4040 | 4 | 162 | 24 | 0 | 4 | 1 | 0 | 38 | 30 |
| first | 12 | 94 | 3427 | 2 | 134 | 21 | 0 | 0 | 0 | 21 | 21 | 30 |
| flat | 15 | 116 | 4048 | 4 | 170 | 32 | 7 | 6 | 1 | 0 | 40 | 31 |
| direct | 15 | 116 | 4048 | 4 | 170 | 32 | 7 | 6 | 1 | 0 | 40 | 30 |
| permuted | 15 | 116 | 4048 | 4 | 170 | 32 | 7 | 6 | 1 | 0 | 40 | 31 |

Sur les 190 consultations G3 du modèle, 32 questions, sept chaînes, 25 conclusions accordées et six réorientations du premier choix. Les neuf appels s’appuyant sur l’épisode précédent sont des occasions, leur nombre ne mesure pas des apprentissages indépendants. L’assemblage de plusieurs prédicats concerne CATL, LOGI, LS19 et STCK. 6 791 éléments inspectés, 13 804 comparaisons, 5 690 liens consultés, 313 formations, deux coupures locales et un pic de 39 éléments conservés. Maximum global 31 branches sur 32. Temps avant choix G3, médiane 1,062 ms, p95 6,747 ms, maximum 14,055 ms et cumul 357,27 ms. Génération 20,42 ms, révision 261,38 ms cumulées. Charges simultanées.

Sur A+B, 456 261 développements, 274 recherches, 194 enquêtes, 269 sondes, 91 906 vérifications. 18 formes recensées dans le suivi, sans attribution causale à ce volume. Les 15 fins et 22 premiers niveaux restent acquis, zéro undo ou reset. Aucune persistance interparties native. Voir aussi la [distillation partielle](U839-resultats.md#distillation-partielle).

## Contrôle

Node 24. 840 départs, 84 107 commandes rejouées. Le protocole précise le lancement figé sur les seuls départs autorisés. Pour vérifier les archives et les retraits depuis cette remise, lancer ces commandes. Empreinte du rapport `818c1fa29e6bf8614f503e0b389f93434ff2ca6a9f6e39ae25567f9d1002ee40`.

```sh
node --test tests/unified/common-role-expectations.test.mjs tests/unified/expectation-results.test.mjs
node --max-old-space-size=9400 scripts/unified/expectation-results.mjs
```
