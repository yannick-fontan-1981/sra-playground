# PIPE, série 20 — retrouver le sens du clic et lire les ouvertures

Gel `a6c98319b45392a6d1a211f9e7feab9b589e70af`, [rejeu depuis L1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48609286466/artifacts/16435871720). Les 84 actions ont été relues dans l'ordre, de A1 à A84. La PR #319 avait déjà comblé le Why absent en A13. Ce qui change ici est la preuve liée aux rotations et le texte candidat de 83 Observed. Le registre de production reste inchangé.

## Ce que le lecteur peut vérifier

Dans **Resolution Summary**, choisir **Full timeline** puis saisir le numéro global. Les numéros locaux recommencent à chaque niveau. Les coordonnées de grille commencent à 1. Le point de clic en pixels est distinct de la case.

| Niveau | Actions globales | Locales | Pourquoi les lire ensemble |
|---|---|---|---|
| L1 | A1–4 | 1–4 | Mesurer la rotation sur un coude, la réutiliser puis vérifier la première connexion. |
| L2 | A9 | 5 | Une tuile droite passe de deux ouvertures horizontales à deux ouvertures verticales. Les deux sens produiraient le même résultat. |
| L3 | A13–15 puis A27 | 1–3 puis 15 | L'essai de mouvement est distinct de la première mesure de rotation. La tuile finale est symétrique. |
| L4 | A40–41 | 13–14 | La dernière tuile ne rejoint le plan qu'au second clic. Retrouver la première image d'animation. |
| L5 | A42, A48–52 | 1, 7–11 | Identifier le témoin de sens et suivre deux quarts de tour sur la case de la ligne 2, colonne 5. Distinguer ensuite le premier tour et l'orientation cible en ligne 3, colonne 5. |
| L6 | A61–62, A83–84 | 1–2, 23–24 | La première mesure laisse encore une rotation à faire. Le dernier tour ouvre la droite et relie les 25 tuiles. |

### Pourquoi une tuile tourne encore

En **L5 A42**, la tuile de la première ligne, deuxième colonne, est ouverte en haut, à droite et en bas. Le clic ferme le haut et ouvre la gauche. Le retour départage les deux sens, puisque la rotation inverse garderait le haut et fermerait le bas. A49, A50 et A51 réutilisent cette mesure. En A50, le résultat de A49 justifie la poursuite des commandes déjà préparées. La référence du sens reste A42.

En **A48** la tuile de la ligne 2, colonne 5, passe de droite et bas à bas et gauche. La gauche convient déjà. L'ouverture du haut manque. En **A49** le deuxième tour la fournit. Le retour hérité disait « The selected tile turned clockwise by a quarter-turn. The other tiles kept their openings. » Le candidat de la PR #319 était encore « 16 pixels changed. The return supported the prediction after Click. » Le nouveau candidat donne le repère puis le résultat.

> The tile at row 2, column 5 rotated 1 quarter turn in the clockwise direction. It has an upward opening and a leftward opening. Its openings match the plan. The other tiles kept their openings.

En **A51** l'ouverture de droite doit encore céder la place à celle de gauche. Le lecteur peut vérifier pourquoi A52 porte sur la même tuile. Le témoin de sens et la suite de la comparaison remplissent deux fonctions différentes.

> The tile at row 3, column 5 rotated 1 quarter turn in the clockwise direction. It has a rightward opening and a downward opening. The planned layout needs a downward opening and a leftward opening on this tile. The other tiles kept their openings.

En **L6 A61**, la tuile est de nouveau à la première ligne, deuxième colonne, mais la forme initiale comporte les ouvertures du haut, de la droite et de la gauche. Cette fois, la première rotation laisse le haut ouvert. A62 atteint l'orientation prévue. A83 puis A84 utilisent toujours la preuve de A61. Le résultat de A84 doit établir le raccord sur une image du retour. La progression officielle seule ne permettrait pas de le décrire.

> The tile at row 5, column 4 rotated 1 quarter turn in the clockwise direction. It has a rightward opening. The other tiles kept their openings. Frame 1 showed all 25 connected tiles. Each tile matched its planned orientation. Each opening matched a neighboring opening. SIC completed level 6.

### Ce que l'image ne permet pas de conclure

En **L2 A9**, l'héritage présente comme mesuré le sens horaire. Pour un segment droit, les deux quarts de tour aboutissent à la même image. Le nouveau candidat rattache le sens à la prédiction, sans en faire une mesure indépendante. Retirer le témoin interdit de le citer.

> The tile at row 2, column 3 has an upward opening and a downward opening. SIC predicted a clockwise rotation, but both directions would produce these openings. Its openings match the plan. The other tiles kept their openings.

En **L3 A13**, la PR #319 fournit déjà une décision d'essai de mouvement avec le point visible en (21, 17), au-dessus de deux formes comparables. Aucun mouvement suivi n'est acquis. « The unique pair of 2 similar pieces » est redondant, les deux pièces restent difficiles à reconnaître et le Check répète le suivi du même objet. « 152 pixels changed. » perd la région que situe l'héritage. Conserver **Prewritten explanation** pour les trois champs. Demander au producteur commun de situer les deux formes au moment du choix et de préserver la région modifiée au retour. A14 est le premier clic qui départage les deux sens en L3.

## État des preuves

La [campagne de la PR #319](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16420245596) est sur `fb3ba5155ed0f95a2fd41c57be6899fd77dc68c5`. L'archive 15 a l'empreinte SHA-256 `83343c023f869920ba235e32520b5a465c971e79e489f43b8ae35d17f92c0f13`. Celle du journal d'audit décompressé est `b046c7432857fd8bacd78da7472ca1dbe67c274ed86241226d825673ab528db0`. Les 84 actions de PIPE ont aussi été contrôlées lors de [l'extraction commune](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607263988).

Le producteur enregistrait ses mesures à la fermeture de la série. Sur 83 rotations, 48 reçus immédiats restaient donc sans mesure à l'affichage. A2 constitue le contrôle utile. Bien que le garde local autorise une suite, la série était déjà close et le retour figurait dans le reçu. Le nouveau chemin publie une mesure du pas en cours depuis `after`, sans mise à jour de l'apprentissage. `record` conserve son rôle au scellement. L'identité de la famille, l'index, les deux observations, la tuile choisie et les ouvertures de toutes les autres cases sont contrôlés séparément. La fin de niveau utilise uniquement l'image d'animation désignée par la mesure.

Depuis la racine du gel, exécuter `node docs/diagnostics/sic-clarity-lot-4/series-20/recheck-radial.mjs /chemin/candidate.jsonl.audit.jsonl` sur les deux journaux. Sur l'ancien, le programme recalcule les 48 mesures depuis les propositions antérieures et leurs seuls retours publics. Sur le nouveau, il vérifie chaque mesure déjà présente. Les 77 choix avec rotation connue identifient le retour discriminant par référence exacte dans les observations accessibles avant chaque commande. Le numéro de révision ne sert jamais à déduire le numéro d'action.

Le nouveau rejeu avec un seul travailleur remporte les six niveaux en 4, 8, 15, 14, 19 et 24 actions, sans récupération. Par rapport à la PR #319, les 84 commandes, les effets, les plateaux publics avant et après chaque geste, les choix bruts, les six préfixes et les budgets de 80 actions et 90 s par niveau sont identiques. L'empreinte de trace est `daf90fdb077f94f49d6845e5789191a2d28fb188c1e829d8aeb99cb69ab4c6d9`. L'audit n'indique aucune preuve future, étrangère ou introuvable. La qualification de la décision entière reste ouverte pour les 84 actions.

| Contrôle | SHA-256 |
|---|---|
| Archive des trois jeux | `50bfa3fb26c2ad2efd6bd24737281df3010c7c596db52b1603f3e92498f81356` |
| Journal d'audit décompressé | `076c03fb5208c4d51cb88b350bb1eb9a78b02d6d03b3f0b28bbd2fafa8136d1d` |
| Sortie de recheck-radial sur la PR #319 | `cfacb4fa22baf8c5182d92df6cc8e3595f0ea28eba4d7acaac48806bcb5fff4e` |
| Sortie de recheck-radial sur ce gel | `3bb415b71408886ca74a77a81b842746a7153fffe5a46dc51c13a9c9f73c1d26` |

Les 48 mesures rétablies concernent A3, A6–10, A15–16, A19, A21–23, A25–26, A30–34, A36–37, A39, A43–45, A47, A49–50, A52–53, A55–56, A58, A62–64, A66, A68–69, A71–73, A75–78, A80 et A82. Les 35 autres mesures étaient déjà présentes. Les 83 ensembles de faits et les 83 textes générés sur l'archive antérieure correspondent exactement aux données du nouveau rejeu. Les 77 liens primaires du résumé visent les 77 retours discriminants attendus, en comptant les réutilisations. Les six sources distinctes sont A1, A5, A14, A28, A42 et A61.

## Revue par champ et note

Comparaison de chaque candidat anglais avec son propre héritage. Les 84 Why et les 84 Check sont textuellement inchangés depuis la PR #319. Les trois champs de A13 restent orange. L'acquis commun pour A13 est compté une seule fois.

| Champ | Blanc proposé | Orange | Arbitrage |
|---|---:|---:|---|
| Why | 12 | 72 | A1–2, A5–6, A14–15, A28–29, A42–43 et A61–62 isolent la première mesure ou la reprennent immédiatement. Sur 71 réutilisations plus éloignées, « the earlier action » laisse encore au lecteur le soin de distinguer la mesure du retour précédent. |
| Check | 83 | 1 | Hors A13, le lecteur trouve la case, les ouvertures attendues et le contrôle de stabilité des autres tuiles. Les essais comparent les deux sens. |
| Observed | 83 | 1 | Hors A13, chaque retour situe la case et ses ouvertures. Il distingue les 25 tours intermédiaires, les 52 orientations atteintes hors fin de niveau et les six raccords terminaux. |
| Total | 178 | 74 | 252 champs relus. Les 83 nouveaux blancs proposés attendent l'admission commune. |

Sur les 14 tuiles symétriques de A9, A22, A26–27, A31–32, A34, A37, A53, A56, A63–64, A72 et A77, les ouvertures sont observées et le sens est prédit d'après la mesure antérieure. A27 cumule la symétrie et le raccord terminal. Dans l'interface en production, les 12 Why et 83 Check du registre intégré conservent leur statut. Les 84 Observed restent sous **Prewritten explanation**.

Selon le [barème commun](../../sic-choice-rationale-109/explainability-rubric.md), la note des candidats sur les six niveaux passe de **3,3 à 4,1/5**.

| Axe | Note | Motif |
|---|---:|---|
| Clarté | 3,5 | Les ouvertures permettent de reconnaître la tuile. Les Why et le Check de A13 restent longs et répétitifs. |
| Fidélité | 4,5 | A9 et A27 distinguent une direction prévue d'une direction mesurée. A13 perd la région modifiée. |
| Enchaînement | 3,8 | A51 explique le tour encore nécessaire en A52. Le passage de l'essai A13 à la rotation A14 reste abrupt. |
| Utilité des preuves | 3,7 | Les 77 témoins antérieurs sont retrouvables. Le texte du Why renvoie encore à une action indéfinie. |
| Couverture décisive | 5,0 | Les 48 moments repérés ont les trois candidats et leurs appuis. Ce nombre est indépendant des 48 mesures rétablies. |

**Prochaine action** — Ouvrir L3 A13, locale 1. Examiner avec le producteur commun la position des deux formes avant le clic et les limites de la région modifiée dans le retour. En L5 A50, locale 9, tester séparément la référence à A49 pour la poursuite et celle à A42 pour la mesure. N'inscrire le numéro dans le Why qu'à partir d'une association disponible avant le clic.

