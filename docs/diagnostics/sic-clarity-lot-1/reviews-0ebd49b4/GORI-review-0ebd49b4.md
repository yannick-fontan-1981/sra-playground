# GORI — corrections vérifiées sur `0ebd49b4`

## Rejeu et périmètre de revue

Source native : **`0ebd49b4aefc387a5780fe588c8c496f89b006fc`**, run **`48468687513`**, branche **`codex/sic-clarity-lot-1`**. GORI est rejoué depuis L1 avec un worker : **6/6 niveaux, 46 actions**, soit **2, 6, 7, 3, 25, 3**. Les six préfixes et la trace `42300732e791649c4f0644baa828503be1239d5129dd795174dd6f85f6617639` sont identiques à F.

La première revue avait lu les 46 actions dans l’ordre sur `475de557`. Ce nouveau reçu a été comparé action par action : mêmes commandes, niveaux, textes hérités, faits sélectionnés, références de preuve, gardes natifs, régions changées et empreintes des observations avant/après. **24 champs natifs ont changé et ont été relus dans l’ordre ; 114 champs ont exactement le même texte et les mêmes faits**, avec maintien de leur jugement distinct. Les 32 certificats de la famille sont indépendamment reconstruits depuis leurs faits. Les 14 actions génériques restent des clauses capturées, exactement rendues mais non déclarées indépendamment reconstruites.

Les 138 verdicts sont dans [GORI-editorial-0ebd49b4.json](GORI-editorial-0ebd49b4.json), avec les textes exacts, leurs empreintes et les emplacements de preuve du nouveau reçu. Le rapport de la première revue reste dans [reviews-475de557](../reviews-475de557/GORI-review-475de557.md). Aucune ancienne preuve n’a été passée dans le nouveau helper pour être présentée comme ce rejeu.

| Canal | Admis | Hérité conservé en orange |
| --- | ---: | ---: |
| Why | 32/46 | 14/46 |
| Check | 43/46 | 3/46 |
| Observed | 2/46 | 44/46 |

Ce sont **77 admissions de champs exacts**, pas 77 actions ni une admission globale du jeu. L’absence de revue visuelle exhaustive de chaque image d’animation reste déclarée.

## Corrections qui passent la comparaison

### Check A5 et les 18 autres contrôles de hausse

L’hérité dit : “Check that the gauge grows while both pieces stay in place.” Le premier candidat avait ajouté une promesse incorrecte **25 → 28**, alors que le retour mesurait **25 → 27**. Le nouveau texte natif est :

> Check whether the fill of the gauge at pixel (28, 61) increases from 25 pixels while the piece at pixel (7, 44) and the piece at pixel (58, 45) stay in place.

Il garde le contrôle réel `expectedSign=1`, localise la jauge et les deux pièces, puis laisse le nouveau compte à l’observation. Le delta passé reste dans Why comme preuve d’un contrôle acquis. **Les 19 Checks de hausse sont admis**, y compris A14 : la valeur 37 y reste une prédiction préparatoire de Why, sans devenir une exigence numérique du garde.

### Why A6/A12 : pourquoi augmenter malgré un contact prédit ?

À A6, le modèle prédit un contact au réglage 27 mais pas au réglage inférieur 25. Le candidat explique maintenant :

> The test of the contact requires the predicted contact at both settings.

Cette phrase rend visible la condition réellement utilisée par le sélecteur `point && guard.contact_solution`. Elle lie les deux projections à la décision d’augmenter encore la jauge. Ce sont deux prédictions, sans contact physiquement confirmé. **Les Why A6/A12 sont admis.** Leur longueur reste une limite de clarté à surveiller lors du rapprochement commun.

### Why A23 : conserver le retour qui déclenche la préparation suivante

L’hérité disait que l’animation de la visée précédente avait montré du mouvement sans vérifier le contact. Le premier candidat avait perdu ce lien. Le nouveau texte commence par :

> The earlier animation showed the motion after Click at pixel (20, 24) at the setting of 29 pixels. The contact with the stationary piece at pixel (60, 42) remains unconfirmed.

Le reste explique l’absence de route soutenue au réglage courant, l’augmentation déjà mesurée avec Right et la préparation d’un réglage supérieur pour un nouvel essai. `priorTrial.aim={count:29,point:[19,23]}` et sa référence de révision 23 fournissent ce lien avant la commande. **Why A23 est admis.**

### Why A13 : conserver les sources candidates

Le candidat précise que la source reste non confirmée parmi les pièces candidates, puis donne la jauge, le départ testé et la cible. Il conserve ainsi le détail utile de l’hérité : plusieurs sources restent possibles. **Why A13 est admis**, indépendamment du résultat d’obstacle qui reste orange.

## Ce qui reste orange

**A1 Check est corrigé mais reste orange pour clarté.** Il vérifie désormais qu’une pièce bouge avant de demander de la suivre : la présupposition a disparu. Il répète toutefois la pièce mobile et l’animation dans trois phrases, là où l’hérité dit simplement de chercher un objet mobile et de suivre son départ et son arrivée. La fidélité retrouvée ne suffit pas à en faire une amélioration éditoriale.

Les **Why A30–A43**, les **Check A30/A31** et les **44 résultats refusés** n’ont pas changé. Les dossiers communs sont dans [common-integration-gori-regn.md](../common-integration-gori-regn.md). Les priorités demeurent le mouvement suivi et le contact physique, le verdict `undecided`/`unconfirmed`, le passage A29→A30 après l’association de jauge non isolée, et le changement incomplet de couleur à A42. Les seuls Observed admis sont A30/A31, qui nomment et mesurent la barre cyan.

## Note sur les seuls textes relus

**3,4/5 pour GORI sur ce reçu de 46 actions** : clarté **3**, fidélité **3,5**, enchaînement **2,5**, preuves **3**, couverture décisive candidate **5**. Moyenne des cinq axes, conformément au barème commun. La couverture 5 signifie que les 27 moments retenus ont leurs trois textes candidats et leurs faits liés ; elle ne neutralise pas les résultats encore difficiles à comprendre.

La fidélité progresse grâce aux Checks conformes au garde et aux trois liens rétablis. L’enchaînement gagne le retour animé A23 et la condition des deux réglages. La clarté et l’utilité des preuves restent limitées par les phrases longues, les résultats génériques et le changement de famille inexpliqué. La note F **1,4/5** sur trois échantillons et la note **3,0/5** du premier reçu lot 1 restent archivées sans modification. Aucun autre jeu n’est renoté ici.

## Actions exactes à ouvrir et suite

Dans la vue de revue Playground : **GORI L2 A5–A6**, **L3 A12–A15**, **L5 A21–A23**, **L5 A29–A32**, **L5 A42–A43**, **L6 A44–A46**. Les liens emploient `?game=GORI&action=N`, avec **N cumulé depuis L1**. A14 illustre la préparation d’une visée future ; A23 relie le dernier retour à la nouvelle hausse ; A46 conserve cible, réglage et quatre portails évités. Ouvrir Why, Check et Observed séparément.

Prochaine action exacte : sauvegarder ce catalogue et cette note sur la branche dédiée, puis terminer le producteur propre CD82 et son rejeu depuis L1. Au rapprochement des cinq lots, reprendre d’abord les retours GORI A7/A13/A29/A43/A46 et le passage A29→A32. Les phrases héritées refusées restent orange jusqu’à une amélioration vérifiée.
