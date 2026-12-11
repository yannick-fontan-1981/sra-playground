# Lot 5 · Lecture chronologique des 21 jeux

## Campagne 3 · 10 décembre 2026 à Recife

**5 520 blancs sur 11 667, soit 47,31 %.** Gain net de 924 champs, dont 57 Why, 427 Check et 440 Observed. Il reste 6 147 champs orange et aucun absent. Les 280 renouvellements portent sur 141 textes améliorés et 139 textes identiques. Ils sont exclus du gain. La comparaison avec le rendu Chromium de campagne 2 confirme 1 065 changements visibles.

**Moyenne partielle de 3,94/5** contre 3,88. Les 21 jeux restent partiels. 914 décisions sur 3 889 couvrent 86 niveaux sur 134. Le périmètre cumule les 354 décisions antérieures et 560 supplémentaires. Il inclut les répétitions d’un schéma relu puis contrôlées individuellement contre les reçus. Ce décompte mesure la couverture de la revue et ne constitue ni un échantillon aléatoire ni une étude auprès d’utilisateurs. La révision de TR87 sur des textes inchangés vient de la rupture entre préparation et test aux actions 161 et 163.

**Rejeu final** sur `91c260a387b31300f6b25927bf0e4d8e0075cc1e`, run [48676247688](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676247688). Le premier gel `024fed82` avait révélé une liste d’alternatives manquante dans un test de comparaison. Le repli est corrigé. Les deux anciens tests de sélection de relais comparent désormais les deux extrémités à la prévision historique. Les 32 jeux, dont 11 témoins, sont partis du niveau 1 avec un seul worker par jeu. Les 213 niveaux et 7 517 gestes gardent les commandes, grilles publiques, animations, effets, empreintes de préfixes et budgets. Marge minimale de 6272 ms. Les 15 groupes ont cumulé 2514,273 s de jeu. Du premier groupe au dernier contrôle de groupe, 827 s se sont écoulées avec un pic de 11 groupes simultanés.

**Contrôles**. Typage, 822 tests et 175 entrées de continuité archivées sur 26 fichiers. Consommateurs communs et 151 tests ciblés dans [48676247632](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676247632). Rendu Chromium `fcd7d10a9d2a325201d4ca5a39a12fd25a9cc76f`, run [48678649782](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678649782). Sur le lot, 2 732 images comparées et 914 liens suivis. Avec témoins, 2 861 images et 957 liens. Zéro différence de texte ou de couleur hors des décisions validées.

**Registre** reconstruit sur `7222a35cdcbefe7d573a9b53154e9d16d749c710`, run [48678715749](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678715749). Les 1 639 signatures comprennent les 501 champs antérieurs conservés ou renouvelés et les nouvelles admissions. SS01 A37 reste orange pour Why, blanc pour Check et Observed. Les 33 champs protégés de SS01 et SS05 et les 23 Check de SS07 sont préservés.

**Synchronisation**. Branche `codex/sic-clarity-lot-5`. Le dernier main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` est déjà intégré par la fusion `7baa159`. Zéro commit de retard. Aucune fusion vers main et aucune publication. Le commit documentaire qui contient ce bilan suit les SHA vérifiés ci-dessus.

[Notes](lecture-21.md) · [Comparaison par champ](reader-field-review.json) · [Choix de lecture](campagne-3-relecture.md) · [Signatures](campagne-3-signatures.json) · [Mesures](campagne-3-positions.json) · [Contrôles](campagne-3-controles.json)

**Suite**. TRIA A13–15 et GMAP A16–20, puis le premier passage où un corps réel contredit la prévision dans SS06, SS08 et SS09. Relire aussi TR87 A159–164.

## Notes partielles

| Jeu | Avant /5 | Après /5 | Niveaux lus | Gestes lus | Blancs Why / Check / Observed | Gain net | Blanc | Orange |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| TRIA | 3,2 | 3,4 | 2/6 | 11/119 | 105 / 109 / 110 | 6 | 90,76 % | 33 |
| GMAP | 3,3 | 3,5 | 2/6 | 9/69 | 65 / 65 / 64 | 9 | 93,72 % | 13 |
| CASC | 3,7 | 3,7 | 2/6 | 8/95 | 93 / 93 / 92 | 0 | 97,54 % | 7 |
| GRAV | 3,7 | 3,7 | 3/6 | 8/80 | 58 / 58 / 38 | 0 | 64,17 % | 86 |
| REWI | 3,7 | 3,7 | 3/6 | 12/31 | 9 / 12 / 12 | 0 | 35,48 % | 60 |
| MOTO | 3,9 | 3,9 | 3/6 | 8/57 | 57 / 57 / 57 | 0 | 100,00 % | 0 |
| ONDE | 3,9 | 3,9 | 6/6 | 26/44 | 32 / 32 / 34 | 0 | 74,24 % | 34 |
| SS08 | 3,6 | 3,9 | 6/8 | 129/463 | 5 / 122 / 125 | 228 | 18,14 % | 1137 |
| DICO | 3,9 | 4,0 | 6/6 | 21/71 | 4 / 7 / 20 | 12 | 14,55 % | 182 |
| KATA | 3,8 | 4,0 | 6/6 | 105/144 | 144 / 144 / 52 | 0 | 78,70 % | 92 |
| RSWP | 3,9 | 4,0 | 6/6 | 84/110 | 43 / 74 / 49 | 102 | 50,30 % | 164 |
| TR87 | 4,1 | 4,0 | 3/6 | 16/199 | 196 / 199 / 96 | 0 | 82,24 % | 106 |
| VC33 | 4,0 | 4,0 | 5/7 | 11/192 | 192 / 192 / 52 | 0 | 75,69 % | 140 |
| LS20 | 4,0 | 4,1 | 2/7 | 60/393 | 37 / 46 / 43 | 54 | 10,69 % | 1053 |
| SS06 | 4,0 | 4,1 | 5/8 | 130/405 | 4 / 128 / 128 | 243 | 21,40 % | 955 |
| SS09 | 4,0 | 4,1 | 5/8 | 140/739 | 23 / 138 / 138 | 270 | 13,49 % | 1918 |
| TRCP | 4,1 | 4,1 | 6/6 | 81/240 | 237 / 240 / 240 | 0 | 99,58 % | 3 |
| VALV | 4,1 | 4,1 | 4/6 | 8/57 | 57 / 57 / 57 | 0 | 100,00 % | 0 |
| VOIS | 4,1 | 4,1 | 4/6 | 12/196 | 196 / 196 / 72 | 0 | 78,91 % | 124 |
| GLOB | 4,2 | 4,2 | 2/6 | 22/79 | 67 / 66 / 64 | 0 | 83,12 % | 40 |
| TEQU | 4,2 | 4,2 | 5/6 | 13/106 | 106 / 106 / 106 | 0 | 100,00 % | 0 |

## Lecture par jeu

### TRIA · 3,4/5

A13 localise une ouverture modifiée et les 457 inchangées. A14 oppose Right seul à Right après Left. A15 mesure les deux échanges de huit pixels.

A13 et A15, condenser le choix entre directions sans perdre le rôle encore incertain des ouvertures. À A14 isoler aussi le témoin dans le Check.

### GMAP · 3,5/5

A16 distingue les deux positions connues du mouvement indécidable. A17–20 expliquent les égalités puis les essais les moins fréquents.

Relier explicitement la perte de correspondance à la reprise des essais. Conserver les régions modifiées dans les Observed A17–20.

### CASC · 3,7/5

A67–68. Une position acquise prépare le contact. Les deux textes orange évitent de déduire le déplacement de la pièce de celui de l’acteur.

Identifier le témoin du déplacement entre les colonnes 8 et 7. Le garder non confirmé si seul le mouvement de l’acteur est visible.

### GRAV · 3,7/5

A19–23. La position et le décalage sont vérifiables. À A21 le résumé en pixels perd le lien avec Down et les clics antérieurs.

A21 puis après A23, retrouver l’effet des clics, le décalage du vert et le réemploi de la forme.

### REWI · 3,7/5

A1 et A27. Le texte hérité conserve l’égalité des directions et le motif 8 × 8. Le résultat chiffre la comparaison, mais la justification se répète.

A1 et A27, expliquer le départage de directions également prioritaires.

### MOTO · 3,9/5

A3, A5 et A14 localisent la pièce fixe et le test de lancement. Le transfert est visible mais le Why A14 concentre trop d’informations.

A14, séparer la raison du test et la prévision de transfert, puis lire les gestes suivants.

### ONDE · 3,9/5

A23 garde les deux échanges de 47 et 48 pixels. À A24 on peut suivre les deux décalages, la sélection et les jauges.

A22–24, justifier l’ordre des boutons et conserver les deux échanges de couleur.

### SS08 · 3,9/5

A337 sépare le déplacement de l’image 3, le changement inattendu de l’image 4 et les appuis de l’image 5. A338 en tire une nouvelle prévision vérifiable.

A160 et A381, A390–391, retrouver la première divergence et les éléments du plan encore valides.

### DICO · 4,0/5

A27 et A32. Le premier site et le dernier instant de réponse sont vérifiables. Le nombre de candidats reste conditionnel à la règle supposée.

A27, raccourcir la justification de l’ordre de recherche. A32, relier le groupe initial au test suivant.

### KATA · 4,0/5

A21–28. La prochaine position, le but final et le nombre d’entrées après le geste sont distincts. La destination est vérifiée sur 102 étapes.

A21–27 et déplacements comparables, mesurer le déplacement et la stabilité du contour. Les 92 retours orange conservent cette information.

### RSWP · 4,0/5

A1–60. La lecture des cinq premiers niveaux sépare les panneaux de commande des pièces concernées. A60 distingue les événements des images 5 et 21.

A12–14 et A20–21, lever les ambiguïtés de salle. A34, A44, A52 et A55–56, préserver capacité, disponibilité et attente.

### TR87 · 4,0/5

A159–164. La relecture révèle deux ruptures entre édition et translation. Les retours localisent des régions mais ne tranchent pas le test. Texte inchangé, note révisée.

À A161 et A163, expliciter la raison du changement d’hypothèse et ce que les pixels permettent de conclure.

### VC33 · 4,0/5

A26–29. Les marques et les références sont distinguées et chaque débit est contrôlé. Le Why répète les coordonnées.

Après A29, suivre les marques avec moins de répétitions.

### LS20 · 4,1/5

A348–364. La jauge prévue au prochain geste se distingue du solde final. A355 sépare entrée et arrivée. A360 distingue 1, 21 et 16.

A348–364, éviter de répéter le motif complet. A365–377, A380 et A389–392, relier rotation attendue, contact, réserve et carte apprise.

### SS06 · 4,1/5

A101, A102 et A107. Le retour situe les deux pièces à la même image. Le contrôle préalable mentionne séparément le réflecteur.

A87 et A116, raccourcir les contrôles de groupes de passages. A188 et A315, isoler le fait qui contredit le plan.

### SS09 · 4,1/5

A466–475. Le trajet continue malgré le changement de préfixe. Le partenaire est localisé et l’ancien appui ne suffit plus à décrire sa position.

A303, A313 et A716, éclairer les changements de passage. A476, garder la simultanéité de la victoire et la position des deux pièces.

### TRCP · 4,1/5

A20–24. Le décompte des ouvertures, les deux sorties à préserver et les trois couleurs à l’image 3 restent explicites.

Suivre le changement de sortie et les effets retardés.

### VALV · 4,1/5

A24–26. Le seuil de neuf pixels vides, l’apport et la décharge sont distincts. Les trois récepteurs restent suivis entre les images 6 et 7.

Poursuivre après A28 et vérifier les critères de fin du transfert.

### VOIS · 4,1/5

A183–185. La sélection prépare un déplacement et libère la case suivante. L’inventaire des cinq voisins alourdit A184.

À A184, isoler le voisin décisif et conserver la preuve des autres.

### GLOB · 4,2/5

A15–18. Le rapport entre 64 et 32 pixels justifie la priorité. Les essais sans effet sont correctement limités à la configuration.

A16–18, expliciter le changement d’essai sans répéter tout le contexte.

### TEQU · 4,2/5

A21–24. Un ajustement sans dépense se distingue de la pose qui réduit le stock. La transition d’A23 reste à préciser.

A23, distinguer alignement et pose. Étendre la lecture aux interruptions.
