# Cycle 25 — Circuits masqués et retrait d’un appui

Le critère du chantier reste **9/9** sur les mêmes arènes, depuis leur départ natif. Le quota par arène et par moteur reste de 96 opérations, undo et reset compris, et de 180 secondes actives. La référence à 2/9 est `91909edf`. Les parties officielles SS10 à SS25 restent sous scellés. [Bilan du cycle 24](cycle-24-chaines-appui.md)

## Percevoir et vérifier les effets

Un pouvoir optique peut dessiner sa destination sur un terrain déjà observé. Le moteur utilise l’apparence antérieure du substrat et la géométrie du rayon pour distinguer cette superposition d’une charge déplacée. Il propose alors un essai qui confronte la disparition de la charge et l’apparition de l’appui au retour physique. Les commandes, les destinations et la plateforme peuvent également partager une case. Les indices de couleur et de forme qui coïncident sur cette case donnent une hypothèse de commande que le changement de phase permet de confronter.

Le planificateur distingue trois changements qui ont des conséquences différentes. Un acteur peut laisser la plateforme à temps pour rejoindre le sol sûr, un réflecteur peut couler lors du retrait de cette plateforme et un partenaire encore sur l’appui ferait invalider la même transition. La reprise après récupération écarte une transition déjà réfutée dans le même modèle et revalide les preuves physiques sur la vue restaurée. [Planificateur](../../../src/sic/observed-relay-plan.ts) · [Gardes et acquisition](../../../src/sic/observed-actor-composition.ts)

## Rejeu natif depuis les pixels

| Famille | Référence | `369f4daf` |
| --- | ---: | ---: |
| Rayon et appui temporaire | 0/3 | **2/3** |
| Rayon et cascade de piston | 0/3 | 0/3 |
| Appui mobile avec maintien d’une charge | 2/3 | 2/3 |

`temporary-M` et `temporary-Z` sont gagnés en 29 et 31 gestes. `mobile-W` passe de 44 à 31 gestes, et `mobile-M` de 42 à 29. Les deux victoires sur appui mobile contiennent chacune dix transitions conditionnelles vérifiées. Le nouveau garde prend en compte un effet de champ qui pourrait faire quitter sa position à l’acteur chargé de maintenir la commande. Sur `mobile-T`, le nombre de répétitions mesurées du même contexte, geste et retour passe de 31 à 5, et la partie s’arrête encore au quota.

Les neuf rejeux totalisent 600 opérations, cinq resets et zéro undo. Les quatre témoins simples restent gagnés en 35, 35, 12 et 12 gestes. TypeScript et les 32 tests ciblés passent. [Reçu natif](cycle-25-recu-circuits.json)

Sur `piston-M` et `piston-Z`, SIC actionne la commande et observe la cascade. Le suivi de l’appui et de son porteur lors des changements d’acteur reste le point à isoler dans les retours contradictoires. La baisse des répétitions sur `mobile-T` permet d’examiner ces nouveaux retours, sans les confondre avec les anciens cycles stationnaires.

Sur `mobile-T`, une lecture locale des douze premières contradictions dont la scène finale reste décodable trouve dix écarts de position d’acteur et six de charge, avec recouvrement. Un seul présente un écart de phase de porte. Aucun ne prédit l’apparition d’un appui que la vue dément. Le premier écart décodable survient à la révision 23 sur une commande directionnelle. Cela situe le prochain apprentissage dans l’attribution du déplacement à chaque corps lorsque les effets sont couplés.

## Audit du modèle avec topologie fournie

Avec la topologie complète et les capacités des acteurs fournies au planificateur par un harnais hors ligne, les neuf trajectoires atteignent le but en 21 à 38 gestes. Le harnais rejoue les commandes sur la physique et compare les positions des acteurs, charges, réflecteurs et appuis après chaque geste. Sur `temporary-M`, l’ancienne projection écartait le pas qui fait sortir l’acteur, déplace le réflecteur et retire la plateforme. Le nouveau modèle conserve la sécurité des acteurs et représente la perte du réflecteur. Cet audit mesure la capacité du modèle de transitions lorsque ses paramètres sont fournis. Le solveur natif reconstruit ses hypothèses avec les observations publiques. [Harnais d’audit](../../../scripts/check-sic-crossing-model.mjs)

## Reproduction

```sh
node scripts/measure-sic-physical-transfer.mjs qualify reserve.json
node scripts/measure-sic-physical-transfer.mjs recover cycle-25.json reserve.json
node scripts/check-sic-crossing-model.mjs reserve.json
node --test tests/sic-conditional-crossing.test.ts tests/sic-support-ledger.test.ts tests/sic-generated-hazard-recovery.test.mjs tests/sic-recovery.test.ts
npm run typecheck
```
