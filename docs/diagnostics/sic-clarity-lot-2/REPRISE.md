# Livraison du lot 2 · PR [#324](https://github.com/yannick-fontan-1981/sra-playground/pull/324)

## Code combiné prêt à qualifier

Le point `526de09ab552a59cf97e2a893e15dde7ff0db01b` précède la résolution des conflits avec `e11361ea`. Le registre de 24 827 signatures reconstitue les deux parents à l’octet. Les 28 tests d’import passent. [Comparaison des décisions et textes avant mise à jour](delivery/retained-proof.json). Les sources scope attendues ont les empreintes dbc9f6ff et 420bc2c7, les références obsolètes de l’index étaient 1bcec941 et e3507b6f. Le navigateur garde son index 838d5d8b. Les 942 champs G et 15 champs F sont identiques.

[Contact](delivery/contact-preflight.json). L’ancien catalogue ne répertoriait pas les admissions S25. Avec les reçus alignés sur les décisions S25, neuf Why de SS01 restaient altérés par la reformulation d’un test directionnel déjà explicite. Le producteur conserve désormais ce test, même si la liste des directions est une sélection parmi des clics. Reconstruction indépendante des 241 décisions directes sur les deux corpus. Les 837 gestes et 2 511 champs S25 correspondent. Les quatre contacts physiques historiques restent vérifiés.

Contrôles à suivre sur le commit de fusion de branche, puis sur la PR. Les workflows retained et Campaign 13 vérifient les témoins, les archives et le rendu. [La campagne ordinaire](../../../../.github/workflows/sic-lot2-ordinary.yml) compare dix groupes de durées équilibrées aux 22 reçus F, sans changer les budgets. Capturer le premier écart, son champ, sa décision et son texte avant toute correction. Contrôler les jobs de la PR avant intégration. Publication en attente.

## Synchronisation avec le site 386

Branche `codex/sic-clarity-lot-2` à `49668af600cc272f12e136408b29dcf60ba7d480`. Main `e11361eafc109901e2beeaf1a0eb017d51dd500e` et source Sites `be78ed74f181f6800e68a27e92f0f312c7121a83` ont exactement l’arbre `fb4b3e7485ac0b1e86b19e0d202d0d38e363afae`. Ancêtre commun `a892ea9f`, avance 103, retard 152. Les runs 48825834019 et 48825834068 réussissent sur l’ancienne source uniquement.

- 48825813211, job 150126578612. Les 28 tests passent, puis la reconstruction de l’index échoue au contrôle du diff. Première différence dans review-scope.json, empreinte attendue dbc9f6ff, valeur obsolète 1bcec941. Deux sources scope obsolètes ont produit 148 et 65 diagnostics en excès. Comparer les décisions, textes et empreintes F et G avant de reconstruire.
- 48825813068, job 150126577362. Premier écart SS01 A3 Check, absent dans la projection du journal S17 et signé 742f6bb7 dans les deux parents. Conserver les contrôles physiques S17 de CASC et SC25. Vérifier les 837 actions de SS01 et SS05 avec les décisions et le journal S25, puis les 11 témoins Chromium.
- Les deux ensembles de changements de signatures sont disjoints. Reconstituer à l’octet les parents C13 et main. Le registre attendu est `c9a8c84628be0a713ecfc1f14858a392e160246ab8e360c5efc62b974070ad2f`, 24 827 signatures sur 90 jeux, dont 10 369 C13 et 14 458 hors lot. Aucune mise en blanc par défaut.
- [SS07](delivery/ss07.json) et [contrôle reproductible](delivery/ss07-shared.py). Archives 16539490157 (48811220422) et 16537583499 (48811631160). Les 219 Check partagés ont les mêmes prédictions, commandes, captures et textes. Les producteurs conservent des faits distincts et 23 critères diffèrent dès A39. Conserver les certificats routeLeg du producteur C13. La PR #325 est indépendante.

Prochain contrôle sur le code combiné après résolution des 15 conflits. Vérifier les registres, les budgets, la continuité et les textes et liens du panneau ordinaire des 22 jeux en Chromium. Fusionner après validation, reconstruire depuis main intégré et contrôler COLM A56 et BP35 A311 à l’adresse privée existante. C14 reste en attente.

---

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
