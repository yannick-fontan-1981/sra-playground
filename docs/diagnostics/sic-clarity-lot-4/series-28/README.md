# FOGW, HPDL et ZIPP · constater l’effet au bon moment

Les [repères Playground](../playground-pass-2.md) associent chaque geste à son numéro dans le niveau. Les matrices opposent les deux textes sur chaque commande et identifient séparément la projection du registre publié. Les axes sont la clarté, la fidélité, l’enchaînement, la preuve et la couverture mécanique. Les notes décrivent les candidats relus dans le contexte du rejeu. Aucune admission de production.

| Jeu et rejeu depuis L1 | Gestes | Why | Check | Observed | Orange | Note et axes |
|---|---:|---:|---:|---:|---:|---|
| [FOGW](FOGW-review.json.gz) · [a4fe005c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615648677) | 173 | 167 | 167 | 99 | 86 | 4,5 · 4 / 4,5 / 4,5 / 4,5 / 5 |
| [HPDL](HPDL-review.json.gz) · [f494cb81](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48617003732) | 54 | 45 | 54 | 48 | 15 | 4,3 · 3,5 / 4,5 / 4 / 4,5 / 5 |
| [ZIPP](ZIPP-review.json.gz) · [a4fe005c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615648677) | 101 | 100 | 100 | 100 | 3 | 4,5 · 4 / 4,5 / 4,5 / 4,5 / 5 |

## FOGW · quelle demande reste satisfaite

Les 173 commandes ont été comparées dans le même ordre. Les pixels du lecteur partent de 1, comme les commandes. La première version des retours de L6 donnait des bilans de 55, 52, 130 et 58 pixels. L’hérité indiquait où se trouvait le personnage et qu’un badge avait changé, sans localiser le badge qui disparaît.

| Global/local L6 | Lecture du retour |
|---|---|
| A135/25 | La pièce reste sur le support en (51, 11). Le badge en (25, 58) change. La persistance est en attente. |
| A136/26 | La pièce quitte le support et atteint (51, 15). Le changement du même badge reste visible. |
| A137/27 | Le plateau initial revient. Le relevé des régions remises à zéro identifie le badge. L’exclusion porte sur une case à un instant précis. |
| A138/28 | La pièce avance de (35, 43) à (39, 43), vers la marque entourée en (43, 43). Il faut encore tester le contact. |

> The board returned to the initial arrangement. The change of the badge at pixel (25, 58) disappeared. The search excludes the projected landing at pixel (51, 19) on turn 17.

Le tour 17 appartient à la tentative de traversée. Il se distingue du rang 27 dans le niveau. L’exclusion figure déjà dans le retour de A137. La décision suivante peut s’en servir sans attribuer la cause de la remise à zéro au seul trajet. Le test rejette une autre case et une confirmation positive incompatible avec la remise à zéro.

Parmi les 114 retours remaniés, quatorze répétitions de l’attente seule apportent peu. A3 suppose un départ encore difficile à identifier après A1–2. Ces quinze retours restent en retrait avec les 59 autres repliés. Les positions reprises dans Why et Check suivent la même convention que le retour. [Décisions](FOGW-decisions.json).

## HPDL · un réglage intermédiaire

L5 A26/3 fait passer la capacité de 1 à 2 places. Le modèle en vise 3, d’où le changement supplémentaire. L5 A32–33/9–10 règle la couleur produite. Une pression modifie le paramètre avant le lancement.

L6 A44–45/10–11 concerne le filtre du récepteur 4 en (10, 30). “Receiver 4 changed its color filter to cyan” apparaissait deux fois. Le premier rejeu associait encore les deux couleurs au même nom. La palette distingue le bleu `#68ACEB` du cyan `#76DBD8`. La relation entre les canaux de couleur départage les échantillons de la commande avant d’écrire le texte. Le choix conserve séparément la valeur immédiate et la valeur cible.

- A44 · “The filter of receiver 4 at pixel (10, 30) changed from purple to blue. The sequence and the other settings stayed unchanged.”
- A45 · “The filter of receiver 4 at pixel (10, 30) changed from blue to cyan. The sequence and the other settings stayed unchanged.”

Le contrôle exige le réglage précédent, le nouveau réglage et la stabilité de la séquence et de tous les autres réglages. Un but atteint par anticipation ou un reçu ultérieur invalide le texte. Les neuf Why sur la couleur de sortie restent longs et remplacent le rang du récepteur par sa seule position. Les six retours de lancement se limitent au niveau terminé. A54/20 perd les dix-huit unités et la bande remplie. Ils restent orange. [Décisions](HPDL-decisions.json).

## ZIPP · conserver les liens précédents

Le premier clic du niveau 1 relie deux cases sur neuf. En L5 A69/16, quinze liens restent visibles et la trace passe à dix-sept cases sur vingt-cinq. En L6 A83/6, le tracé rejoint la ligne 3, colonne 5 depuis la ligne 4. Le contrôle de prolongement compare le préfixe entier avant et après ce geste. La conservation du préfixe reste vérifiée à l’intérieur de la série.

Le retour historique de L6 A101/24 nommait le dernier lien sans situer les deux cases. La mesure finale vient d’une image de l’ancien plateau où seule la dernière connexion complète la trace.

> The trace extended from row 5, column 4 to the marked endpoint at row 5, column 5. 23 earlier connections stayed visible. The trace connects all 25 cells in frame 1. SIC completed level 6.

La fin officielle seule ne crée aucune connexion. Le test vérifie l’absence de la trame et un préfixe non conservé. A24 dépend d’une autre famille et ses trois champs restent hors proposition. [Décisions](ZIPP-decisions.json).
