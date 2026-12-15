# RS-06K · Relier le classement à la commande exécutée

[Protocole](PROTOCOLE.md) · [Sept parcours](results.json) · [Vérification](verify.mjs) · [Tests des preuves](../../../../tests/sic-relation-impact.test.ts)

**42 crédits en 498 gestes sur sept jeux depuis L1.** Les sept empreintes de commandes et de retours restent identiques à P. Le bilan unifié retrouve 19 choix locaux dont le retrait change le classement et 84 commandes partagées sans comparaison par retrait dans cette mesure.

| Jeu | Gestes | Commandes attribuées | Choix changés au retrait | Conditions observées |
|---|---:|---:|---:|---|
| ONDE | 32 | 1 | 1 | C08, C13, C25 |
| CONN | 45 | 3 | 3 | C02, C13 |
| UPST | 71 | 2 | 2 | C13, C20 |
| RECR | 53 | 12 | 12 | C13 |
| CATR | 119 | 1 | 1 | C13, C20 |
| COMB | 85 | 79 | Non mesuré | Sept conditions partagées |
| TEQU | 93 | 5 | Non mesuré | Sept conditions partagées |

Le [rapport commun](../../../../src/sic/relation-impact.ts) est accessible par `inspectRelations().impact`. Chacune des 28 lignes sépare lecture positive, proposition, commande exécutée, comparaison et différence locale. Les totaux de commandes distinctes se lisent au niveau du rapport. Les anciennes mesures de `counts` et `receipts` gardent leur périmètre de sept prédicats. Le bilan ne recense pas encore tous les lecteurs du moteur. Un zéro ne suffit pas à déclarer une règle inactive.

## Deux exemples de filiation entre niveaux

Sur ONDE, le clic du geste 7 coïncide avec le crédit de L1. La persistance du rôle est reconnue deux fois sur L2. Le mouvement du cadre au geste 10 fournit la deuxième preuve. Au geste 11, le classement compare 29 essais. Retirer C08, C13 ou C25 remplace (47, 1) par (45, 35). Le geste émis termine L2. Les trois conditions contribuent à une seule commande.

Sur RECR, un premier relevé retrouve neuf décisions sur douze. Trois commandes dépendent d’un effet antérieur à la commande gagnante. L’essai du geste 2 en L1 est réutilisé au geste 5 en L2. Le geste 29 en L5 sert aux gestes 40 et 43 en L6. La [mémoire des preuves](../../../../src/sic/inner-voice-proofs.ts) rattache ces contrôles à leur producteur uniquement si la mémoire fonctionnelle conserve le même effet confirmé, les deux références et la même commande. Les autres lectures ne peuvent pas emprunter ces preuves. Une rupture de continuité retire la filiation.

## Portée des comparaisons

Le [classement](../../../../src/sic/input-trial-evidence.ts) retire les lecteurs qui exigent la condition examinée et consulte les autres lecteurs admissibles sur les mêmes commandes, puis la proposition des pairs ou l’ordre initial. Une alternative choisissant la même commande donne une comparaison neutre. Une décision dont la preuve manque reste hors des commandes attribuées. Le contrôle vérifie le geste réellement émis et le retour reçu. La différence locale ne mesure pas un gain de niveau, ni l’effet du retrait dans toute la politique.

Les 19 changements correspondent aux retraits historiques des cinq premiers jeux. Les trois autres cas historiques concernaient des refus sur LP85. Le parcours a changé depuis G. Ils ne sont pas reportés sur la version actuelle.

## Reproduire

Utiliser Node 24 depuis la racine avec SIC_REPLAY_REFERENCES sur `docs/architecture/sic-replay-reference-levels-20261126.json`. Le relevé initial de `cfa68657d` utilise `node scripts/check-sic-chronological.mjs ONDE,CONN,UPST,RECR,CATR,COMB,TEQU auto <initial> 1 sic active`. Le correctif de filiation a été testé sur le seul cas en écart avec `node scripts/check-sic-chronological.mjs RECR auto <corrigé> 1 sic active`. Passer les deux journaux à `verify.mjs` dans cet ordre. Le vérificateur rapproche les trajectoires de P et les classements de I. Cette série ciblée réutilise les six autres résultats et ne remplace pas une campagne complète sur une révision figée.
