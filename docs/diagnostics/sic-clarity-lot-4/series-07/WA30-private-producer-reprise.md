# WA30 — correction privée après la revue d6af9503

Branche : `codex/sic-clarity-lot-4`. Base vérifiée : `d6af95037f371627148990af41a02c7880a2aa41`, module `choice-oriented-delivery-rationale.ts` blob `e2b18fb416f1db879c13b99ef2e50ccfdda7d55b`, identique à la copie du coordinateur. Le module proposé est le blob `8b55222c712b0e93aa10e9fd8c38bfffe1020992`.

Les objets Git sont préparés pour intégration par le coordinateur. L’agent n’a modifié ni ref, ni branche, ni main. Aucun site n’a été publié. Le caller `oriented-delivery.ts`, le choix, les commandes, les gardes et la progression ne sont pas modifiés. Le producteur commun `choice-delivery-rationales.ts` et la grammaire restent inchangés.

## Résultat vérifié avant le nouveau rejeu

**26 tests passent** : 12 dans `tests/sic-oriented-delivery-clarity.test.ts`, 14 dans `tests/sic-choice-family-rationales.test.ts`. Journal complet : `WA30-private-clarity-tests.log`. Les 68 décisions propres à `sic_verify_oriented_delivery` incluses dans la portée de 70 actions sont issues du reçu natif d6af. Les deux actions préparées A548/A549 appartiennent à un autre producteur et restent hors de cette correction.

Chaque nouveau certificat conserve exactement les faits et preuves d’entrée. Why et Check sont validés séparément, puis passent la capture native et la frontière `retainNativeJson` sans normalisation de test. Les contre-épreuves changent les faits concernés pour vérifier que le coût, le mouvement, la direction, la portée temporelle et le type de site changent effectivement avec eux. Ces modifications des entrées restent exclusivement dans les tests ; elles ne sont pas présentées comme des observations du jeu.

Le fichier `WA30-private-producer-candidate.json.gz` contient les 68 triplets : héritage, composé d6af et projection du nouveau producteur, avec faits, preuves, capture, offsets et SHA256 de la ligne native d’origine. **C’est une projection, pas un nouveau rejeu.** Observed y est copié sans changement depuis d6af. Aucune nouvelle admission ni note n’en est déduite.

La dernière note reste **3,1/5 sur les 70 actions relues du reçu d6af**, avec les verdicts et limites du dossier `WA30-independent-review-d6af9503` : 14 Why, 42 Check et 2 Observed proposés au blanc ; 152 champs encore orange. L’admission effective dans le registre reste nulle.

## Corrections et preuves

### Coût du transfert, site partagé et essai de reprise

**A550, L9.** L’héritage distingue « This leg has 3 moves left » de « This route uses 5 movement commands ». Le composé d6af garde seulement les 3 mouvements de la portion. Le nouveau producteur conserve les deux portées : « The current leg requires 3 remaining moves. The selected route requires 5 commands for movement. » Faits : `route.remaining=3`, `transfer.moves=5`, `transfer.count=7`. A553 conserve de même les 2 commandes de mouvement après le test Space. Ces coûts de comparaison ne sont émis qu’à l’index 0, où la comparaison a été faite ; ils ne deviennent pas un compte courant fictif dans la suite du préfixe.

Le point A550 row 4, column 12 est désormais explicitement un **shared site**, à partir de `transfer.handoff=true`, et non un receveur final. « Placement enables pickup » devient « The placement at row 4, column 12 may allow the other carrier to test the pickup… ». La reprise reste un essai. Si `handoff=false`, le terme redevient receiver et la reprise par l’autre acteur disparaît.

**A554.** Le composé d6af avait supprimé l’espace nécessaire aux deux objets. La route « has space for the controlled carrier and the piece with the white border at row 6, column 12 ». Les deux objets sont ceux de `pose` et `held`, et la couleur vient de `currentPartInk`. Changer `held` dans la contre-épreuve déplace uniquement le repère correspondant. A556 relie explicitement le détachement au site partagé occupé.

### Préparer la bonne interaction, et distinguer une rotation d’une translation

**A562.** `pose=[12,8]`, `prediction.pose=[12,8]`, `face=[1,0]`, `prediction.face=[0,-1]`, `transfer.part=[12,7]`. Le texte ne dit plus d’approcher la case déjà occupée : « The controlled carrier at row 9, column 13 rotates in place toward the piece … at row 8, column 13 to prepare a test of attachment. » La rotation est autorisée seulement lorsque les positions sont identiques, les orientations différentes et la nouvelle face vise réellement la pièce. Une position projetée différente retire cette formulation.

**A569.** L’approche de livraison directe rappelle le lien entre la position de préparation, l’orientation vers la pièce et le futur test d’attachement. « Prepare contact » ne suffisait pas à expliquer le passage du mouvement au Space.

### Repos au détachement et orientation dans les interactions

**A577/A608.** Le Why conserve maintenant les deux questions de l’héritage : la pièce reste-t-elle sur le receveur après détachement, et montre-t-elle son apparence de repos ? Le Check ajoute l’orientation initiale du transporteur, séparément de sa position. A577 conserve down ; A608 left. `face` fournit le sens, et les branches natives d’interaction relue (`relayMatches`, interaction partagée) vérifient la position et l’orientation.

**A596.** Check teste que l’autre transporteur quitte la case de contact row 6, column 5, et que le transporteur contrôlé reste row 7, column 5 orienté vers le haut. L’exigence plus forte de disparition complète n’est pas généralisée : la branche native parallèle vérifie la sortie du contact, tandis que `confirmsInterception` peut vérifier l’absence complète de la forme dans d’autres contextes. Le texte conserve la condition commune réellement soutenue.

### Position de préparation et rendez-vous prévu

**A587.** Le nouveau Why conserve le contact row 12, column 4 et la position de préparation row 11, column 4. Ce sont `goal` et `interceptApproach.stance`, deux cellules différentes.

**A595.** Le Why relie l’arrivée prévue de l’autre transporteur row 6, column 5 dans un tour à la rotation sur place du transporteur contrôlé row 7, column 5. Check demande l’arrivée durant le tour courant seulement lorsque `forecastTurns===1`. Une contre-épreuve à deux tours retire cette attente immédiate.

### Attente sans garanties contradictoires

**A609/A611–613.** `partExpectation='unchanged'` vient du chemin générique, mais `deliveryWaitReturns` réconcilie et admet le transport externe réellement observé. La phrase ne demande plus simultanément que les autres pièces conservent toutes leurs positions et que la pièce suivie se déplace. Les attentes génériques de positions/bordures, y compris la variante projected, sont écartées uniquement dans cette branche d’attente. Elles restent présentes pour le même certificat sans `wait`.

Les receveurs de `pending` sont ceux pour lesquels le repos n’est pas acquis, et peuvent déjà contenir une pièce non au repos. « 6 unfilled receivers remain empty » devient « 6 unfilled receivers need resting pieces ». Check surveille la présence de pièces au repos aux receveurs explicitement listés ; il ne réclame ni que tous se remplissent pendant ce geste, ni que leurs cases soient vides avant lui.

### Provenance temporelle des faits de préfixe

**A612/A613.** Le caller a figé `pending` et `wait.reserved` avant la revalidation des retours intermédiaires. La projection reste à `[7,7]` pour la pièce externe, avec cinq receveurs du début du préfixe. Le nouveau Why dit : « The earlier observation showed that 5 unfilled receivers needed resting pieces. » Check repère « the tracked piece with the earlier position at row 8, column 8 ». Il n’invente pas une position courante.

Le témoin du transport reste `wait.reserved[0].sources.at(-1)`, l’observation de revision 611, correspondant au retour d’**A610**. Il n’est jamais remplacé par le retour immédiat A611 ou A612. Le certificat attache cette vraie référence à l’observation citée lorsque la référence fait déjà partie des preuves. Le rendu commun ne sait toujours pas numéroter tous les témoins historiques : il peut rester « earlier observation ». Ce cas doit rejoindre le test d’intégration déjà proposé pour PIPE A50 (vrai témoin A42 distinct d’A49).

`transportReturn` crée les deux sources d’un déplacement établi ; `couplingReturns` peut fournir un seul témoin de couplage. La variante à une seule source dit seulement que l’observation montrait la pièce à cet endroit. Elle ne fabrique pas un mouvement observé.

**Limite conservée en orange.** Qualifier l’observation antérieure supprime la fausse actualité, sans fournir la position actuelle manquante. L’intégration future doit enrichir les faits depuis le retour effectivement revalidé, avec un test montrant qu’A612 puis A613 utilisent leur propre retour et conservent la preuve historique du rôle. Aucune modification des gardes ou de la progression n’est nécessaire pour ce chantier d’explication.

## Tests communs à adapter et cas hors module

Dans `tests/sic-lot4-series07-clarity.test.ts`, deux assertions de texte doivent suivre le sens corrigé :

- A553 : `/may allow the other carrier to test the pickup/` remplace `/by the other carrier/`.
- A613 : `/presence of the resting pieces changes/` remplace `/occupancy .* changes/`.

Le coordinateur garde ce fichier partagé. Aucun autre test de TICT ou ZIPP ne doit changer.

Les 21 Check de positions/bordures projected ne disposent toujours pas des cellules et valeurs surveillées dans les faits conservés. Cas décisifs : A557 row 4, column 12, valeur 5 au lieu de 3 ; A558 row 4, column 13 occupée alors qu’elle était attendue vide. Le producteur ne déduit pas rétroactivement ces attentes depuis l’effet observé. Il faut capturer les attentes réelles du garde dans le caller, puis tester leur provenance.

Observed reste commun : A557/A558/A569 perdent la condition exacte réfutée ; A595 l’arrivée prévue ; A596 la disparition constatée ; A613 le nouveau receveur row 6, column 8 et la limite 9/13 receveurs visibles au repos dans le cadre gagnant. Ces textes gardent l’héritage orange.

## Prochaine action exacte

1. Intégrer les blobs du manifeste `WA30-private-producer-blobs.json` sur la branche dédiée et adapter les deux assertions partagées ci-dessus.
2. Figer le SHA avec FOGW (ou le regroupement décidé par le coordinateur), exécuter TypeScript, les 26 tests ciblés et le test series07, puis rejouer **WA30 depuis L1**. Conserver le reçu, les 613 actions et la comparaison des traces, effets, préfixes et budgets avec F.
3. Relire sur ce nouveau SHA les mêmes **70 actions / 210 champs**, en prouvant l’identité des images réutilisées. La réussite du parcours n’accorde aucune admission éditoriale.

Actions à ouvrir dans Playground : WA30 A360→A361→A362 ; L9 A550→A553→A554→A556 ; A557→A558→A559 ; A562→A563 ; A569→A570 ; A574→A577 ; A587→A595→A596 ; A609→A610→A611→A612→A613. Why, Check et Observed conservent chacun leur propre verdict.
