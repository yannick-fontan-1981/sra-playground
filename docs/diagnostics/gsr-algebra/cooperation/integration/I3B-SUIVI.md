# I3B · Qu’est-ce que le moteur choisit seul ?

**Lot ouvert.** Les 137 jeux ont été testés et les 443 fiches ont donné une réponse sur banc. Dans la campagne de référence, aucune nouvelle victoire ni solution alternative n’est attribuable au routage. Le diagnostic le plus utile est l’écart entre sélectionner une procédure et obtenir l’admission de son geste.

## Du catalogue aux faits

[Prise en main](I3B-UTILISATION.md) · [Matrice des 443 fiches](I3B-routes.csv) · [Juges et appels par module](I3B-library.json) · [Code de la bibliothèque](https://github.com/yannick-fontan-1981/sra-playground/commit/ab853822daf1e8c1359b8ddda8569da2338d44a8)

| Résultat sur les données des juges | Fiches |
|---|---:|
| Une fiche choisie sans objectif nommé | 221 |
| Une seule méthode choisie, intitulé encore ambigu | 105 |
| Sélection autonome non démontrée | 117 |
| Total | 443 |

Les 105 fiches correspondent à 42 méthodes partagées. Au total, 263 des 340 opérations distinctes ont été sélectionnées sans but nommé. Les 117 fiches restantes incluent 58 interprétations partagées et 59 fiches à méthode unique. Le choix automatique s’appuie sur des rôles d’entrée fournis par le banc. La découverte de ces rôles depuis les images reste ouverte pour la majorité des fiches.

Les juges de I3 ont exercé les 293 méthodes historiques et les 47 familles de formules, dont 1 175 instances vérifiées sur 157 850 réponses. Les 122 juges passent, avec quatre rejeux complémentaires pour couvrir les intitulés partagés. Un même banc rejoué sous plusieurs intitulés n'est pas une démonstration indépendante de chaque interprétation. Les 235 tests des modules, 18 tests de suivi et 11 tests de bibliothèque passent. Les 57 modules sont appelés dans les tests. Treize le sont en partie.

## Dans le moteur natif

[Version mesurée](https://github.com/yannick-fontan-1981/sra-playground/commit/dcaf2b4ba30a9a4d3b688d45748b6623a6a045fb) · [Campagne](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50605262111) · [137 jeux](I3B-native.csv) · [923 niveaux](I3B-native-levels.csv) · [Détail](I3B-native.json) · [411 reçus](I3B-native.br)

Un même SHA, démarrage au premier niveau, mêmes graines et plafonds par jeu, un worker par partie. I3 reste actif dans les trois variantes. Le mode témoin désactive le routage supplémentaire. Le mode observation calcule ses propositions sans les appliquer. Le mode actif peut réorienter une expérience isolée, jamais une série engagée.

| Variante | Gestes liés au retour | Niveaux atteints | Niveaux gagnés | Jeux complets | Arrêts au temps |
|---|---:|---:|---:|---:|---:|
| I3 témoin | 23 351 | 791 | 766 | 112 | 4 |
| Observation | 23 473 | 792 | 768 | 113 | 2 |
| I3B actif | 23 479 | 792 | 768 | 113 | 2 |

Chaque retour passe par V02, D02, G02, F02 et V07. Une prédiction apprise déclenche une seconde vérification S02 sur 16 741 retours de 125 jeux. Deux hypothèses apprises incompatibles déclenchent F08 sur 31 retours de 8 jeux. La boucle emploie des projections natives des fiches. Le catalogue autonome complet reste optionnel.

Sur 22 occasions de contraste, la chaîne D05 → G02 → S03 identifie quatre alternatives fondées sur l’historique. Sur DIM6, le geste proposé à la commande 152 était déjà choisi par I3. Sur DIM2, aux commandes 151, 155 et 157, le routeur suggère ACTION1. La famille de préparation réintègre ACTION3 depuis les commandes publiques. Aucun premier geste divergent dans les préfixes communs. Les deux crédits supplémentaires par rapport au témoin viennent de LS20, où ce dernier manque de temps et où le mode observation gagne autant que le mode actif. Les variations de longueur sur DIM3, DIM4 et DIM6 sont également liées aux plafonds de temps.

| Jeu | DIMS | DIM2 | DIM3 | DIM4 | DIM5 | DIM6 |
|---|---:|---:|---:|---:|---:|---:|
| Niveaux gagnés en actif | 1/9 | 2/8 | 3/8 | 0/6 | 2/6 | 3/8 |
| Gestes | 114 | 161 | 147 | 62 | 184 | 175 |

## Le signal prédictif

[Comparaison par jeu](I3B-forecast.csv) · [Rejeu chronologique](I3B-stream.json) · [Premier essai sur 40 jeux](I3B-pilot.json)

Le catalogue complet a reçu les faits du flux actif en rejeu chronologique, séparément de la sélection des gestes. Il a choisi sans identifiant D02 sur 137 jeux et L01 sur 125. E5-14 et K03 ont arbitré les désaccords sur 26 jeux. Trois arbitrages se sont produits aux frontières ou sans retour évaluable. Le rejeu dispose de 28 souvenirs du geste absents de la prédiction native après des récupérations internes. Les retours de crédit sont exclus des prédictions de changement visible.

Le premier essai comparait les succès et erreurs bruts d’experts exposés à des nombres de cas différents. Sur les 40 premiers jeux disponibles, il s’abstenait sur les 45 désaccords. La correction compare les mêmes occasions de désaccord, en maximisant le nombre de succès antérieurs et la réussite au dernier désaccord. Une prédiction n’est retenue que si toutes les hypothèses non dominées s’accordent. L’ordre d’arrivée des jeux définit le pilote, sans tirage aléatoire. Les 97 autres jeux servent de vérification exploratoire.

| Jeux | Désaccords | Tranchés | Effets justes sur les cas tranchés | Geste seul sur ces cas | Gain avec repli |
|---|---:|---:|---:|---:|---:|
| 40 pilotes | 45 | 31 | 14 | 19 | −5 |
| 97 autres | 113 | 71 | 48 | 29 | +19 |
| Ensemble | 158 | 102 | 62 | 48 | +14 |

Avec repli sur la dernière réponse du geste en cas d’abstention, on passe de 16 445 à 16 459 prévisions justes sur 16 769. Huit jeux progressent, sept reculent. Sur DIM6, le routeur obtient 16 effets justes sur 19 cas tranchés contre 7. La comparaison mesure la prévision de changement visible. Sur les 97 jeux hors pilote, seuls 19 ont présenté des désaccords et 14 ont eu au moins un arbitrage tranché. Elle ne mesure ni l’utilité de l’action pour un but ni l’effet sur les victoires.

## Deux essais d’admission sur DIM2

[Mesures locales](I3B-local.json) · [Traces](I3B-local.br) · [Écarter le geste répété](i3b-admit.patch) · [Demander le pair proposé](i3b-only.patch)

Les deux variantes expérimentales sont fournies séparément, chacune applicable par `git apply` à la version mesurée. Elles n’ont pas été activées dans le joueur de référence. Les parties locales repartent du premier niveau avec les mêmes plafonds. Les 150 premières commandes concordent avec le parcours GitHub.

À la commande 151, la première variante fait rejeter un geste isolé réintroduit par une famille. SIC sélectionne ACTION5. La seconde vérifie que le geste isolé correspond bien à la proposition du routeur et prévoit un repli sur le choix normal en cas de refus. SIC sélectionne alors ACTION1. Les deux modifient l’image. Toutes deux s’arrêtent au plafond de temps après 155 gestes, avec deux niveaux gagnés. Ce résultat motive un contrôle d’admission, sans justifier de contraindre les procédures sur les autres jeux.

## Vérification et suite

[Temps et lots](I3B-actions.json) · [Contrôle de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50605263514) · [Manifestes](I3B-continuity.json) · [Reçus](I3B-continuity.json.gz)

La campagne des 137 jeux a duré 30 min 39 s sur 72 lots, avec un pic de 20 simultanés. Le temps cumulé mesuré dans les niveaux des trois variantes est de 6 h 33 min 51 s. Avec la continuité, GitHub a exécuté 109 lots sur 34 min 56 s, pic simultané de 20, pour 9 h 31 min 02 s cumulées sur les runners.

Les 35 cohortes protégées couvrant 36 jeux passent le contrôle de continuité. Le contrôle global échoue sur le parcours acteur de SS09, à 3 niveaux sur 8 après 358 commandes. La trace de cet échec est identique à celle d’I1.

**Rester sur I3B.** Traiter les 117 fiches sans preuve de sélection automatique de méthode. Pour les 105 interprétations partagées, exiger un indice sur le résultat recherché avant de trancher. Tester l’admission d’une expérience face à deux actions ayant des conséquences différentes pour le but, avec retrait de la règle et validation sur les 137 jeux. I4 à I8 restent suspendus.
