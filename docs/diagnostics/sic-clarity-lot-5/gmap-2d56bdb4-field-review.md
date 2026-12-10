# GMAP — revue finale figée sur 2d56bdb4

Source `2d56bdb4a55e144d15b8ce7b8aa3588c0d9d1343`, branche `codex/sic-clarity-lot-5`. Le ledger précédent reste celui de `7f8293b2ffd15077414e98a827f1f7c50bc97ba4`. Cette revue ne remplace pas ses réserves par un résultat futur : elle qualifie le natif final 2d et conserve une nouvelle réserve précise à A66.

## Résultat vérifié

Le natif termine **6 niveaux et 69 actions**, depuis le niveau 1, avec les mêmes commandes, préfixes et effets publics que F. Les préfixes sont `[5, 7, 17, 9, 14, 17]`. Les neuf contrôles du reçu sont vrais ; aucun Why manquant, choix invalide, fait futur, fait étranger ou preuve introuvable. La trace est `cea526e2d85a7b93147a0de7ade55c55814344b4a069ca0921edb143ee4683f2`.

Run **48482008654**, job **148933783795** ; typage et **51/51 tests** réussis. Artefact **16371312545**, **21 361 287 octets**, SHA256 `64f8d357fedad5b656ce0229ff1d500877df8b42ddf2850fe3c500171f6b5639`. Empreinte source `627540a0a85b563e7c55542c8d04c48ed47a03859bddfb425131d082a469d148`.

## Comment la revue a été poursuivie

Le shell est devenu indisponible avant l’extraction locale des nouvelles lignes brutes. Les **69 paires complètes** ont donc été récupérées dans les lignes `LOT5_ROW` du job GitHub final. Les 69 paires du job 7f **148914370021** ont aussi été récupérées ; le ledger 7f a été relu dans le dépôt au SHA 2d. Les journaux complets sont restés hors du chat.

La comparaison indépendante établit l’identité des **207 champs hérités**, des **207 champs composés**, des **69 commandes, familles, critères, choiceFacts et proof**, ainsi que des **138 références avant/après et des 69 ensembles de citations**. Tous les faits de retour antérieurs sont identiques après retrait du seul nouvel objet `revelation`. Les nouveaux offsets, longueurs et SHA256 des lignes d’audit sont consignés dans le JSON.

**Limite explicite :** les nouveaux rasters bruts et paquets d’animation n’ont pas été relus ni comparés octet par octet dans cette reprise, et les nouvelles lignes d’audit n’ont pas été réhachées localement. Le reçu CI atteste les effets publics ; cette revue vérifie directement les textes, faits, références et proof des deux journaux. Les images inspectées sur 7f gardent leur ancienne attribution de source ; elles ne sont pas présentées comme de nouvelles images vues sur 2d.

## Huit deltas relus dans l’ordre

Les cinq révélations attendues sont A33, A42, A47, A56 et A66. Trois autres retours changent légèrement : **A44/A49/A58** rattachent explicitement les visites conservées au prochain trajet. Ils n’inventent ni salle ni connexion supplémentaire.

| Action | Réponse à Check et acquis conservés | Nouvelle possibilité | Verdict du retour proposé |
|---|---|---|---|
| A33, L4 | Niveau continué ; +6 salles, +8 connexions ; 6 connexions anciennes alignées ; position (30,23) confirmée | Right, deux gestes vers la marque magenta (36,17), absente des slots | Candidat satisfaisant |
| A42, L5 | Niveau continué ; +5 salles, +6 connexions ; 6 connexions anciennes alignées ; position (33,23) confirmée | Up, un geste vers le cyan (33,17), absent des slots | Candidat satisfaisant |
| A44, L5 | Aucun ajout ; 12 connexions alignées ; position (33,23) et une visite conservées | La route continue depuis la salle confirmée | Candidat satisfaisant, préservé |
| A47, L5 | Niveau continué ; +6 salles, +8 connexions ; 12 connexions alignées ; un lien ouvert et une visite conservés | Up, un geste vers l’orange (39,14), absent des slots | Candidat satisfaisant |
| A49, L5 | Aucun ajout ; 20 connexions alignées ; un lien ouvert et deux visites conservés | Le prochain trajet commence en (39,20) | Candidat satisfaisant, préservé |
| A56, L6 | Niveau continué ; +10 salles, +12 connexions ; 6 connexions anciennes alignées ; position (24,26) confirmée | Up, un geste vers le cyan (24,20), absent des slots | Candidat satisfaisant |
| A58, L6 | Aucun ajout ; 18 connexions alignées ; position (24,26) et une visite conservées | Le trajet vers le magenta reste permis | Candidat satisfaisant, préservé |
| A66, L6 | Niveau continué ; +6 salles ; 18 connexions anciennes alignées ; deux liens ouverts et deux visites conservés | Up vers l’orange (48,16), par une connexion non confirmée | **Orange : le total des 10 nouvelles connexions ne distingue pas 1 mesurée et 9 possibles** |

Les comptes de salles et les ensembles de connexions ont été recalculés depuis les listes retenues. Les huit différences de cartes sont cohérentes. Les cinq tests permis correspondent exactement aux cibles, premières commandes et chemins des propositions suivantes **A34/A43/A48/A57/A67**. Cela confirme le raccord chronologique ; ces propositions futures n’ont pas servi à composer le résultat précédent.

## Avant / après : A33

Le Check demande si la dernière connexion termine le niveau et si une marque confirme l’arrivée. L’héritage conserve l’alignement et la position retrouvée. Le proposé 7f ajoutait seulement : « The next route can begin from the room at pixel (30, 23). ».

Sur 2d, le résultat commence par **« The game did not record the completion of level 4. The returned map showed 6 additional rooms and 8 additional connections. »**. Il conserve l’alignement des six connexions et la position, puis nomme la marque magenta (36,17), sa couleur absente des slots et **Right pour commencer les deux gestes** qui permettent de la tester. Le lecteur peut comprendre pourquoi SIC continue après ce qui ressemblait à une arrivée.

Le Why et le Check restent identiques et conservent leur verdict indépendant. Le composé actuel « 1127 pixels changed. » ne remplace pas ce résultat propre : l’héritage reste orange tant que le raccord commun n’est pas admis.

## Réserve à conserver : A66

Le retour proposé dit :

> The game did not record the completion of level 6. The returned map showed 6 additional rooms and 10 additional connections. The alignment of the maps at the initial mark at pixel (13, 36) matches 18 visible connections. The returned position cue confirms the room at pixel (48, 21). The room at pixel (48, 21) matches the projected room at pixel (54, 20) on the earlier map. SIC keeps 2 open connections and 2 recorded visits for the next route. The color of the orange mark at pixel (48, 16) matches the color of the unverified connection. The visible slots do not contain orange. Up can begin the route of 1 move from the room at pixel (48, 21) to test the orange mark at pixel (48, 16). The route includes an unconfirmed connection.

La fin qualifie correctement le trajet comme passant par une connexion non confirmée. En revanche, **« 10 additional connections »** additionne deux catégories que les faits distinguent : **1 connexion mesurée** et **9 connexions seulement possibles** du pas compact 5. Ces neuf arêtes correspondent aux 18 entrées dirigées de `revelation.unconfirmed`. Le lien orange `[47,20]↔[52,20]` est le seul nouvel ajout avec une annotation colorée mesurée.

La correction propre suivante doit conserver les six salles, distinguer cette connexion et les neuf possibilités non confirmées, puis garder toutes les informations sur le recalage, les deux liens ouverts, les deux visites et le test orange. Aucun nouveau plan ni changement de décision n’est nécessaire. Ce ledger 2d restera inchangé après la correction.

## Verdicts séparés et note

| Champ | Candidat satisfaisant | Orange | Absent |
|---|---:|---:|---:|
| Why composé | 60 | 9 communs | 0 |
| Check composé | 60 | 9 communs | 0 |
| Observed actuellement composé | 0 | 69 | 0 |
| Observed propre proposé | 59 | 1 (A66) | 9 communs |

**Zéro admission en blanc.** Les 59 retours satisfaisants restent candidats au raccord commun. Les actions communes **A13–21** conservent leurs réserves.

La note reste **2,9 / 5 pour les 69 actions / 207 champs actuellement composés**, périmètre de la revue complète 7f reconduit après identité exacte des textes et des faits. Les quatre réserves de révélation maintenant levées améliorent le retour proposé ; elles ne sont pas créditées comme si le rendu commun les affichait déjà. La note historique **2,2 / 5**, sur seulement A1/A67/A69 de F, reste un autre périmètre.

## Preuves et actions à ouvrir

Dans Playground : **GMAP → SIC → historique global**, ouvrir **A33–35 (L4)**, **A42–50 (L5)**, **A56–59 et A65–69 (L6)**. À A66, comparer séparément le compteur officiel, l’inventaire de la carte, les acquis conservés et la qualification de la connexion vers l’orange ; ouvrir ensuite A67.

- A33 : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset `123575188`, `238342` octets, SHA256 `9c8f9c5ceb389115276fae03c782aa3b55b62a31664fd8042195d8fd907a9cb3`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:33:frame:a3793e6cb06877a5`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:34:frame:5ae46fbb151cc489`.
- A42 : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset `126682492`, `253568` octets, SHA256 `6058fbfe2c85da077fb5c93b7824c5942c756507ad4e378fce689662b7f6ec8d`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:42:frame:3c18a81223c7a00e`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:43:frame:daac470d8191727c`.
- A44 : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset `127324328`, `385165` octets, SHA256 `560c190a14d962c0bd51ebee507e4530e8a899d1b8991460163136503dc583bd`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:44:frame:518e306fba0de724`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:45:frame:9946ebb9bea93159`.
- A47 : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset `128652153`, `281976` octets, SHA256 `71344f6c7f3aaa1393159e29d27a16aaaf040ad821371c4addc92580920e7bfe`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:47:frame:1f755b6a210370e3`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:48:frame:c632cc8536aabc2a`.
- A49 : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset `129349679`, `412317` octets, SHA256 `ce159bac1ed95b3ed1a85fdb406f5ea70a513b2b47810fee58c2333b6ff71761`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:49:frame:75275bf168d3c2b3`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:50:frame:bd0276d1e567aa28`.
- A56 : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset `132032968`, `279717` octets, SHA256 `b3452af11d2be3969dc069512f9c3e6a6b6f8663ad5d5b827c2ad5c4103ef86b`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:56:frame:8514c2a081a825a8`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:57:frame:afd1bca0f4518feb`.
- A58 : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset `132730084`, `419016` octets, SHA256 `78fde79d6f093140bfae4dfb996684cace605a1752afe0ee6055e500441ad985`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:58:frame:fe9e6a1b52076c6f`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:59:frame:98006c162e39933a`.
- A66 : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset `136044129`, `485954` octets, SHA256 `6db952dea5044cba89be1c64163b34b241b2f0ba8db666b92dad0f0358c7a800`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:66:frame:5c0c6ea84d9f4d7b`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:67:frame:2d9bf7c54a09cfdf`.

## Prochaine action exacte

Conserver cette revue source 2d. Livrer un correctif de comptage propre pour A66 avec son test, en s’appuyant uniquement sur `addedConnections` et `unconfirmed`. Root rejoue GMAP depuis L1 avec la prochaine petite série VC33/VOIS, vérifie **6 niveaux / 69 actions**, puis relit le seul delta de certitude avant toute nouvelle note ou admission.
