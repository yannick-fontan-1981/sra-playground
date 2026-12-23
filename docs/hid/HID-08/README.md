# HID-08 · Distiller les interactions de 137 jeux

**Le pilote corrigé passe de 154 à 157 niveaux sur 923, sans perte de niveau.** Il termine 16 jeux sur 137, comme auparavant. Il aborde 278 niveaux depuis le niveau 1. ELAS, RECR et SELE passent chacun au niveau 2. CAVA conserve 6/6 en 83 gestes. Les 25 SS ne changent pas.

Quand toute la collection du jeu est exclue du corpus appris, ELAS et RECR conservent leur gain et SELE revient à son score de départ. C’est un signal de transfert sur deux jeux. Les règles de conception ont bénéficié d’inspections de cas, notamment ELAS. Ce test exclut les exemples de l’apprentissage statistique, sans constituer une évaluation entièrement aveugle sur des jeux inconnus.

Le bilan d’efficacité est mitigé. Le pilote corrigé modifie 13 parcours et joue 9 011 gestes au lieu de 8 913. Les gestes à grille identique passent de 3 234 à 3 277. SELE à lui seul ajoute 73 gestes dont 57 à grille identique en accédant à un niveau supplémentaire. À résultat inchangé, CLRS, POLA et EVAS ont chacun une grille identique supplémentaire. Sur les 87 essais issus de la distillation, 21 prévisions intermédiaires sont confirmées et 2 essais obtiennent directement un crédit. Les autres prévisions sont réfutées. Le prochain progrès à mesurer est la diminution des essais réfutés à score conservé.

## Résultats chronologiques

Les écarts portent sur les niveaux franchis par rapport à la même référence. Le signe des deux dernières colonnes donne le bilan net sur les jeux inclus dans le modèle, puis sur ceux laissés de côté. La colonne de transfert de la vague E est vide car les 137 jeux ont été étudiés.

| Modèle | Jeux étudiés | Niveaux | Jeux terminés | Gains | Pertes | Acquisition | Transfert |
|---|---:|---:|---:|---:|---:|---:|---:|
| Référence | 0 | 154 | 16 | 0 | 0 | — | — |
| A | 10 | 156 | 16 | 2 | 0 | +2 | 0 |
| B | 30 | 154 | 16 | 2 | 2 | +2 | −2 |
| C | 60 | 154 | 16 | 2 | 2 | 0 | 0 |
| D | 100 | 149 | 15 | 2 | 7 | −5 | 0 |
| E | 137 | 149 | 15 | 2 | 7 | −5 | — |
| Groupe exclu | variable | 156 | 16 | 2 | 0 | — | +2 |
| **E corrigée** | **137** | **157** | **16** | **3** | **0** | **+3** | **—** |
| Groupe exclu corrigé | variable | 156 | 16 | 2 | 0 | — | +2 |

Les deux gains de la vague A apparaissent sur des jeux étudiés dès cette vague. B perd deux niveaux de REWI, alors encore extérieur. C intègre REWI sans récupérer ces niveaux. D et E perdent aussi cinq niveaux de LOGI. Ces résultats ont été conservés. Deux contrôles complémentaires excluent à tour de rôle chacune des six collections du catalogue de l’apprentissage, puis rassemblent les 137 résultats hors groupe. Les collections sont un découpage du dépôt, pas une garantie d’indépendance entre mécaniques.

## Pourquoi conserver un contrôle du changement de stratégie

Sur ELAS, après deux directions sans effet, le pilote essaie une région de l’image puis réessaie une direction. Sur RECR, il associe un clic et une commande d’activation. Une catégorie d’effet peut être mal prédite même quand le geste contribue à la victoire.

Sur REWI, certaines directions avaient déjà modifié la scène. Le pilote relançait pourtant une série de sondages. Sur LOGI, les nouveaux clics concurrençaient une exploration de clics existante. La correction conserve l’exploration quand une commande directionnelle a déjà provoqué un changement visible au niveau courant ou quand le clic est le seul moyen d’agir. Elle utilise les mêmes tables, sans nom de jeu. Les essais après correction sont une vérification sur le même catalogue.

## Périmètre de l’enseignement

- 137 jeux et 923 niveaux ont fourni **36 505 gestes**. Les 626 parcours manuels incluent 624 réussites. Les 214 parcours de validation des auteurs aboutissent. Sur les 30 parcours du pilote de référence, 21 aboutissent. Les 53 autres niveaux commencent par des sondages isolés.
- Le corpus figé contient donc **859 parcours gagnants et 64 blocages**. Les blocages restent dans le journal. Seul un parcours gagnant peut fournir une préférence de geste. Un parcours bloqué documente néanmoins les effets observés.
- En complément, 4 977 gestes en pratique isolée prolongent les 53 sondages. Trois parcours franchissent leur niveau, DIM2 L5, DIM3 L3 et DIM6 L6. Ce contrôle exploratoire a utilisé le pilote local en cours de développement, dont la version a varié pendant les essais. Il reste séparé des tables et de la campagne. 61 niveaux restent sans parcours gagnant vérifié dans l’ensemble de ces observations.
- Les 89 documents disponibles sont lus par un lexique de mécanismes. Sur 13 409 gestes, une ligne fournit un indice pour une hypothèse concurrente. Ce rapprochement lexical peut être erroné. Il ne constitue ni une validation humaine ni une lecture experte exhaustive des textes.

Le traitement est automatique. Avant le retour, le programme propose une classe de commande sur la base du préfixe, qualifie le geste démontré et prédit son effet visible ou une alternative. Il enregistre ensuite le retour. Les 36 505 comparaisons donnent 29 163 concordances, 2 340 alternatives observées, 4 143 réfutations des deux hypothèses et 859 crédits terminaux. Le contenu est plus limité que le dialogue humain sur CAVA. Il n’infère pas nécessairement le but ni la chaîne causale complète du niveau.

La contre-épreuve réinitialise chacun des 137 jeux et change le premier geste. Elle retrouve 137 fois le retour d’origine. L’alternative produit une grille différente 136 fois et une catégorie d’effet différente 119 fois. Sur les gestes suivants, le rapprochement avec un autre jeu reste observationnel. Une grille inchangée peut masquer une modification interne. Aucun crédit n’est attribué sur la seule ressemblance d’images.

## Ce qui entre dans le pilote

Le graphe relie l’intervention à un effet attendu sur l’affichage. Les rôles décrivent une proposition de pointage, déplacement, rotation de direction, répétition, inversion ou activation. Les sites sont décrits par leur position relative dans le champ, leur forme, la répétition et la fréquence du pigment. Les réponses possibles comprennent l’immobilité visuelle, l’effet proche, l’effet à distance, les deux ensemble, l’alignement directionnel et la transformation. L’alignement est un indice visuel, pas une identité d’objet prouvée.

Le pilote reçoit des fréquences agrégées et lissées, équilibrées par jeu, sans séquence, grille mémorisée, position absolue, identifiant de jeu ou couleur imposée. Un seul donneur peut suggérer un essai. Le nombre de donneurs et les contradictions sont conservés. La politique intervient en exploration, après les plans soutenus et les contrôles de sélection. Les sondages supplémentaires sont limités à douze par niveau. Le compteur du jeu est seul habilité à confirmer la victoire.

## Reproduction et preuves

Les [cohortes](../HID-08-waves.json) ont été fixées avant la campagne. Les tables cumulatives A à E sont produites sans consulter les résultats autonomes des autres vagues. Pour chaque partie un processus neuf reçoit l’observation publique, le budget et les commandes disponibles. L’évaluation se fait depuis le niveau 1 en mode `gsa-only`, sur un seul worker, avec autorité externe nulle. Aucun choix du solveur SIC, de Codex ou d’un oracle n’est injecté. Des primitives partagées d’observation et de transition restent utilisées. Le banc vérifie les ouvertures, graines, budgets, versions, nombres de commandes et crédits. Les 137 traces de référence reproduisent exactement celles du [chantier précédent](../HID-intentions.md).

La [campagne initiale](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51406010595) au commit `773eb25e8` dure 9 min 22 s pour 959 parties, avec 20 lots simultanés au maximum et 1 h 25 min 17 s de jeu cumulé. Le [contrôle de la correction](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51407916408) au commit `15df10a6` dure 3 min 05 s pour 274 parties, avec un pic de 20 lots et 22 min 54 s de jeu cumulé. Les durées murales couvrent le lancement et les contrôles des tâches GitHub, hors téléchargement et audit local. La seconde révision inclut aussi la déclaration du type de relation `responseTo` synchronisée sur la branche.

[Résultats par jeu](results.json) · [Inventaire](inventory.json) · [Journal](lessons.json.gz) · [Pratique supplémentaire](supplement.json.gz) · [Contre-épreuves](contrasts.json)

Dans chaque ligne du journal, les colonnes donnent dans l’ordre le contexte, la proposition, le rôle observé, les descripteurs visuels, la prévision, l’alternative, le numéro de ligne éventuel, l’effet, le verdict, les deux empreintes de grille, la réponse dominante des autres jeux, sa concordance et la présence d’un effet concurrent. Les statistiques interjeux sont calculées après l’apprentissage à des fins de diagnostic uniquement.

Depuis la racine du dépôt, avec Node 24 et les archives [campagne](waves.tar.gz) et [correction](guard.tar.gz) présentes dans le dossier courant du rapport, exécuter les commandes suivantes.

```sh
mkdir waves guard
tar -xzf docs/hid/HID-08/waves.tar.gz -C waves
tar -xzf docs/hid/HID-08/guard.tar.gz -C guard
node scripts/hid/wave-report.mjs waves guard reproduced.json
node --test tests/gsa-*.test.mjs
```

Pour reconstruire l’enseignement il faut aussi disposer du dépôt des oracles, des observations natives et des reçus décompressés de la [campagne antérieure](../HID-intentions-receipts.tar.gz). Les scripts `capture-teaching.mjs`, `distill.mjs` et `check-alternatives.mjs` prennent en entrée ces données hors pilote. Le troisième argument de `distill.mjs` doit désigner un répertoire de sortie distinct pour les nouveaux essais.
