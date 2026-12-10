# VALV — correction des comparaisons de retour

Branche cible : `codex/sic-clarity-lot-5`. Base de travail : `b458cf9af5346b6952867536f338bfaabe653128`. Le SHA de la correction sera celui du commit atomique du coordinateur. Statut : source testée, remesure hors moteur des pixels publics conservés ; **rejeu natif corrigé encore à faire**. Aucun renderer commun, registre d’admission, main ou site modifié.

## Défaut causal de libération corrigé

La revue des57 actions a confirmé le même défaut aux actions **L3 A26, L5 A42 et L6 A57**. Avant le geste, le stockage a9 pixels vides. L’animation le remplit puis le vide vers les récepteurs. Le premier témoin où tous les récepteurs réagissent a de nouveau9 pixels vides. La comparaison avant-action/fin masquait donc la vidange ; le candidat substituait une baisse de la source à la question posée sur le stockage.

`observeSupplyRelease`, producteur commun inchangé, ne retient pas le début de cette comparaison. Le helper propre à VALV retrouve maintenant la dernière image du stockage plein avant le témoin sélectionné, exige un gain d’au moins un récepteur, et exclut les images après le premier changement de scène. Il conserve cette paire dans `completion.beforeAnimationFrame`/`animationFrame` et le producteur pose le même `beforeFrameIndex` dans la preuve visuelle. Le contrôle de libération et le parcours SIC restent ceux d’origine.

| Action | Ancienne comparaison insuffisante | Comparaison de la correction, sur les images publiques retenues |
|---|---|---|
| L3 A26 | Stockage9→9 vides, source8→0, récepteurs81→63 ; phrase source→récepteurs. | Frames6→7 : stockage0→9 vides, trois récepteurs81→63. La matière quitte le compartiment(13,34) et atteint les récepteurs(9,7),(33,7),(57,7). |
| L5 A42 | Stockage9→9 vides, source4→0, quatre récepteurs81→63. | Frames6→7 : stockage0→9 vides et quatre récepteurs81→63. |
| L6 A57 | Stockage9→9 vides, source4→0, trois récepteurs81→63. | Frames7→8 : stockage0→9 vides et trois récepteurs81→63. |

Les numéros de frames ci-dessus sont ceux présentés au lecteur, à partir de1. La phrase proposée commence par la paire comparée afin que «la source garde0 pixel» soit clairement limité à cette partie de l’animation. Si le témoin plein manque, ou si aucun récepteur ne gagne de matière, aucun transfert stockage→récepteurs n’est affirmé. Un résultat officiel ne remplace pas cette preuve.

## Liens de comparaison retrouvés

- **A2** : `fieldDirections` compare les mêmes profils initiaux/répétés que le moteur. Les champs(51,24) et(51,61) répètent la direction du premier changement. Un champ opaque ne reçoit pas cette assertion. Why retrouve le but du second essai : distinguer récurrence et dépendance à l’apparence courante.
- **A3** : les digests d’apparence complets sont comparés à `local.history[1]`, après le premier clic. Le retour dit maintenant que cette référence est retrouvée, ce qui autorise une nouvelle inversion vers l’état initial. Un simple span identique ne suffit pas.
- **A4** : comparaison à `local.history[0]`, puis conservation du contrôle aligné effectivement acquis par `isolatedGate` et du champ concerné. Le lecteur voit pourquoi ce contrôle devient le prochain test.
- **A10** : un témoin marqué `effectOnly` conserve la limite héritée : la condition gagnante exacte reste ouverte.
- Les quantités de matière/vides qui changent conservent désormais le rôle source, compartiment ou récepteur dans la phrase ; les coordonnées seules ne remplacent plus ce rôle.

`valv-return-fixes.json` contient les sept exemples avant/après complets, les faits mesurés et les références/offsets/SHA256 de leurs lignes au SHA b458. Les images publiques des trois libérations ont aussi été comparées à la première archive aaba : elles sont identiques. Cela vérifie la remesure sur des retours existants, pas un nouveau parcours exécuté.

## Validation et reprise

- 8/8 tests de famille passent, dont trois nouveaux tests pour la vidange intermédiaire et les preuves absentes/contraires, les références exactes malgré un span identique, et la limite `effectOnly`.
- Typecheck complet local : réussi sur le worktree b458 avec ces modifications.
- `git diff --check` : réussi.
- Aucun rejeu natif supplémentaire lancé par le sous-lot.

Prochain geste exact : committer/pousser ces fichiers sur la branche dédiée, noter le SHA, lancer VALV seul depuis L1 avec un worker et conserver les audits en artefacts. Vérifier6/6 niveaux,57 actions et `[10,8,8,3,13,15]`, puis comparer l’ordre complet des commandes à F. Relire Why A2 et les Observed proposés modifiés, surtout A2–A4/A10/A26/A42/A57. La note3.0 du renderer et la note hypothétique3.6 restent attachées aux textes b458 antérieurs à cette correction ; ne pas leur créditer les nouveaux textes avant revue. Observed reste orange dans l’intégration actuelle.
