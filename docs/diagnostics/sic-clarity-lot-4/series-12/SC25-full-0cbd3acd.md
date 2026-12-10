# SC25 • Retrouver les deux encoches et suivre le transfert

Source `0cbd3acde3adbd5c27c9aea7407f348d7f6c3b32`, [rejeu 48555376899](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48555376899/job/149183062863), artefact `16410667475`. SHA-256 du ZIP vérifié `15616ed76bc466c2f13c812c8627a6e37f1ab16758c0e0fa6d62252e10f7d36d`. La [matrice finale](SC25-full-0cbd3acd.json.gz) compare les textes hérités et composés à la même action et rappelle les jugements du [reçu antérieur](SC25-full-b525faab.md). Les trames analysées viennent des reçus. Les coordonnées de pixel ci-dessous sont affichées en colonne puis ligne à partir de 1.

## Vérification sur les 153 gestes

Le typage et les 26 tests ciblés de la série passent. Depuis L1, les six niveaux sont terminés en 153 gestes sans récupération, avec mêmes trace, effets, budgets et préfixes que F. Les commandes, critères, références de décision, états publics et textes hérités sont identiques au reçu antérieur. Les seules additions aux faits de choix sont les repères de la cible concurrente et de la réserve sur la zone d’arrivée. Les 153 emplacements du journal et les empreintes textuelles ont été vérifiés. Le cas d’un champ absent conserve une empreinte nulle.

**4,0/5 sur 153 actions**, contre 3,7 sur le même périmètre. Clarté 4, fidélité 4, enchaînement 3,5, preuves 4 et couverture mécanique 4,7. Le décompte mécanique passe de 36/38 à 37/39 et ne préjuge pas des verdicts. La formulation de l’alignement reste longue et les retours ne suffisent pas à relier certaines étapes.

| Champ | Textes changés | Blanc proposé | Orange |
| --- | ---: | ---: | ---: |
| Why | 35 | 151 | 2 |
| Check | 0 | 151 | 2 |
| Observed | 0 | 0 | 153 |

Ces propositions ne changent aucune couleur publique. Les deux choix préparés et leurs Check absents restent orange. Les retours sont jugés séparément.

## Pourquoi ces 35 gestes

**A71–77, deux encoches à comparer.** À A71, l’héritage situait la seconde encoche à la ligne 45, colonne 5. La première composition disait « 7 moves are less than 9 competing moves. » Elle devient « The other inset at pixel (5, 45) requires 9 moves for the alignment. SIC selects the shorter approach. » La route retenue en sept gestes aligne la pièce vers le haut en (18, 38) devant l’encoche (17, 13). Le Check demande d’abord le pas vers la gauche de (30, 40) à (28, 40). La trame de décision `4e20b8b6be7c3a30` contient les deux encoches. La seconde vient de l’index de la route concurrente, avec rectangle brut [3, 43, 6, 46]. À A77 les distances restantes sont 1 et 3. Sans deuxième position attestée, ne pas la nommer. Une égalité ne justifie pas « shorter ».

**A62–66, A92–96, A107–111 et A126–130, taille utile au transfert.** À A96 et A130, l’héritage disait « A smaller footprint can fit the next alignment. » Les faits `oldSize=2` et `nextSize=4` établissent l’élargissement. Après « to prepare the wider footprint for the next route », le Why ajoute « The plan uses this footprint for the next transfer. » C’est l’usage déjà capturé dans `nextUse=transfer`. À A66 et A111 le même usage accompagne au contraire une réduction de 4 à 2. Le contrôle vérifie la taille et demande une comparaison de direction si la nouvelle orientation est inconnue. Le motif préparé à A35–39 vise un alignement et ne reçoit aucune phrase sur le transfert.

**A90–91, A123–125 et A140–142, approche de la réserve.** L’héritage conservait « The observed refill is on the receiving platform. » À A123, « approaches the piece at pixel (18, 34) » devient « approaches the piece at pixel (18, 34) in the receiving region to check whether the contact restores the reserve of the gauge at pixel (63, 32). » Le compteur de transferts est positif et la zone de recharge figure déjà dans la décision `cc74965c6c540a23`. Le nombre de pixels verts de jauge passe de 96 à 92 puis 92 et 112 à A125. À A140–142 il passe de 80 à 80 puis 76 et 96. Les hausses sont constatées au contact seulement.

## Actions exactes à ouvrir dans Playground

Sélectionner SC25 dans la session du rejeu `48555376899`.

| Niveau | Global | Local | À observer |
| --- | --- | --- | --- |
| 1 | A1→5→6→17 | 1→5→6→17 | Démonstration temporaire, réduction, mesure puis limite du contact final. |
| 2 | A20→21→22 | 3→4→5 | Déplacement sans réduction puis mesure du pas vers le haut. |
| 3 | A23→26→27 | 1→4→5 | Cible distante, passage dégagé et départ vers la sortie. |
| 4 | A35→39→40→49→50→54 | 1→5→6→15→16→20 | Taille pour l’alignement, tir puis véritable hausse de jauge. |
| 5 | A62→66→70→71→77→81→89 | 1→5→9→10→16→20→28 | Réduction, transfert, comparaison des deux alignements et ouvertures. |
| 5 | A90→91→96→100→101→106 | 29→30→35→39→40→45 | Recharge, élargissement, deuxième transfert et passage jusqu’à la sortie. |
| 6 | A107→111→115→122→123→125→130→134 | 1→5→9→16→17→19→24→28 | Deux tailles successives, deux transferts et contrôle du contact entre les deux. |
| 6 | A139→140→142→146→147→152→153 | 33→34→36→40→41→46→47 | Seconde ouverture, recharge puis retour et deux choix préparés communs. |

## Prochaine action pour l’intégration commune

1. **Démonstration et effet à distance.** Sur A1, « 9 pixels changed on frame 2. » perd les quatre cases apparues aux trames 1, 6, 11 et 16, puis revenues aux couleurs initiales à la trame 21 (indices depuis zéro). À A122 et A139, le changement des régions de l’encoche et de la barrière est visible dans une même trame, respectivement 10 et 14. Le trajet animé précède cette trame. Les deux contrôles natifs ont `matched=null`. Tester un trajet sans disparition de barrière et refuser toute ouverture inventée. Conserver ces mesures dans la capture propre lors du raccordement du lecteur commun.
2. **Repères de retour.** À A21, le centre affiché dans le choix va de (33, 21) à (33, 17). Le retour parle d’un motif de (32, 20) à (32, 16). Tester la cohérence entre centre et origine du motif de 4 × 4 au rendu. Les retours de recharge doivent distinguer A90 de A91 et A123 de A125.
3. **Choix préparés communs.** À A152, `acquired=false` et le déplacement d’une seconde pièce reste hypothétique. Exiger deux positions distinctes dans le Check. À A153, le précédent cité est la fin officielle de A106. Il ne prouve pas le contact physique. Tester un changement de niveau seul et un retour avec témoin physique. Garder le doute sur la condition exacte de victoire lorsque ce témoin manque.
