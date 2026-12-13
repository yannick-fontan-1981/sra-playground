# MIND · Code Breaker · livraison P14

[Ouvrir les six niveaux](https://sra-playground.yannick-fontan.chatgpt.site/?game=MIND&runThrough=6#playground) · [PR #349](https://github.com/yannick-fontan-1981/sra-playground/pull/349) · [Analyse du premier refus](review.md) · [Chromium](ordinary.json) · [Domaine privé](live.json) · [Empreintes](checksums.sha256)

| Référence | SHA |
|---|---|
| Branche codex/sic-clarity-lot-4 qualifiée | efad755a41d25d1247d4835ffc6dcb8d639db49e |
| Dernière base main avant fusion | 55c1126184776af67c17f08f7475fce5d8ed9828 |
| Tête de PR après synchronisation | 47733d64a50c7398e9438fead45001c1c5f07823 |
| Main intégré | 084843f4eb2584825b901f50d18db78b04caf34b |
| Source locale poussée sur Sites, v411 | 416dde8a73761376ce6abc48a4c7bec8a9011928 |
| Arbre Git commun à la tête de PR, main et Sites | fb9e633f807c76be6c14dc42e1fcef98d8e39f29 |

## Résultat visible

| MIND | Why | Check | Observed | Blanc | Orange | Part dynamique | Note |
|---|---:|---:|---:|---:|---:|---:|---:|
| Référence ordinaire | 0 | 0 | 0 | 0 | 279 | 0 % | 4,6/5 éditorial P11 |
| Livraison | 93 | 93 | 93 | 279 | 0 | 100 % | 4,6/5 rendu P14 |

Sur le domaine privé en v411, en mode SIC depuis le niveau 1, le jeu annonce WIN et affiche VICTORY en 8 / 8 / 15 / 20 / 18 / 24 gestes. 93 plans terminés, aucune récupération. Current decision → Resolution summary → Session explanation coverage confirme 93 / 0 / 0 pour chaque canal. Les six vues Full timeline contiennent 93 actions dans l’ordre, 279 champs blancs visibles, 279 variantes et 540 liens. L’empreinte de comparaison de la séquence des champs vaut f6f5653a sur le domaine et sur la capture de qualification. Le lien [A13](MIND-A13.png) amène à [A12](MIND-A12.png). Les deux paires ouvertes sur le site mesurent 27 × 17 et 62 × 55 pixels respectivement.

Les 61 Why de comparaison passent en moyenne de 416 à 313 caractères. [A37](MIND-A37.png) distingue la borne de 23 sous une règle, les 62 réponses compatibles sous douze règles et le plafond de 9 en cas de rejet du prochain essai. [A76](MIND-A76.png) montre la tuile bleue entrée et encore disponible. [A93](MIND-A93.png) sépare la combinaison soumise de la validation du niveau. La note reste à 4,6. Le lecteur peut suivre les hypothèses et les retours, mais les marques sont petites sur les vignettes de soumission et la comparaison du pire cas reste technique. Le bandeau de 2,3/5 est la note provisoire historique du candidat F. L’audit des critères conserve criterion_semantics_not_reviewed pour les 93 décisions. Les validations de champs sont distinctes de cette qualification globale.

## Pièces vérifiables

- Diagnostic [49157022093](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49157022093) · 16694950478. Les 279 signatures du diagnostic concordent entre les deux modes. Aucune normalisation de fait variable et aucune double signature ajoutée.
- Qualification [49176352335](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49176352335) · [preuves 16703194233](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49176352335/artifacts/16703194233), build 16703224061. 115 tests croisés, 2 550 rejets pour MIND. Les commandes, effets, empreintes de parcours et plafonds depuis L1 sont conservés. Le navigateur ordinaire sans injection a suivi les 540 liens de MIND. Les 87 paires contiennent les 99 positions modifiées citées et toutes les différences mesurées. Les six validations montrent la composition soumise. [Contrôle des images](pictures.json).
- Budgets [49176358149](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49176358149) et continuité [49176358138](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49176358138) sur la source qualifiée. Après intégration des outils de CI de #354, budgets [49180070212](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49180070212) et continuité [49180070169](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49180070169) réussis sur la PR finale. La réconciliation a accepté les preuves compatibles.
- [Reconstruction finale](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49180065272) · [archive 16702664934](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49180065272/artifacts/16702664934). Le code de production, les deux registres générés et les 512 fichiers contrôlés sont identiques. Empreinte SHA-256 du manifeste 8fc324c42967305d8a744cb49d35acafc5d710d0b58663ea528a44dfe73f4e59. L’archive envoyée contient ces 512 fichiers et le manifeste d’hébergement. Les permissions privées restent à la révision 3. Les 512 comparaisons portent sur l’archive de publication. La vérification directe du domaine porte sur le parcours et le rendu des champs.

Les sources historiques de resolution-language-en.ts et resolution-summary.ts restent intactes depuis la base actualisée du lot 1. Le contrôle ancien de P11 sur le registre de v388 a échoué lors de la synchronisation v409. La conservation est contrôlée sur la base de livraison actuelle. Les changements de production de P14 se limitent au registre des admissions du lot 4, à la lecture exacte de l’essai conditionnel et au cadrage des images publiques pour les essais ordonnés.

## Lot 4

21 jeux, 136 niveaux, 3 882 actions. Sur 11 646 champs, 2 529 sont blancs et 9 117 sont orange, soit 21,7 % de champs dynamiques. Deux jeux sont entièrement dynamiques, huit entièrement orange. Les 511 admissions de GRIL, SERI et HANO ont été revérifiées sans modifier leurs notes. Les mesures des 17 autres jeux proviennent du [dernier bilan](../pass-13/delivery.md).

| Jeu | Blanc | Orange | Note sur 5 | Dernière lecture |
|---|---:|---:|---:|---|
| AS66 | 0 | 483 | 4,4 | P11 |
| CN04 | 76 | 644 | 4,6 | P11 |
| CRAF | 112 | 206 | 4,5 | P11 |
| FOGW | 0 | 519 | 4,6 | P11 |
| GABA | 662 | 679 | 4,4 | P11 |
| GARE | 0 | 168 | 4,5 | P11 |
| GRIL | 185 | 37 | 4,5 | P12 |
| HANO | 180 | 0 | 4,6 | P13 |
| HPDL | 12 | 150 | 4,5 | P11 |
| LS19 | 0 | 996 | 4,6 | P11 |
| MIND | 279 | 0 | 4,6 | P14 |
| PIPE | 0 | 252 | 4,5 | P11 |
| PORT | 84 | 264 | 4,7 | P11 |
| S5I5 | 247 | 509 | 4,5 | P11 |
| SC25 | 172 | 287 | 4,4 | P11 |
| SERI | 146 | 16 | 4,3 | P12 |
| SKBN | 0 | 327 | 4,5 | P11 |
| SS02 | 0 | 1638 | 4,6 | P11 |
| TICT | 67 | 107 | 4,5 | P11 |
| WA30 | 307 | 1532 | 4,5 | P11 |
| ZIPP | 0 | 303 | 4,6 | P11 |

Pour P15, ZIPP seul offre un corpus de 101 gestes sur six niveaux. Les 303 champs sont encore orange dans la dernière mesure et disposent tous d'une lecture P11. Cette lecture ne suffit pas à les admettre.
