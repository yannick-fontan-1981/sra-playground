# SIC · lot 4 · quatrième campagne

[21 notes et décisions par série](review.md) · [99 comparaisons en anglais](examples.md) · [Affichage mesuré](playground.md) · [Remise commune](../common-integration.md) · [Reprise](../progress.md)

Les [neuf groupes de rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941) ont retrouvé les **21 jeux, 136 niveaux et 3 882 commandes** depuis L1 sur [`f0c2ff2bd74787ec316ee23b91af7d8ab214163e`](https://github.com/yannick-fontan-1981/sra-playground/commit/f0c2ff2bd74787ec316ee23b91af7d8ab214163e). Les commandes, les états publics avant et après, les effets physiques, les préfixes et les budgets concordent. Le registre de main n’a pas changé.

## Ce qui progresse

Les 35 attentes manquantes de SS02 se composent avant l’action. L’approche de l’objet ne prouve aucun suivi. À A8, l’observation de la case vide et du motif immobile réfute le suivi pour ce départ. À A33, le contrôle distingue l’occupation des deux marques de l’ouverture du passage. À AS66 A153, le franchissement de la pièce bleue est établi et celui de la pièce cyan reste inconnu. À LS19 A315–320, le mouvement prévu se rattache à l’expérience d’A272. La recharge prévue se distingue du manque de réserve.

| Champ | Textes modifiés | Blanc proposé avant | Blanc proposé après | Gain | Orange avant | Orange après |
|---|---:|---:|---:|---:|---:|---:|
| Why | 958 | 2 736 | 2 839 | +103 | 1 146 | 1 043 |
| Check | 139 | 3 642 | 3 684 | +42 | 240 | 198 |
| Observed | 112 | 2 889 | 2 953 | +64 | 993 | 929 |
| **Total** | **1 209** | **9 267** | **9 476** | **+209** | **2 379** | **2 170** |

Les propositions passent de **79,57 % à 81,37 %**. Les dixièmes de point sont des appréciations de travail selon le [barème existant](../../sic-choice-rationale-109/explainability-rubric.md). Les quatre premiers axes portent sur la lecture des formulations et des preuves. Le cinquième mesure la disponibilité de la composition avec preuve aux moments décisifs, repérés de nouveau selon les variantes de clauses, les entrées, les fins et les réfutations. La couverture est de 905 sur 905, contre 862 sur 871 auparavant. Le nombre de moments a changé. Ni ce taux ni la victoire ne rendent un champ admissible à eux seuls.

Les 11 646 paires sont comparées automatiquement dans l’ordre, avec la même commande et les mêmes états. Le jugement éditorial est ciblé sur les familles modifiées, les cas cités et les ruptures d’enchaînement. Les décisions conservées s’appuient aussi sur la [revue antérieure](../pass-3/review.md). Il n’y a pas eu d’étude à l’aveugle ni d’essai auprès de nouveaux joueurs. La note WA30 reste 4,2 sur un périmètre de 180 champs ciblés, contre 197 lors de la passe précédente. Sur l’ensemble du lot, 502 Why composés dépassent encore 500 caractères. La longueur est un repère de relecture, sans seuil automatique d’admission.

## Registre et affichage

Le [contrôle des deux journaux dans Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48656850666) lit les 11 646 champs de chacune des deux campagnes. Le même panneau affiche 3 674 champs blancs sur les journaux précédents et **3 045 blancs et 8 601 orange** sur la nouvelle source. Les 4 727 signatures du lot dans le registre ne correspondent pas toutes à la source actuelle. Aucune admission de production ajoutée. Les 629 retours à « Prewritten explanation » sont localisés sur six jeux, dont 323 champs au texte inchangé. La comparaison des deux versions, la couleur calculée et le libellé sont contrôlés. L’affichage du site hébergé n’a pas été modifié.

Les 3 045 champs réellement blancs figurent parmi les 9 476 propositions. **6 431 propositions** attendent donc encore une qualification sur la source commune. Les 2 170 autres champs restent sur l’hérité selon la revue. Avant publication, reprendre la [liste de réexamen](recheck.json), en commençant par WA30 et ZIPP. Le premier travail rédactionnel restant porte sur AS66, notamment les 90 essais de direction ou d’ouverture, puis sur le Why de GABA A347 et les raisons trop longues de ZIPP.

## Vérifications et durées

- Neuf groupes indépendants, une partie après l’autre dans chaque groupe et un seul travailleur par jeu. Les [reçus](receipts.json) portent la même empreinte de source. Aucun choix manquant ni renvoi futur, étranger ou introuvable. Les compteurs de preuves différents de la référence historique restent identiques à la passe 3 sur GARE (25) et PIPE (43). Les six renvois supplémentaires de LS19 sont détaillés séparément.
- Les [horaires des tâches](jobs.json) donnent 13 min 22 s du premier démarrage à la fin du dernier contrôle de groupe. Le maximum est de huit groupes simultanés, dont sept simultanément dans la fenêtre de mesure. Le cumul des neuf fenêtres, compilation et tests compris, atteint 28 min 33 s. Le moteur mesure 17 min 39 s actives cumulées. Ces durées excluent la file précédant le tout premier démarrage et les contrôles séparés ci-dessous.
- 163 tests ciblés en local et compilation TypeScript sur GitHub. Le contrôle des contrats de continuité exécute 29 séries totalisant 872 tests réussis. Les chiffres sont présentés séparément, car les périmètres se recoupent. Le [témoin LS20](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48652801121/job/149532668382) de la première série a retrouvé ses 7 niveaux et ses 393 commandes.
- L’échantillon de 347 actions distinctes donne 355 visites avec les huit renvois primaires de GRIL et PIPE. Les 1 065 lectures et 1 054 images ont été contrôlées sur le panneau du Playground. Le [détail des couleurs](playground.md) distingue ces contrôles des deux lectures exhaustives.
- Le [contrôle de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132918) réussit **30 tâches sur 30**. Le téléchargement d’une dépendance avait expiré avant le premier départ de SS02. Après relance des seules tâches en échec, le [contrôle final](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132918/job/149557218738) retrouve les 27 jeux, les 175 niveaux, les 8 551 commandes et les 4 945 poursuites. [Chaque ligne](continuity.json) concorde avec la passe précédente. Du début du premier contrôle jusqu’à la dernière réconciliation, les journaux donnent 31 min 40 s, attente et relance comprises.

## Reproduire un contrôle

Depuis la racine du dépôt, exécuter `python3 docs/diagnostics/sic-clarity-lot-4/pass-4/verify.py`. Pour relire un passage, ajouter par exemple `SS02 6 7 8 9 10`. Les [décisions](decisions.json) donnent les ajouts et les retraits par rapport aux listes précédentes. [Les changements](changes.json.gz) conservent les textes et références supplémentaires. Les fichiers `proofs-1.json` à `proofs-4.json` donnent les empreintes successives des lignes natives, 64 caractères par geste. Les journaux volumineux restent dans les artefacts GitHub. Les [premiers contrôles](series.md) et leur résolution sont conservés.

[État de la branche](sync.json) · [Actions du lot](https://github.com/yannick-fontan-1981/sra-playground/commits/codex/sic-clarity-lot-4) · [Détails des passages](actors.md) · [Rotations et réglages](rotation.md) · [Transferts et séquences](transfers.md)
