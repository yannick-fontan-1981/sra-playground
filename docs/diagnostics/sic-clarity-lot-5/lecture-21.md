# Lot 5 · Lecture chronologique des 21 jeux

## Campagne 2 · Vérification du 10 décembre 2026

**4 596 blancs, 7 071 orange et aucun absent.** Sur 11 667 champs, 175 phrases préécrites sont remplacées. Le détail comprend 44 Why, 78 Check et 53 Observed. Les 12 renouvellements de signatures déjà blanches sont exclus du gain. Le blanc passe de 37,89 % à 39,39 %, soit un gain de 1,50 point.

La moyenne des 21 notes passe de 3,84 à **3,88/5**. L’évaluation reste partielle pour chaque jeu. Elle couvre 354 décisions sur 3 889 et 66 niveaux sur 134, contre 226 décisions et 61 niveaux. Les 128 décisions supplémentaires suivent des difficultés identifiées. Elles ne forment pas un échantillon aléatoire.

**Branche** `codex/sic-clarity-lot-5`. La référence `main` est `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Git et GitHub confirment zéro commit de retard. La fusion antérieure contient déjà cette révision. Aucune intégration vers main ni publication du site. Les identifiants ci-dessous désignent les arbres vérifiés avant ce compte rendu.

**Rejeu** — Sur `8767f6ab`, le [run 48653806737](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653806737) réussit. La lecture de SS09 A465 révèle que le pas complet du relais écarte la nouvelle formulation. Sur `acbce26b7dcfad396433fdc2c0a75d3d3e466837`, le [run 48655639809](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48655639809) contrôle à nouveau les 21 jeux et 11 témoins à partir du niveau 1. Les 213 niveaux et 7 517 actions sont identiques aux références pour les commandes, les grilles et animations publiques, les effets et les préfixes. Les plafonds sont conservés. Les 15 groupes utilisent un seul worker par jeu. Le rejeu cumule 2560 s. Du démarrage du premier groupe à la fin du dernier contrôle de groupe, 688 s se sont écoulées, avec un pic de 14 groupes en cours.

**Vérifications** — [run 48655640129](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48655640129) pour les consommateurs partagés et 149 tests ciblés. Le [run 48658245285](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48658245285) sur `b4c06e03457ad2f24ccd7484181753aba12ed765` utilise les reçus du gel. Les fichiers de production sont identiques au gel, à l’exception du registre de signatures. Le typage, les 801 tests et le contrôle de continuité sur les 26 archives protégées sont vérifiés. La continuité réutilise les 175 entrées conservées, sans prétendre à un nouveau rejeu de tout le catalogue. Chromium a contrôlé texte et couleur des 11 667 champs du lot, comparé 1055 images pixel par pixel et suivi 354 liens de l’échantillon. Le panneau de production charge les chronologies natives. Il ne s’agit pas d’une session manuelle du site hébergé.

**Registre** — Le [run 48658344610](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48658344610) sur `fb8df2269b0e86e157e622f110891691822b08e8` reconstruit les 501 signatures sans écart et compare les 32 parcours à l’affichage antérieur. Sur les 187 signatures ajustées, 177 changements sont visibles, dont deux réécritures de champs déjà blancs. Les dix autres gardent le même texte. Les 33 champs de SS01 et SS05 restent aux couleurs attendues, dont le Why orange et les deux autres champs blancs de SS01 A37. Les 23 Check de SS07 sont conservés. Les reçus de référence restent accessibles dans les runs 48645959230, 48648455906 et 48648829205.

[Notes et périmètre](lecture-21.md) · [Champs comparés](reader-field-review.json) · [Admissions](reader-admissions.json) · [Signatures modifiées](campagne-2-signatures.json) · [Contrôles](campagne-2-controles.json)

**Prochaine action** — TRIA L1 A13–15. Comparer le retour de Right seul au test préparé par Left. Conserver le nombre d’ouvertures modifiées et les deux groupes de huit pixels avant d’admettre un Observed. Reprendre ensuite GMAP A16–20 et SS08 A337–338.

## Notes partielles

Chaque note estime la compréhension du geste, son utilité dans le plan, les repères visuels, le moment du choix et la leçon du retour. Un contrôle supplémentaire peut justifier un passage en blanc sans modifier l’appréciation du jeu. Les colonnes de couleur portent sur tous les gestes.

| Jeu | Avant /5 | Après /5 | Niveaux lus | Gestes lus | Blancs Why / Check / Observed | Gain net | Blanc | Orange |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| GMAP | 3,2 | 3,3 | 2/6 | 9/69 | 61 / 61 / 63 | 2 | 89,37 % | 22 |
| TRIA | 3,2 | 3,2 | 2/6 | 9/119 | 104 / 109 / 105 | 4 | 89,08 % | 39 |
| SS08 | 3,5 | 3,6 | 1/8 | 15/463 | 4 / 15 / 5 | 16 | 1,73 % | 1365 |
| REWI | 3,6 | 3,7 | 3/6 | 12/31 | 9 / 12 / 12 | 21 | 35,48 % | 60 |
| RSWP | 3,7 | 3,9 | 1/6 | 24/110 | 16 / 24 / 24 | 39 | 19,39 % | 266 |
| CASC | 3,7 | 3,7 | 2/6 | 8/95 | 93 / 93 / 92 | 0 | 97,54 % | 7 |
| GRAV | 3,7 | 3,7 | 3/6 | 8/80 | 58 / 58 / 38 | 0 | 64,17 % | 86 |
| DICO | 3,8 | 3,9 | 4/6 | 12/71 | 4 / 7 / 8 | 6 | 8,92 % | 194 |
| KATA | 3,8 | 3,8 | 5/6 | 10/144 | 144 / 144 / 52 | 0 | 78,70 % | 92 |
| LS20 | 3,9 | 4,0 | 2/7 | 26/393 | 24 / 24 / 24 | 53 | 6,11 % | 1107 |
| SS09 | 3,9 | 4,0 | 1/8 | 16/739 | 12 / 14 / 3 | 20 | 1,31 % | 2188 |
| ONDE | 3,9 | 3,9 | 6/6 | 26/44 | 32 / 32 / 34 | 0 | 74,24 % | 34 |
| MOTO | 3,9 | 3,9 | 3/6 | 8/57 | 57 / 57 / 57 | 0 | 100,00 % | 0 |
| SS06 | 4,0 | 4,0 | 2/8 | 8/405 | 4 / 8 / 5 | 5 | 1,40 % | 1198 |
| VC33 | 4,0 | 4,0 | 5/7 | 11/192 | 192 / 192 / 52 | 4 | 75,69 % | 140 |
| TRCP | 4,1 | 4,1 | 6/6 | 81/240 | 237 / 240 / 240 | 0 | 99,58 % | 3 |
| TR87 | 4,1 | 4,1 | 3/6 | 16/199 | 196 / 199 / 96 | 1 | 82,24 % | 106 |
| VALV | 4,1 | 4,1 | 4/6 | 8/57 | 57 / 57 / 57 | 0 | 100,00 % | 0 |
| VOIS | 4,1 | 4,1 | 4/6 | 12/196 | 196 / 196 / 72 | 4 | 78,91 % | 124 |
| TEQU | 4,2 | 4,2 | 5/6 | 13/106 | 106 / 106 / 106 | 0 | 100,00 % | 0 |
| GLOB | 4,2 | 4,2 | 2/6 | 22/79 | 67 / 66 / 64 | 0 | 83,12 % | 40 |

## Détail des séries

[CASC-GRAV-KATA](campagne-2-casc-grav-kata.md) · [CHRONOLOGIE](campagne-2-chronologie.md) · [COMPARAISONS](campagne-2-comparaisons.md) · [LS20](campagne-2-ls20.md) · [ONDE-DICO-MOTO](campagne-2-onde-dico-moto.md) · [RSWP](campagne-2-rswp.md) · [SS08](campagne-2-ss08.md) · [SUITE](campagne-2-suite.md) · [VC33-TEQU-VALV](campagne-2-vc33-tequ-valv.md)

### GMAP · 3,3/5

A16 rattache Right à l’immobilité des deux repères après Left et au projet de rencontre. A16–20, expliquer la perte de correspondance entre les pièces.

### TRIA · 3,2/5

Les trois issues du test sont plus lisibles. Le rôle du témoin A14 reste difficile à suivre. A13–15, comparer les deux essais de Right et conserver les ouvertures modifiées.

### SS08 · 3,6/5

La pose, la modification imprévue et les deux appuis ont des dates distinctes. A337 rend la première révision visible. A337–338, expliquer le second écart et la nouvelle prévision.

### REWI · 3,7/5

Le motif fixe et les vues déjà examinées expliquent pourquoi répéter Left avant de cliquer. A1 et A27, préserver l’égalité de priorité des directions.

### RSWP · 3,9/5

A62, A64 et A66 montrent le stock intact à la sélection. A67 vérifie les conversions sous Space. A109 prépare le récepteur. Lire les niveaux 1 à 5 et les capacités qui déterminent le choix des panneaux.

### CASC · 3,7/5

Les décisions voisines confirment le parcours. A67 et A68 ne fournissent toujours pas de Check composé ni d’image finale exploitable. A67–68, documenter le témoin attendu et son retour.

### GRAV · 3,7/5

A19–23 distingue l’apparition de la forme verte de la prise de contrôle. Suivre le réemploi de la forme après A23.

### DICO · 3,9/5

A31 conserve 32 possibilités au changement de vue. A32 explique le partage en deux groupes de 16. A27 et A32, décrire le sens de la propagation sans conclure sur la règle.

### KATA · 3,8/5

Les retours A21, A23 et A24 perdent les repères de forme et de direction. A21–28, distinguer effet local et inscription dans la trace.

### LS20 · 4,0/5

La découverte en A295 explique le réemploi de l’entrée à A355. A347 sépare détour et rotation. A360 situe la recharge. Alléger les étapes répétées A348–364 et vérifier les premiers transferts.

### SS09 · 4,0/5

Le départ en A450 et le pas justifié par A464 sont séparés de la clôture du préfixe. Le partenaire fixe et la destination restent visibles. A466–476, situer le titulaire de l’appui après le changement de préfixe.

### ONDE · 3,9/5

A20–23 confirme la comparaison des groupes. L’observation A23 en perd le détail. A23, conserver les deux groupes dans le résultat.

### MOTO · 3,9/5

Les quatre décisions voisines confirment les mesures existantes. Étendre la lecture au-delà des premiers contrôles.

### SS06 · 4,0/5

Le réflecteur et la sélection sont plus faciles à suivre autour d’A103. Les observations voisines perdent les positions. A101, A102 et A107, remplacer les comptes bruts de pixels par les poses.

### VC33 · 4,0/5

Les trois marques immobiles et les deux déplacements du vert sont distincts. La lecture reste locale. Suivre les marques après A29.

### TRCP · 4,1/5

Les ouvertures A67–70 réduisent le nombre restant. Les trois autres sorties servent de témoins. Vérifier les changements de sortie.

### TR87 · 4,1/5

A30 justifie la dernière direction. Le texte des entrées de règle reste répétitif. A159–164, alléger le lien entre préparation et mesure.

### VALV · 4,1/5

Les deux séquences autour du changement de niveau confirment les contrôles existants. Continuer après A28.

### VOIS · 4,1/5

Le déplacement et le changement de sélection préparent le prochain test, sans annoncer son résultat. A183–185, suivre la sélection jusqu’à son effet.

### TEQU · 4,2/5

Le voisinage d’A23 confirme les trois champs sans modifier le raisonnement affiché. Étendre la lecture aux interruptions de parcours.

### GLOB · 4,2/5

Les quatre clics distinguent la forme visée et le retour stabilisé sans conclure sur une sélection invisible. A15–18, préciser le critère de l’essai suivant.
