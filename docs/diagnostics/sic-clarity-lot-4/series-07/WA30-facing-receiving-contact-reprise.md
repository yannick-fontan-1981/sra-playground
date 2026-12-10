# WA30 — reprise bornée après la revue d2bb9230

## État à sauvegarder

La revue native de référence reste **d2bb9230ca263f06a019e71bf52acae5dee4c097**, run **48481898597** : 9 niveaux, 613 actions, quatre identités F vérifiées. Sa note **3,5/5** porte seulement sur A1, A360–362, A548–613. Les propositions de cette note ne sont pas attribuées au correctif ci-dessous avant son rejeu.

Correctif préparé sans changement de ref :

| Fichier | Blob de base | Nouveau blob |
| --- | --- | --- |
| `src/sic/choice-oriented-delivery-rationale.ts` | `8b55222c712b0e93aa10e9fd8c38bfffe1020992` | `6d903909e10d87be508245452aded131976a85f5` |
| `src/sic/oriented-delivery.ts` | `ed69fb730c79b8d34adef867c317ee9f4426f067` | `59f5fddc3532000b55b7c35ecc483d74915e32b9` |
| `tests/sic-oriented-delivery-clarity.test.ts` | `d03bd99c5f9494002775a75973e88dc241d70b4c` | `eb17d0fdac74ce717a33402a64c74e1f2370c637` |

L’exécuteur local est hors ligne. Les 16 tests de ce fichier sont **préparés, pas déclarés exécutés**. Le parent relit les blobs, gèle le SHA et lance la porte TypeScript/tests puis WA30 depuis L1 au budget F.

## Ce qui est corrigible avec les faits existants

À A553/A563, `pose + face == transfer.part` prouve que la pièce est directement en face avant Space. Why conserve de nouveau ce fait, suivi du test d’attachement et du transfert éventuel. Si la relation ne tient pas, la phrase n’invente pas la position frontale.

À A587–595, `interceptApproach.stance` et `goal` sont les deux cellules sélectionnées pour le contact. Leur différence vaut une direction cardinale lorsque les cellules sont adjacentes. Why donne **l’orientation requise au point de préparation**, distincte de l’orientation courante pendant le trajet : par exemple à A587, orientation vers le bas à row11,column4 pour préparer le contact frontal à row12,column4. A595 conserve sa rotation sur place et sa fenêtre prédite d’un tour. Sans contact adjacent, la formule générique demeure ; aucune direction n’est choisie arbitrairement.

Ces corrections touchent seulement le module privé. Aucun changement de grammaire commune n’est nécessaire.

## Le fait de côté réellement disponible dans le planificateur

Le certificat ancien ne conservait que `handoff=true`. Ce booléen ne localise ni le côté récepteur ni un acteur précis. La correction ne déduit pas le côté de `transfer.contact` : d’autres producteurs de transfert peuvent approcher un passage selon une géométrie différente.

La preuve existe dans le producteur propre de secteurs :

- `measureSectorNetwork`, blob `806f258c3350a6904052fe288a8942bcc7dc6970`, choisit `port={cell,face}` seulement lorsque `cell-face` appartient au secteur émetteur et `cell+face` au secteur récepteur.
- `planSectorRelay` groupe réellement les ports par ce `face`, choisit le groupe pour la route, puis atteint un `stage.end.cargo` appartenant à ce groupe.
- Le nouveau champ retient donc **`receivingContact = add(stage.end.cargo, face)`**, au moment où ce transfert est choisi. Il ne reconstitue pas un autre plan après l’action.

Le caller ne change que **deux lignes** : le type optionnel `TransferRoute.receivingContact`, puis cette valeur au seul retour de `planSectorRelay`. Les autres voies `planPassage` et `planRelay` n’ajoutent pas ce fait. Le tri, les recherches, les gardes, les commandes et `unique(step)` sont inchangés ; ce dernier ne dépend pas de `step.transfer`.

Le module dit qu’une future mise en place **peut permettre** à l’autre transporteur de tester la reprise **depuis cette cellule réceptrice**. Il ne dit pas qu’un acteur identifié l’occupe déjà. À A550, le site reste row4,column12 et le contact attendu est row3,column12. Sans nouveau champ, aucune cellule de reprise n’est inventée.

## Contre-épreuves préparées

Les 12 tests antérieurs sont conservés ; seule l’attente devenue obsolète sur « alignment » est remplacée par l’orientation frontale explicite. Quatre tests causaux sont ajoutés :

1. A553/A563 : la relation frontale disparaît lorsque la face ne pointe plus vers la pièce, tandis que le test d’attachement reste décrit.
2. A587/A589/A594 : la face requise vient du point de préparation et du contact, même si l’orientation courante change ; aucun faux sens n’est rendu pour un contact non adjacent.
3. A550 : champ de réception absent → aucune cellule inventée ; champ présent → reprise conditionnelle depuis cette cellule ; changement de cellule → phrase changée ; `handoff=false` → aucune reprise par l’autre transporteur.
4. La nouvelle coordonnée passe directement la frontière JSON native ; une propriété explicitement `undefined` reste refusée. Après retrait du seul champ ajouté, les faits sont exactement ceux du témoin, la commande et les preuves restent les mêmes.

L’injection de `receivingContact` dans le test est signalée comme contre-épreuve de frontière, pas comme un champ du reçu historique d6af. Le nouveau rejeu vérifiera sa capture native par le caller.

## Prochaine action exacte

Geler les trois blobs et cette note sur la branche dédiée, lancer TypeScript, les tests de clarté et de contrat déjà utilisés, puis **WA30 L1 → L9**. Vérifier les quatre identités avec F. Sur le reçu livré, comparer les 70 actions à d2bb ; relire uniquement les champs modifiés et conserver exactement les jugements des champs identiques. Inspecter le contact de réception A550, la prise A553/A563 et les orientations A587/A595. Ne pas transformer le succès natif en admission éditoriale.

La portée reste inchangée. Les faits projetés manquants, le rafraîchissement de l’attente A612–613 et les Observed communs demeurent les dossiers déjà remis ; aucun autre chantier n’est ajouté par cette reprise.
