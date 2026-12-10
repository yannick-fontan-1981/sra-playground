# SIC — lot 2 : reprise vérifiable

Branche `codex/sic-clarity-lot-2` · base PR #318 `966661d1a2537918c5bb9be20f980efafdabd2ef` · parent publié `72311b9a3067816e8def3394fb1112aed077ed97`. [Historique](HISTORIQUE.md) · [Index des 22 dossiers](review-index.json).

## Sources relues avant la série 12

Les 22 jeux ont un reçu depuis L1 et une revue sur source identifiée : 143 niveaux, 3 888 actions, 11 664 champs. Ce sont des parcours distincts, sans campagne globale. Le registre commun reste inchangé. Les 139 Why manquants sur F pour R11L, UPST et CATR sont produits ; leur présence ne vaut pas validation éditoriale.

- [SK48 a7382ae9](sk48-review-a738.md), run 48487009279 : 8 niveaux, 348 actions, 3,0/5. Avis favorables Why/Check/Observed : 55/303/1. A255 attribuait à une pièce le mouvement du support ; A261 montre que la pointe se retire seule. A262 doit relier l’observation à la nouvelle limite.
- [SNAR 613e24d6](snar-review-613e24d6.md), run 48497681757 : 6 niveaux, 163 actions, 3,7/5, 156/162/0. À A8 et A10, le dernier retour immobile ne date pas le déplacement. À A123 le passage occupé n’est pas la case du détour.
- [RE86 3c2eb27f](re86-delta-d693e563-3c2eb27f.md), run 48493618837 : 8 niveaux, 561 actions, 4,1/5, 511/561/0. Erratum d’annotation : à A5/31/78/139, Space est la dernière commande non mesurée, pas un sélecteur déjà établi. Ni changement de verdict ni nouveau rejeu pour cet erratum. À A155, « prepares the placement » ne donne pas encore le rapprochement de 27 à 24.

## Prochaine action exacte

Geler les trois correctifs propres, changer replay-request.json pour **SK48 → SNAR → RE86** en série depuis L1, puis vérifier le typage, les tests, les 22 préfixes et les 1 072 actions contre F. Relire chaque différence sur le même geste avant de réviser les trois notes. Ne pas modifier le registre commun, main ou le site.
