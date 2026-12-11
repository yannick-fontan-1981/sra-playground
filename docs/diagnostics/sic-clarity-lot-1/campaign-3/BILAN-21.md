# SIC · Lot 1 · Troisième campagne

**9 295 champs blancs sur 11 661, soit 79,7 %.** Le nombre de décisions dont les trois explications sont en blanc passe de 476 à 2 150. La moyenne éditoriale passe de 3,47 à **4,01/5**. Quinze jeux atteignent au moins 4/5. REGN, SS03, FUIT, GIGO, EVAS et SWCH restent sous le seuil.

La [source de lecture](https://github.com/yannick-fontan-1981/sra-playground/commit/ef61a589714b6446ec59e583307cb57c209cd317) associe les formulations aux 21 sessions natives déjà jouées depuis L1. Elle réutilise les 136 niveaux, les 3 886 commandes et le reset distinct de SS04. La couche de présentation n’intervient ni dans les budgets ni dans les décisions du moteur. La lecture de campagne 3 est disponible dans le viewer de la branche. Le site public et la branche main restent hors périmètre.

[Exemples anglais](EXEMPLES.md) · [Mesures par canal](counts.json) · [Décisions et motifs](decisions.json) · [Notes et empreintes](notes.json) · [Contrôles](CONTROLES.md) · [Reprise](REPRISE.md)

## Comparaison par jeu

C1, C2 et C3 sont les notes provisoires sur 5. Le gain et les flèches comparent C2 à C3. Chaque flèche porte sur les champs admis pour le canal indiqué. Une opération ajoute un triplet uniquement si les trois canaux sont admis séparément. Les contrôles incluent le reset indépendant. La colonne « Blanc » donne la proportion de champs admis sur tous les champs du jeu.

| Jeu | C1 | C2 | C3 | Gain | Why | Check | Observed | Orange | Blanc | Triplets | Amélioration | Limite |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| DC22 | 1,7 | 2,4 | **4,0** | +1,6 | 23 → 538 | 12 → 547 | 22 → 387 | 418 | 77,9 % | 387 | Le marqueur révèle un bouton. La surface modifiée explique le nouvel essai. L’attache et le déplacement ont chacun leur contrôle. | Quelques approches de prise et des phases intermédiaires restent difficiles à relier au dernier essai. |
| REGN | 2,0 | 2,2 | **3,1** | +0,9 | 2 → 93 | 19 → 62 | 4 → 15 | 226 | 42,9 % | 15 | Les essais comparés ont un ordre, un nombre et un précédent. À A92, le lecteur distingue la position de départ, la prévision et la perte de suivi. | Les retours identifient rarement une seule silhouette. Le mouvement et le transfert restent indécidables à A92. |
| SS03 | 3,0 | 3,2 | **3,9** | +0,7 | 130 → 326 | 193 → 448 | 10 → 448 | 251 | 83,0 % | 305 | La marche prépare une traction. À A483, la fermeture pousse six pièces à gauche, puis une pièce vers le haut. | Les liens vers les barrières plus tardives manquent sur certains trajets. A48 garde son Why hérité. |
| SS04 | 2,8 | 3,6 | **4,0** | +0,4 | 30 → 339 | 59 → 387 | 283 → 375 | 231 | 82,7 % | 294 | Le poids, la pièce commandée et la porte sont suivis séparément. Le résumé distingue la tentative, le reset et la reprise. | L’effet de plusieurs contrôles simultanés et quelques échanges de rôle restent difficiles à attribuer. |
| G50T | 3,0 | 3,2 | **4,0** | +0,8 | 7 → 121 | 77 → 243 | 35 → 200 | 339 | 62,5 % | 87 | La durée du trajet et celle du détour se comparent. Les contacts enregistrés et la fenêtre de franchissement sont situés dans le temps. | Certains signaux brefs et les superpositions de trajets ne permettent pas de départager les pièces. |
| ISOS | 2,8 | 3,1 | **4,0** | +0,9 | 5 → 33 | 1 → 33 | 5 → 5 | 28 | 71,7 % | 5 | Le côté exposé et le modèle permettent de comprendre pourquoi cette face est essayée. | Le résultat de croissance de chaque face reste souvent hérité. |
| FUIT | 1,4 | 3,3 | **3,9** | +0,6 | 16 → 190 | 141 → 186 | 137 → 137 | 57 | 90,0 % | 137 | Le trajet de poursuite précise la cible. La position après dépôt est distincte de la prise suivante. | Quatre attentes gardent une autre hypothèse de fuite. Le suivi reste fragile sous un obstacle. |
| KEYD | 2,7 | 3,3 | **4,1** | +0,8 | 2 → 153 | 89 → 153 | 118 → 118 | 35 | 92,4 % | 118 | L’explication relie la première case à la prise, puis à la place nécessaire dans l’inventaire. | Les pièces masquées restent difficiles à identifier, y compris à A144. |
| GIGO | 3,0 | 3,4 | **3,9** | +0,5 | 7 → 70 | 18 → 70 | 2 → 2 | 68 | 67,6 % | 2 | Le lecteur suit la salle, ses pièces et son ouverture sur le même déplacement. | Les murs après mouvement et le lien entre deux essais reposent encore souvent sur le retour hérité. |
| EVAS | 3,1 | 3,5 | **3,9** | +0,4 | 16 → 86 | 19 → 86 | 5 → 5 | 81 | 68,6 % | 5 | Le nombre d’observations et la durée d’attente expliquent la recherche d’un passage entre les patrouilles. | Le retour ne montre pas encore assez souvent à quel instant la prévision a été confirmée. |
| SB26 | 3,0 | 3,5 | **4,2** | +0,7 | 1 → 124 | 106 → 124 | 116 → 116 | 8 | 97,8 % | 116 | Le jeton est relié à sa séquence et au premier emplacement compatible. Les doublons sont comparés. | La validation de la séquence complète et certaines équivalences restent à préciser. |
| TU93 | 1,7 | 3,5 | **4,1** | +0,6 | 91 → 202 | 134 → 204 | 26 → 26 | 183 | 70,2 % | 26 | Le retour prévu du poursuivant motive le choix latéral. Une superposition prévue est distinguée du contact passé. | Il manque souvent l’observation de la séparation et la vérification de la phase suivante. |
| FITE | 3,2 | 3,6 | **4,1** | +0,5 | 12 → 64 | 34 → 64 | 25 → 25 | 39 | 79,7 % | 25 | Le détour devient lisible quand le lecteur voit quelles issues restent ouvertes après le premier pas. | Les temps d’exposition et les effets d’un essai sans mouvement restent à relier au choix suivant. |
| SWCH | 3,0 | 3,7 | **3,9** | +0,2 | 14 → 184 | 170 → 198 | 30 → 30 | 182 | 69,4 % | 30 | Le détour vers le contact est relié au passage visé. À A28, une place d’éclairage devrait être consommée. | La recharge, la couleur et certaines traversées dans l’obscurité restent mieux décrites par l’hérité. |
| GORI | 3,4 | 3,7 | **4,1** | +0,4 | 32 → 45 | 43 → 45 | 24 → 33 | 15 | 89,1 % | 32 | La trajectoire animée donne le point de comparaison suivant. La surface des formes départage deux clics. | À A30, le changement de référence de la jauge manque encore d’explication. |
| CD82 | 3,3 | 3,8 | **4,2** | +0,4 | 58 → 111 | 87 → 111 | 6 → 68 | 43 | 87,1 % | 68 | Le lecteur distingue l’orientation de l’outil, les pixels recopiés et ceux qui diffèrent encore. | Les observations qui demandent de recompter les modèles compatibles conservent l’ancienne formulation. |
| THER | 2,8 | 3,8 | **4,0** | +0,2 | 22 → 44 | 31 → 40 | 22 → 24 | 33 | 76,6 % | 23 | Le dernier essai de direction, les égalités de surface et les quotas unitaires sont distingués. | Le lecteur doit encore relier certaines variations de couleur au décompte suivant. |
| HOLE | 3,6 | 3,9 | **4,2** | +0,3 | 64 → 77 | 77 → 77 | 41 → 70 | 10 | 95,7 % | 70 | Le nombre d’espaces fermés justifie le choix de couleur. Le bord du nuancier confirme la sélection, indépendamment du remplissage. | L’animation finale, les remplissages simultanés et le témoin de A31 restent à préciser. |
| ETAG | 3,1 | 4,0 | **4,2** | +0,2 | 244 → 267 | 226 → 241 | 220 → 220 | 94 | 88,6 % | 220 | L’ouverture accessible est située sur la carte. Le lecteur sait quand le modèle reprend une traversée déjà vérifiée. | Le premier repérage et certains raccords entre surfaces restent incomplets. |
| KLOT | 3,7 | 4,1 | **4,3** | +0,2 | 85 → 100 | 89 → 100 | 94 → 94 | 6 | 98,0 % | 94 | La place libérée est reliée à la pièce qui en a besoin. La forme et la position distinguent les teintes proches. | Les six animations de sortie gardent leur texte hérité. |
| SP80 | 3,5 | 4,1 | **4,2** | +0,1 | 53 → 110 | 84 → 110 | 91 → 91 | 19 | 94,2 % | 91 | La sélection, la position intermédiaire et la déviation au lancement ont des rôles distincts. | Certaines superpositions de barres de A35 à A53 empêchent encore le suivi individuel. |
| **Lot 1** | **2,85** | **3,47** | **4,01** | **+0,54** | 914 → 3 277 | 1 709 → 3 529 | 1 316 → 2 489 | **2 366** | **79,7 %** | **2 150** | 5 356 admissions supplémentaires | 232 candidats examinés et écartés, 2 134 autres champs sans remplaçant retenu. |

## Comment les notes ont été établies

Le [barème commun](../../sic-choice-rationale-109/explainability-rubric.md) attribue un cinquième de la note à chaque axe. Les quatre premiers sont une appréciation éditoriale sur des passages relus, avec 102 ancrages de commande et le reset rattaché à A130. Il n’y a pas eu de panel indépendant de lecteurs. Chaque appréciation est provisoire. Un texte hérité conservé n’apporte aucun point aux nouvelles formulations.

Le dernier axe vérifie les trois textes composés, les faits source et le lien vers les preuves antérieures aux moments décisifs. Le script reprend la sélection de C2, y compris les observations défavorables. Il vérifie d’abord le résultat antérieur, puis remplace seulement les canaux nouvellement admis et recalcule ce même axe. La population reste de 1 305 moments, dont 1 225 complets contre 1 133. Un candidat composé peut demeurer orange. Le pourcentage de blanc n’entre pas dans la note.

| Jeu | Clarté | Fidélité | Enchaînement | Preuves | Couverture décisive /5 | Moments | Actions relues |
|---|---:|---:|---:|---:|---:|---:|---|
| DC22 | 4,0 | 4,0 | 4,0 | 4,0 | 3,9 | 102/131 | A42, A349, A515, A518, A550, A570 |
| REGN | 3,5 | 3,5 | 3,0 | 3,5 | 1,9 | 14/37 | A1, A2, A11, A19, A91, A92, A93 |
| SS03 | 4,0 | 4,0 | 3,5 | 4,0 | 4,2 | 65/77 | A48, A49, A64, A71, A483 |
| SS04 | 4,0 | 4,0 | 4,0 | 4,0 | 4,2 | 63/75 | A95, A129, A130 + reset, A131, A132, A239, A319, A364 |
| G50T | 3,5 | 4,0 | 3,5 | 4,0 | 5,0 | 140/140 | A6, A29, A37, A45, A143, A147, A154 |
| ISOS | 4,0 | 4,0 | 3,0 | 4,0 | 5,0 | 29/29 | A6, A12, A28, A33 |
| FUIT | 4,0 | 3,5 | 3,5 | 4,0 | 4,6 | 51/55 | A1, A2, A14, A28, A159 |
| KEYD | 4,0 | 4,0 | 3,5 | 4,0 | 5,0 | 86/86 | A20, A43, A99, A144 |
| GIGO | 4,0 | 3,5 | 3,0 | 4,0 | 5,0 | 48/48 | A4, A27, A28, A69 |
| EVAS | 4,0 | 4,0 | 2,5 | 4,0 | 5,0 | 52/52 | A17, A48, A70, A85 |
| SB26 | 4,0 | 4,0 | 4,0 | 4,0 | 5,0 | 49/49 | A44, A58, A74, A123 |
| TU93 | 4,0 | 4,0 | 3,5 | 4,0 | 5,0 | 61/61 | A175, A190, A191, A196, A197 |
| FITE | 4,0 | 4,0 | 3,5 | 4,0 | 5,0 | 56/56 | A7, A34, A43, A61 |
| SWCH | 4,0 | 4,0 | 3,0 | 3,5 | 5,0 | 61/61 | A1, A28, A165, A198 |
| GORI | 4,0 | 4,0 | 3,5 | 4,0 | 5,0 | 27/27 | A1, A2, A30, A32 |
| CD82 | 4,0 | 4,0 | 4,0 | 4,0 | 5,0 | 58/58 | A1, A16, A95, A110 |
| THER | 4,0 | 4,0 | 3,0 | 4,0 | 5,0 | 26/26 | A1, A4, A10, A22 |
| HOLE | 4,0 | 4,0 | 4,0 | 4,0 | 5,0 | 64/64 | A4, A5, A31, A51 |
| ETAG | 4,0 | 4,0 | 4,0 | 4,0 | 5,0 | 91/91 | A8, A9, A14, A196, A197 |
| KLOT | 4,5 | 4,0 | 4,0 | 4,0 | 5,0 | 41/41 | A8, A9, A51, A55, A68 |
| SP80 | 4,0 | 4,0 | 4,0 | 4,0 | 5,0 | 41/41 | A5, A35, A68, A69, A74 |

DC22 passe de 0,8 à 3,9 sur le cinquième axe. Les comparaisons du panneau et les appuis expliquent désormais la plupart des décisions qui manquaient. Pour REGN, les comparaisons entre commandes progressent mais 23 des 37 moments décisifs restent incomplets. La difficulté dominante est de maintenir l’identité d’une forme entre deux images.

Les 2 366 champs orange se répartissent en 610 Why, 358 Check et 1 398 Observed. Les cas où toute la préparation est lisible mais où l’effet reste à interpréter sont particulièrement fréquents sur EVAS, GIGO et ISOS. La prochaine passe devrait commencer par REGN, puis les résultats simultanés et masqués.
