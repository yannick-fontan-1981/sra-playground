# GRIL L6, A40 à A43 — suivre le contour blanc

Démarrer SIC en L1. Ouvrir **L5 A29, A32, A35** (rangs 3, 6, 9), puis **L6 A40, A41, A42, A43** (rangs 1 à 4). À chaque image, lire de gauche à droite le plateau avant le clic, le premier retour puis l’état final. Regarder la bordure blanche dans le bandeau du haut puis les six cartes du bas. Les formes au centre restent à la même place.

## Pourquoi le clic change de place

Les trois premiers clics de L6 testent à nouveau une relation déjà observée. Le bandeau de L5 avait quatre boutons. Celui de L6 en a cinq. Les couleurs connues ont changé de position. La preuve récupérée pour le bouton bleu renvoie à A29, où le clic était en **(27, 5)**. Le nouveau bouton bleu est en **(22, 5)**. Le fait réutilisé est l’arrivée du contour sur le bouton ciblé. Les coordonnées affichées commencent à 1.

| Action | Témoin retrouvé par le retour exact | Clic du témoin | Clic actuel | Effet visible |
|---|---|---|---|---|
| A40 | L5 A29 | (27, 5) | (22, 5) | Le cadre quitte le rouge pour le bleu. Les six cartes deviennent bleues. |
| A41 | L5 A32 | (37, 5) | (32, 5) | Le cadre et les cartes passent au jaune. |
| A42 | L5 A35 | (47, 5) | (42, 5) | Le violet est sélectionné. Les cartes violettes sont visibles. |
| A43 | Choix de comparaison courant | — | (12, 5) | SIC rouvre les cartes rouges dont la comparaison manque encore. |

![GRIL L6 A40, rouge puis bleu](GRIL-L6-A40.png)

![GRIL L6 A41, bleu puis jaune](GRIL-L6-A41.png)

![GRIL L6 A42, jaune puis violet](GRIL-L6-A42.png)

![GRIL L6 A43, violet puis rouge](GRIL-L6-A43.png)

À A43 le sujet retenu par la comparaison porte l’indice 15, violet. L’indice 8, rouge, est absent des sujets déjà étudiés. L’affichage initial de cartes rouges ne prouve donc pas que la comparaison a eu lieu. Cette distinction explique le retour au premier bouton. Le but de comparer ces cartes est établi à A43. La règle préparée qui choisit A40 ne le donne pas encore.

## Décision séparée et test proposé au producteur commun

Les trois champs de A40–42 restent orange. Pour A43, Why et Check sont proposés en blanc, Observed reste orange. Les formulations de la dernière colonne sont **des cibles de test**. Elles ne sont ni des phrases installées ni de nouvelles admissions.

| A40 | Hérité, extrait | Composé au reçu, extrait | Cible pour l’intégration |
|---|---|---|---|
| Why | “Click at row 5, column 22 produced the earlier arrival” | “The matching indicator predicted an arrival in an earlier level.” | “In action 29, clicking the second button moved the white outline onto it. The blue button is now at (22, 5). Click it to test whether the outline follows again.” |
| Check | “while the matching pieces stay in place” | “Check whether the piece at pixel (12, 5) covers pixel (22, 5).” | “Check whether the white outline moves from the red button to the blue button in the top row.” |
| Observed | “The matching pieces kept their positions.” | “The tracked piece at pixel (12, 5) moved to pixel (22, 5).” | “The white outline moved to the blue button. The six cards along the bottom turned blue.” |

Pour passer le test, retrouver le témoin par ses références avant et après, distinguer le centre du bouton de la bordure et vérifier le rôle visuel sur la trame. Si le rôle est inconnu, garder le repli. Inverser les positions des boutons, retirer la preuve historique ou conserver le bas inchangé doivent empêcher de réutiliser aveuglément la même phrase. Les trois listes `preview.peers` sont vides. Elles ne justifient aucune mesure de pairs fixes. Le contrôle séparé de la zone centrale est une vérification éditoriale. La constatation relative aux six cartes doit venir du retour public.

## Vérification reproductible

[Reçu natif et images](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48470656875/artifacts/16365247698) de `2c1678a3163b142d6ca0745f90e015c555adef61` · [Quatre comparaisons et empreintes](selector-evidence.json) · [Programme de contrôle](check-selector.py) · [Revue du jeu](review-2c1678a3.md).

Depuis ce dossier, exécuter `python3 check-selector.py chemin/vers/archive.zip`. La sortie doit être identique à `selector-evidence.json`. Les quatre lignes et leurs huit états sont contrôlés par empreinte. Les trois témoins ont été résolus par référence exacte. Les images sont les PNG du reçu d’origine. Ce contrôle n’a nécessité aucun nouveau rejeu.
