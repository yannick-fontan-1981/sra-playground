# RS-09S · Ce que prouve une arrivée

[Protocole](PROTOCOLE.md) · [Mesures](mesures.json) · [Parcours](parcours.json) · [Contrôle](verifier.mjs)

[Inner Voice](../../../../src/sic/inner-voice-transactions.ts) reçoit les effets prévus, attachés à une observation, une commande et un rang dans le plan. P09 distingue sélection, préparation, transaction et validation. P19 requiert une observation à la destination prévue. Le calcul utilise le verdict commun de chaque propriété. Une donnée manquante, une prévision démentie et une commande non essayée ont trois significations différentes.

## Observations natives

| Jeu | Gestes depuis L1 | Sélections | Préparations | Réceptions vérifiées | Départs vérifiés | Débits illisibles | Crédits au même geste |
|---|---|---|---|---|---|---|---|
| SB26 | 9, 15, 15, 15, 17, 19, 17, 17 | 58 | | 58 | 58 | 0 | 0 |
| RECR | 3, 6, 8, 9, 12, 15 | | | 17 | 6 | 11 | 0 |
| COLM | 17, 17, 20, 23, 10, 16 | | 57 | 32 | 32 | 0 | 6 |

Vingt niveaux, 280 gestes identiques à la référence 06M par commande, changement public et empreinte de niveau. Une session SIC active par jeu depuis L1, un travailleur, aucun retour arrière ni redémarrage. Le contrôle porte sur les étapes dont les extrémités sont prévues avant le geste. Les autres commandes, notamment les premiers essais de commandes de COLM et les rencontres de RECR, ne sont pas imputées à ce calcul.

**[SB26](../../../../src/sic/slot-transfer.ts)** · La sélection change l’objet actif, la marque et le stock restent en place. La pose débite le jeton visé, remet la sélection au repos et remplit la bonne case. Huit commandes séparées valident le résultat. Au L1, les deux premiers retours distincts autorisent la série au geste 3. La liaison à un sous-motif exige ses propres preuves. Les observations de commande restent locales au niveau.

C11 demande un changement réellement lu dans l’intervalle de l’intervention. La coïncidence motive une nouvelle utilisation contrôlée. C24 demande le lien à sa source. Les [retraits](mesures.json) réexaminent les dix séries de [09Q](../rs09q/README.md) à partir des retours mesurés. Sans C11, sans C24, sans les preuves de sélection ou sans celles de pose, chaque série garde son premier clic et perd les suivants. La coupure étrangère préserve toutes les séries. Les 80 continuations sont les mêmes que celles dépendant aussi de C04 et C18. Ces contributions ne s’additionnent pas. Le contrôle est local, sans attribution d’un niveau à une condition isolée.

**[RECR](../../../../src/sic/assignment-transaction.ts)** · La relecture de la file porte sur la salle, les positions et tous les types attendus. Pour onze affectations la nouvelle file est lisible alors que la commande a fait changer de salle. Le compteur de l’ancienne salle n’est plus accessible. La réception est vérifiée mais le débit reste inconnu. Ces opérations ne fournissent pas une nouvelle preuve d’équilibre C18.

**[COLM](../../../../src/sic/queue-transaction.ts)** · Le lecteur attend une disparition de la marque et le premier effectif complet. Il contrôle alors les cellules déjà désignées et l’ordre des couleurs. La validation d’un dépôt ne prouve pas celle de l’effacement suivant. L’apprentissage de la réception dépend de sa lecture. Les 32 dépôts prévus ont une preuve sur la deuxième image de leur animation, dont six aux frontières officielles.

La première version laissait deux dépôts inconnus au L4, gestes 73 et 77. La [capture](lectures.json), obtenue par lecture des gestes déjà autorisés avec empreinte complète identique, montre un contour de quatre cases à côté d’un groupe de trois. Seules les marques de cardinalité compatible peuvent désigner le groupe. Le [contre-test](lectures.mjs) inverse l’ordre des couleurs au premier dépôt et montre ensuite l’image correcte. La première réception reste contredite dans les deux cas, indépendamment du départ et du score. Un nouveau groupe ferme la fenêtre précédente.

## Contrôles et portée

[SB26](SB26.jsonl) et RECR utilisent `8cf41fff4b64f6e306b47e2eccf38c7051a50d19`. [COLM](COLM.jsonl) utilise `6bee62ff629fe84cbbb8ee0efa38aef8c76810fc`. La correction entre les deux versions concerne uniquement la marque de COLM et ses épreuves. Un premier essai SB26 s’est arrêté au second geste à cause du collecteur, corrigé pour attendre un ticket avant de consulter la proposition.

Typage, 736 tests ciblés et contrôle de 202 niveaux sur 31 jeux réussis. Les nouveaux tickets SB26 et COLM remplacent les preuves antérieures dans ce contrôle. Aucune campagne complète sur un SHA unique. Les résultats établissent une opération réutilisée entre trois lecteurs. Les reconnaissances géométriques et les prévisions de jeu restent spécialisées. Une remise différée entre plusieurs commandes reste à établir séparément.

```powershell
$d='docs/diagnostics/sic-raisonnement-symbolique/rs09s'
node "$d/verifier.mjs"
node "$d/lectures.mjs"
```
