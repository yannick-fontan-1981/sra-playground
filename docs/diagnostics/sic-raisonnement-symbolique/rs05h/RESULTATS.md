# RS-05H · Résultats sur 111 jeux

[Campagne](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49157135799) sur 7b40db50fb4c7bd44126341d73e89d85453608d3 · [Lecture des conditions et limites](BCA.md) · [Matrice CSV](audit.csv) · [Compteurs et empreintes](audit.json) · [Durées et référence](comparison.json)

Les 720 niveaux démarrés en continu depuis le premier niveau de chaque jeu sont crédités en 19 662 actions. Les 109 références conservent les 708 crédits et les 19 628 actions de [RS-05E](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49129927449). Les 109 empreintes de parcours et les 708 comptes par niveau sont identiques. Les Relais et La Réserve ajoutent chacun six niveaux, respectivement en 16 et 18 actions. Les budgets des jeux supplémentaires sont ceux du banc sans référence. Aucune contribution causale ne peut être déduite des seules victoires.

Temps mural 00:41:14, pic de 9 lots simultanés et 02:33:44 de temps cumulé sur les 27 lots GitHub, préparation comprise. Les 29 tâches ont réussi.

## 28 règles répertoriées, trois observées sur les commandes de ces 111 jeux

Les cellules du CSV donnent les examens, les conditions remplies puis les commandes porteuses. Les propositions non retenues sont comptées dans les deux premières colonnes. Pour les 28 lignes ci-dessous, les deux dernières colonnes donnent les commandes observées sur des témoins supplémentaires hors des 111. Les jeux sans trace explicite peuvent utiliser un raisonnement analogue sous un autre nom.

| Cohérence | Examens | Positifs | Commandes | Jeux avec commandes | SS10 | SS11 |
|---|---:|---:|---:|---|---:|---:|
| C01 Correspondance | 0 | 0 | 0 | — | 1 | 1 |
| C02 Complétude | 3 | 3 | 3 | CONN | 1 | 1 |
| C03 Symétrie | 0 | 0 | 0 | — | 0 | 5 |
| C04 Conservation | 0 | 0 | 0 | — | 71 | 36 |
| C05 Continuité | 0 | 0 | 0 | — | 4 | 2 |
| C06 Exclusivité | 0 | 0 | 0 | — | 71 | 36 |
| C07 Complémentarité | 0 | 0 | 0 | — | 1 | 1 |
| C08 Dépendance | 0 | 0 | 0 | — | 1 | 1 |
| C09 Utilité fonctionnelle | 0 | 0 | 0 | — | 1 | 1 |
| C10 Progression | 0 | 0 | 0 | — | 0 | 30 |
| C11 Cohérence causale | 0 | 0 | 0 | — | 8 | 10 |
| C12 Cohérence temporelle | 0 | 0 | 0 | — | 34 | 15 |
| C13 Cohérence informationnelle | 447 | 438 | 28 | RECR, UPST, CATR, CONN, RLAI, RSRV | 1 | 1 |
| C14 Cohérence du but | 0 | 0 | 0 | — | 1 | 1 |
| C15 Consensus | 0 | 0 | 0 | — | 1 | 1 |
| C16 Réciprocité | 0 | 0 | 0 | — | 0 | 1 |
| C17 Réversibilité | 0 | 0 | 0 | — | 3 | 5 |
| C18 Compensation | 0 | 0 | 0 | — | 1 | 0 |
| C19 Substitution | 0 | 0 | 0 | — | 0 | 5 |
| C20 Équivalence fonctionnelle | 12 | 3 | 3 | UPST, CATR | 0 | 12 |
| C21 Composition | 0 | 0 | 0 | — | 71 | 36 |
| C22 Propagation | 0 | 0 | 0 | — | 3 | 3 |
| C23 Synchronisation | 0 | 0 | 0 | — | 1 | 0 |
| C24 Provenance | 0 | 0 | 0 | — | 1 | 1 |
| C25 Persistance conditionnelle | 0 | 0 | 0 | — | 4 | 2 |
| C26 Déblocage | 0 | 0 | 0 | — | 4 | 2 |
| C27 Minimalité | 0 | 0 | 0 | — | 63 | 24 |
| C28 Hiérarchie des contraintes | 0 | 0 | 0 | — | 4 | 2 |

## Jeux avec examen explicite

| Jeu | Commandes C02 | Commandes C13 | Commandes C20 |
|---|---:|---:|---:|
| LP85 | 0 | 0 | 0 |
| SMLP | 0 | 0 | 0 |
| THER | 0 | 0 | 0 |
| RECR | 0 | 12 | 0 |
| UPST | 0 | 2 | 2 |
| CATR | 0 | 1 | 1 |
| CONN | 3 | 3 | 0 |
| RLAI | 0 | 5 | 0 |
| RSRV | 0 | 5 | 0 |

Sur LP85, la comparaison de prédictions est sollicitée 105 fois, sans référence conservée sur une commande. Pour SMLP et THER aucun test distinctif ne franchit la condition observée. Les commandes portant C02 ou C20 portent aussi C13, il faut donc éviter de les compter deux fois. Les 102 autres jeux ne produisent aucune trace dans le périmètre de la sonde.

## Prochain témoin conseillé

Pour C08, comparer deux organes visuellement différents dont une action sur le premier prédit un changement du second. Tester aussi un faux voisin, une absence de changement et une ambiguïté. Pour C25, suivre le maintien puis le retrait de cet appui. Dans les deux cas, conserver la décision sans la relation en regard de la décision avec relation et rejouer le premier geste divergent.
