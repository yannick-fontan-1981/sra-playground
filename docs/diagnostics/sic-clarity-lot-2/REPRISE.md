# SIC — lot 2 : reprise vérifiable

Branche `codex/sic-clarity-lot-2` · base PR #318 `966661d1a2537918c5bb9be20f980efafdabd2ef` · parent publié `f6bc4eccaa781d4b71637197d700b81f3f3aeef7`. [Historique](HISTORIQUE.md) · [Index des 22 dossiers](review-index.json).

## Sources relues avant la série 12

Les 22 jeux ont un reçu depuis L1 et une revue sur source identifiée : 143 niveaux, 3 888 actions, 11 664 champs. Ce sont des parcours distincts, sans campagne globale. Le registre commun reste inchangé. Les 139 Why manquants sur F pour R11L, UPST et CATR sont produits ; leur présence ne vaut pas validation éditoriale.

- [SK48 a7382ae9](sk48-review-a738.md), run 48487009279 : 8 niveaux, 348 actions, 3,0/5. Avis favorables Why/Check/Observed : 55/303/1. À A255, l’hérité attribuait à une pièce le mouvement du support ; le composé a738 parlait déjà d’une correspondance temporairement perdue ; A261 montre que la pointe se retire seule. A262 doit relier l’observation à la nouvelle limite.
- [SNAR 613e24d6](snar-review-613e24d6.md), run 48497681757 : 6 niveaux, 163 actions, 3,7/5, 156/162/0. À A8 et A10, le dernier retour immobile ne date pas le déplacement. À A123 le passage occupé n’est pas la case du détour.
- [RE86 3c2eb27f](re86-delta-d693e563-3c2eb27f.md), run 48493618837 : 8 niveaux, 561 actions, 4,1/5, 511/561/0. Erratum d’annotation : à A5/31/78/139, Space est la dernière commande non mesurée, pas un sélecteur déjà établi. Ni changement de verdict ni nouveau rejeu pour cet erratum. À A155, « prepares the placement » ne donne pas encore le rapprochement de 27 à 24.

## Série 12 — correctifs soumis au contrôle natif

- [SK48](sk48-corrections-a738.md) : différencier l’effet réellement mesuré, le prochain contact, l’ordre des guides et la limite découverte quand la pointe rentre seule. Vérifier A12→13, A43, A124, A255 et A261→262.
- [SNAR](snar-motion-evidence-fix.md) : garder la date du déplacement malgré les retours immobiles. A123 distingue le passage écarté (ligne 7, colonne 14) du détour (ligne 8, colonne 13). Vérifier aussi A8/A10/A12/A16 et A149/A158–159. À A140, le Check du dernier pas vise le passage actuel, pas des cases suivantes inexistantes. A105 reste en réserve : aucune ancienne cible d’attente retenue.
- [RE86](re86-progress-and-exclusion-correction.md) : citer le filtre qui a réellement écarté la commande opposée à A33 et quantifier le rapprochement à A155, sans prêter au plan une règle gloutonne. Les détours de forme tels qu’A411 restent à qualifier.

## Prochaine action exacte

Sur le SHA du dernier changement de [replay-request.json](replay-request.json), relever le run de la série 12 **SK48 → SNAR → RE86**. Vérifier le typage, les tests puis les 22 préfixes F et 1 072 actions en partant de L1. Vérifier le SHA-256 du ZIP ; comparer ses review-rows et journaux aux trois sources ci-dessus. Aucun résultat de la série 12 n’est encore crédité. Les notes et avis précédents restent attachés à leurs reçus. 
