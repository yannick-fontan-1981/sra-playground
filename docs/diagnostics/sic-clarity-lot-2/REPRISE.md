# SIC — lot 2 : reprise vérifiable

Branche `codex/sic-clarity-lot-2` · base PR #318 `966661d1a2537918c5bb9be20f980efafdabd2ef` · source de la série 12 `65c45cd3bc8b6a6478d74b39f79c4425c78a0988`. [Historique](HISTORIQUE.md) · [Index des 22 dossiers](review-index.json).

## Sources relues avant la série 12

Les 22 jeux ont un reçu depuis L1 et une revue sur source identifiée : 143 niveaux, 3 888 actions, 11 664 champs. Ce sont des parcours distincts, sans campagne globale. Le registre commun reste inchangé. Les 139 Why manquants sur F pour R11L, UPST et CATR sont produits ; leur présence ne vaut pas validation éditoriale.

- [SK48 a7382ae9](sk48-review-a738.md), run 48487009279 : 8 niveaux, 348 actions, 3,0/5. Avis favorables Why/Check/Observed : 55/303/1. À A255, l’hérité attribuait à une pièce le mouvement du support ; le composé a738 parlait déjà d’une correspondance temporairement perdue ; A261 montre que la pointe se retire seule. A262 doit relier l’observation à la nouvelle limite.
- [SNAR 613e24d6](snar-review-613e24d6.md), run 48497681757 : 6 niveaux, 163 actions, 3,7/5, 156/162/0. À A8 et A10, le dernier retour immobile ne date pas le déplacement. À A123 le passage occupé n’est pas la case du détour.
- [RE86 3c2eb27f](re86-delta-d693e563-3c2eb27f.md), run 48493618837 : 8 niveaux, 561 actions, 4,1/5, 511/561/0. Erratum d’annotation : à A5/31/78/139, Space est la dernière commande non mesurée, pas un sélecteur déjà établi. Ni changement de verdict ni nouveau rejeu pour cet erratum. À A155, « prepares the placement » ne donne pas encore le rapprochement de 27 à 24.

## Série 12 — correctifs soumis au contrôle natif

- [SK48](sk48-corrections-a738.md) : différencier l’effet réellement mesuré, le prochain contact, l’ordre des guides et la limite découverte quand la pointe rentre seule. Vérifier A12→13, A43, A124, A255 et A261→262.
- [SNAR](snar-motion-evidence-fix.md) : garder la date du déplacement malgré les retours immobiles. A123 distingue le passage écarté (ligne 7, colonne 14) du détour (ligne 8, colonne 13). Vérifier aussi A8/A10/A12/A16 et A149/A158–159. À A140, le Check du dernier pas vise le passage actuel, pas des cases suivantes inexistantes. A105 reste en réserve : aucune ancienne cible d’attente retenue.
- [RE86](re86-progress-and-exclusion-correction.md) : citer le filtre qui a réellement écarté la commande opposée à A33 et dire que la distance diminue à A155 (27→24 calculé dans le dossier), sans prêter au plan une règle gloutonne. Les détours de forme tels qu’A411 restent à qualifier.

## Série 12 — résultat vérifié

[Run 48503388745](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48503388745), job 149003055093, [rapport](series12-65c45cd3-report.json), ZIP 16381079353, empreinte vérifiée `sha256:7747445886a365b42ceee4d80f22dde23ed165dadfd387706745c446afee9371`. Typage et **292 tests réussis**. SK48 8/348, SNAR 6/163 et RE86 8/561 : 22 niveaux, 1 072 actions, tous les préfixes et traces F identiques, aucune raison absente ni preuve future, étrangère ou introuvable. A33 de RE86 cite désormais la cible occupée de Left au pixel (37, 28). Le delta RE86 porte sur 42 Why, 3 ajouts de faits, aucune modification des autres textes ou des plateaux. Les notes précédentes restent attachées à leurs sources.

## Série 13 — préserver le détail utile dans Why

Parent `51dd4453a617359fafe53a20e13a4261f1583838`. La comparaison des 42 Why de RE86 sur 65c45cd3 montre 3 exclusions motivées, 34 rapprochements et 5 arrivées. À A155, « prepares » devient « Down reduces the distance… » ; faits [33,21]→[33,24] pour [15,30], écart 27→24. Mais seul Check conserve que les autres pièces restent fixes. Les 39 Why de déplacement restent donc en réserve sur cette source. A33, A79 et A82 citent maintenant le point effectivement écarté et son occupation. La présence mécanique est de 72/72 ; aucune nouvelle note à cette étape.

Le correctif propre enregistre pour chaque autre pièce ses positions avant et projetée sur ce geste. La phrase « The other pieces can stay in place. » requiert au moins une paire et l’égalité sur les deux axes pour toutes. Le test négatif déplace une seule des deux autres pièces et vérifie aussi l’absence de données. Le plan, Check et Observed ne changent pas.

## SNAR — revue finale 65c45cd3

[Revue](snar-review-65c45cd3.md) : 3,9/5, 162 Why et 163 Check proposés, aucun Observed. À A158 la case est occupée ; à A159 elle ne l’est plus et la phrase conserve l’évitement au passé. À A105 on ne peut pas attribuer la révision à un refus : l’ancienne cible n’est pas retenue. La preuve de mouvement A6 doit rester accessible à A8 malgré A7 immobile. Voir aussi les 17 cas communs et les 14 sous-cas SS07. [Delta intermédiaire RE86](re86-delta-65c45cd3.json) : 42 comparaisons et 16 paires inspectées.

## RE86 — revue finale 6e0047b4

[Rejeu 48505029560](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48505029560), job 149008637353, source `6e0047b498234cd48652034bb1122c15336d7121`. 292 tests, 8 niveaux et 561 actions vérifiés ; 62 projections contrôlées. [Revue](re86-review-6e0047b4.md) : 4,3/5 ; 551 Why, 561 Check et zéro Observed proposés. A155 rétablit que les autres pièces peuvent rester en place ; A163 dit qu’on atteint la pose. A411 et neuf autres détours restent orange.

## Série 14 — SK48, sens du prochain contact

Parent `fdf8d3205f1dfcc3412ff00752fcb1249abc2271`. A172 et A343 : la destination est la même que la pointe actuelle, mais le futur geste est un retrait. Le producteur garde la pose immédiatement avant le contact prévu et la commande du chemin choisi. Les 13 Check de stabilité visés requièrent l’égalité de toutes les boîtes avant/après. Les positions de 14 témoins mobiles servent de contrôles négatifs.

## Prochaine action exacte

[SK48 65c45cd3](sk48-review-65c45cd3.md) : 3,8/5, 195 Why / 325 Check / 1 Observed proposés. Les guides rouge–orange et bleu–vert de A124 remplacent le faux 0/4 ; à A262 la pointe, pas les cubes, s’est retirée à A261. 137 Why et 13 Check restent en réserve avant correction du verbe et de l’immobilité.

[Run 48506315389](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48506315389), job 149012998133 sur `24cb204382dd0c488c9b8b882632b2e168dcea8f` : typage et tests réussis. Vérifier **SK48 seul depuis L1, huit préfixes et 348 actions F**. Relire le delta contre 65c45cd3 : 137 Why et 13 Check attendus, confirmer les nombres réels. Vérifier d’abord A172, A213, A249, A261, A290, A327, A343 puis les autres gestes de même famille. Mettre à jour la note de SK48, les comptes par champ, le guide et le bilan. Aucun autre rejeu prévu.
