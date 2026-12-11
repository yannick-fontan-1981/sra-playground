# SIC · Lot 2 · Campagne 13 close

Branche `codex/sic-clarity-lot-2`. Production qualifiée `86ccbcaecc033e0f0b6e39c5392a7e007c2fc254`. Main inclus `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Yannick a demandé l’intégration du lot 2 complet à main et la livraison sur le site existant. Vérifier les deux têtes et la version effectivement déployée avant C14.

[Bilan et 22 notes](campaign-13/BILAN.md) · [Cinq axes et versions](campaign-13/checks/notes.json) · [55 gestes avant et après](campaign-13/LECTURE.md) · [Qualification](campaign-13/checks/qualification.json) · [Reproduction](campaign-13/INTEGRATION.md) · [C12](campaign-12/BILAN.md)

## Intégration de main après la clôture

La [PR 324](https://github.com/yannick-fontan-1981/sra-playground/pull/324) inclut aussi main `a892ea9f7bde40ee8f3b8d13615660591a5d0441` (lot 3). Le registre combiné contient 24 301 signatures pour 86 jeux, dont 10 369 du lot 2 et 13 932 hors lot. Les deux registres parents sont vérifiés par empreinte. Une première simulation perdait 61 correspondances sur COLM, M0R0 et RECR. La distinction des teintes à l’écran et du contour des objets rétablit les 11 664 champs de C13 sur les traces archivées. Pour la validation de la source intégrée et son rendu Chromium, consulter les contrôles de la PR.

## Résultat

Les 53 gestes décisifs à deux champs orange, COLM A56 et BP35 A311 ont chacun trois blancs. Les six séries ajoutent 48 Why, 17 Check et 45 Observed. Les 10 259 admissions du lot et les 11 336 signatures externes sont préservées. Sur 11 664 champs, 10 369 sont blancs et 1 295 restent orange. Les 130 relectures concernent huit jeux. Les quatorze autres gardent leur dernière version.

[UPST](campaign-13/passage.md) · [COLM et BP35](campaign-13/gravity-pair.md) · [SS07 et CWSE](campaign-13/transfer-probe.md) · [M0R0 et CGWL](campaign-13/object-route.md) · [COMB](campaign-13/outline.md)

## Reçus à réutiliser

Campagne 48811220422, rendu 16539490157 et témoins 16536437542. Conservation 48811219843, archive 16536573052. Construction depuis la production 48813934830, archive 16537243852. Rapprochement 48815409547, archive 16536854830. Les 633 tests et 28 contrôles historiques réussissent. Les [dix archives natives](campaign-4/sources.json) sont inchangées. Le SHA-256 de `reviews-c13.json.gz` est `a3864a3fed2fde85d2119a9c88d22933029ad82023239bfcb97e833ba8b5444b`.

## Départ C14

La [liste des 318 décisions](campaign-13/checks/proofs.json) contient 232 Observed, 74 Why et 12 Check à relire. Commencer par CGWL A25, où la charge rejoint le bord, puis UPST A22 et A48. Conserver A26 et A43 comme témoins. Reprendre les [155 propositions complémentaires](campaign-13/checks/candidate-fields.json) et [235 absences](campaign-13/checks/candidate-absence.json) avant de modifier les lecteurs. Pour les instantanés de campagne, appliquer `twelfthRegistry` avant `eleventhRegistry`. Si de nouveaux lots sont arrivés sur main, comparer les signatures avant toute reconstruction.

Travailler par petites séries avec tests, reprise et push après chaque série validée. Contrôler séparément Why, Check et Observed, les 10 369 admissions, les 22 notes et leurs cinq axes. Qualifier puis synchroniser et vérifier le registre et le rendu combinés.
