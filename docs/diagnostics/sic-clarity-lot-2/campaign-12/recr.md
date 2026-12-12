# RECR · Essayer un autre carré

Les douze essais de L2 A10–15 et L3 A44–49 succèdent à un clic sur une grande forme noire (A9 et A43). Les grilles avant et après ce clic sont identiques. Les deux commandes comparées n’ont encore aucun essai dans cette configuration. Le moteur les départage par leur ordre d’examen. La taille, la couleur et la proximité ne dictent pas ce choix.

| Geste L2 / L3 | Coin visé, colonne puis ligne | Autre clic envisagé |
|---|---|---|
| 10 / 44 | bleu (57, 51) | orange (60, 51) |
| 11 / 45 | orange (60, 51) | violet (57, 46) |
| 12 / 46 | violet (57, 46) | cyan (57, 56) |
| 13 / 47 | cyan (57, 56) | noir (14, 46) |
| 14 / 48 | noir (14, 46) | rouge (60, 46) |
| 15 | rouge (60, 46) | région grise (32, 25) |
| 49 | rouge (60, 46) | région noire (53, 52) |

**Why** explique ce que l’essai pourrait révéler après un retour sans changement, et pourquoi ce clic précède l’autre. A10 vise le coin supérieur gauche (57, 51). Le texte antérieur donnait le coin opposé (58, 52).

**Check** délimite les quatre pixels. Pour A10, ce sont les colonnes 57 et 58 aux lignes 51 et 52. Il faut aussi regarder ailleurs et comparer les commandes accessibles.

**Observed** exige l’intégralité de la grille, l’unique image du retour et les commandes inchangées. L’autre endroit reste à essayer séparément. A16 et A50 confirment ensuite le changement de cible. Cet enchaînement est vérifié après coup et ne sert pas à rédiger Why. Un changement distant, même temporaire, suspend la conclusion.

[Tests sur des grilles déplacées et recolorées](square.test.mjs) · [Candidats C11 des 28 gestes avant modification](checks/initial.json)
