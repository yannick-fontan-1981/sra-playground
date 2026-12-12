# SIC · lot 4 · septième campagne d’explicabilité

**128 formulations supplémentaires sont retenues après relecture. Le panneau affiche 470 champs blancs de moins.** Le premier chiffre mesure la sélection après comparaison. Le second vient de la lecture du panneau dans Chromium avec les admissions actuelles. Les quatre jeux à examiner en premier pour l’intégration sont CN04, SC25, S5I5 et CRAF.

[Notes et prochaines actions](review.md) · [532 décisions comparées](examples.md) · [Couleurs mesurées](playground.md) · [Certificats](admissions.md) · [Journal](journal.md) · [Suivi](../progress.md) · [Remise commune](../common-integration.md)

## Ce que le lecteur peut suivre

Pour retenir un Why, la justification doit relier le geste à un besoin présent du plan. Le Check donne au lecteur une différence observable à chercher. L’Observed rapporte ce que l’image établit et ce qui reste à tester. Chaque champ peut rester hérité indépendamment des deux autres. Les [écarts de texte](examples.md) montrent l’hérité, P6 et P7 ensemble. Les quatre premiers axes de notation restent une appréciation éditoriale. Le cinquième mesure la présence de preuves aux moments décisifs.

| Champ | Proposé P6 | Proposé P7 | Réservé P7 | Texte modifié | Blanc P7 | Orange P7 |
|---|---:|---:|---:|---:|---:|---:|
| Why | 2 921 | 2 928 | 954 | 903 | 813 | 3 069 |
| Check | 3 704 | 3 734 | 148 | 155 | 1 041 | 2 841 |
| Observed | 3 009 | 3 100 | 782 | 880 | 3 | 3 879 |
| Total | 9 634 | 9 762 | 1 884 | 1 938 | 1 857 | 9 789 |

Sur 11 646 champs, la sélection passe de 82,72 % à 83,82 %. Les 1 938 modifications concernent 1 646 gestes. Les [Why de plus de 500 caractères](length.md) passent de 292 à 202. Les 1 884 réserves conservent toutes le texte hérité en orange. Les 7 905 autres champs orange sont proposés pour examen commun. Seuls 3 Observed sur 3 882 s’affichent déjà en blanc.

### Quatre décisions qui montrent les limites des preuves

- [AS66](examples/AS66.md) A30. Deux ouvertures sont visibles après Up, aux pixels (10, 36) et (22, 44). Les deux gardent leur apparence. Le passage d’une pièce reste à vérifier. A21 reste réservé car la mesure de 210 pixels et la réfutation après Down constituent deux clauses indépendantes.
- [SS02](examples/SS02.md) A94. La pièce peut rejoindre la case libre (27, 21) en laissant un bloc sur la plaque (21, 21). Le trajet restant vers (42, 42) prend treize commandes. Le maintien de l’appui explique pourquoi marcher maintenant. À A542, répéter les trois appuis avant le déplacement rend le retour plus difficile à suivre.
- [WA30](examples/WA30.md) A74–80. Les silhouettes permettent plusieurs correspondances, sans identifier le contrôle direct. L’hérité conserve cette incertitude. A612 compte neuf réceptions occupées sur treize, dont huit au repos. A613, la bordure de la pièce en ligne 6, colonne 8 passe du noir au gris foncé. Le neuvième repos est visible. Le texte hérité conserve cette preuve que la réussite seule ne fournit pas.
- [SC25](examples/SC25.md) A153. Les seize pixels changent dans une région précise. Le retour distingue cette région, la destination projetée et la marque. La progression officielle ne suffit pas à établir le contact.

## Du parcours au panneau

La [source commune](source.json) est [388cb6665077293a13a6cbaab48cc4a8b081c6d9](https://github.com/yannick-fontan-1981/sra-playground/commit/388cb6665077293a13a6cbaab48cc4a8b081c6d9). Les [dix groupes](request.json) utilisent un seul worker par jeu et commencent au niveau 1. Les 1 917 fichiers mesurés partagent une seule empreinte dans les [reçus](receipts.json). Les [archives et leurs SHA-256](artifacts.json) permettent de contrôler les sources des textes.

- [Parcours et Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495). 21 jeux, 136 niveaux et 3 882 commandes. LS20 témoin, sept niveaux et 393 commandes, est exclu des notes. Tous les budgets, préfixes, parcours et effets physiques correspondent à la référence. Les 343 tests ciblés et le contrôle TypeScript passent sur chaque groupe. Les tests répétés ne s’additionnent pas.
- Les 910 moments décisifs définis par le contrôle ont chacun les trois champs et des preuves traçables. La différence avec les 912 de P6 vient de la détection des premières formes de clause sur CN04. A71 entre dans l’échantillon et A28, A51 et A218 en sortent. Les 3 882 gestes restent tous contrôlés.
- Le contrôle ciblé porte sur 447 décisions, huit destinations de renvois, 455 visites, 1 365 champs et 1 354 images. Le contrôle intégral vérifie les couleurs, le libellé des phrases héritées et les empreintes des textes effectivement lus sur les 11 646 champs. Les 532 exemples éditoriaux réunissent les 447 décisions et les autres gestes nouvellement proposés.
- [Qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48706639467) sur [5e353484](https://github.com/yannick-fontan-1981/sra-playground/commit/5e3534843e4054b284eb31a31ec59d196cd1b598). [Archive 16484265579](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48706639467/artifacts/16484265579). Les 9 762 propositions sont reliées à leurs preuves. Les 9 634 positions P6 conservent leurs images publiques et leurs anciens paquets. La nouvelle source garde 6 961 signatures et en renouvelle 2 673. Aucun jeton n’a été installé.
- [Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722507) et [réconciliation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722507/job/149721800741). Les 30 tâches réussissent, dont 872 tests de contrat et la vérification des séries exécutées. Les [175 lignes par niveau](continuity.json) retrouvent celles de P6 sur 27 parcours, 8 551 commandes et 4 945 poursuites. Les [28 archives](continuity-artifacts.json) sont identifiées par empreinte et par groupe. Les premiers journaux débutent à 03 h 18 UTC. Le dernier contrôle de continuité finit à 03 h 40 min 27 s UTC. L’ensemble parcours et continuité dure 1 348 s au mur, avec un pic de 20 tâches simultanées.

## Synchronisation après validation

La [comparaison des références](sync.json) confirme que main 1e48ce6c03513fe87ef14be3f751fe5031a7fd01 est déjà inclus. La branche de travail compte 121 commits d’avance et aucun de retard avant cette remise documentaire. La branche d’intégration commune est incluse dans main, cinq commits derrière. Les quatre fichiers contrôlés pour les admissions sont identiques à ceux de main. Les 12 285 signatures des autres lots sont conservées. Le code exécuté est resté identique depuis le gel. Aucune fusion vers main, aucune installation de signature et aucune publication du site.

### Pourquoi 470 champs reviennent en orange

Le registre vérifie la décision complète. Sur 235 gestes, le Why change de construction. La phrase change aussi dans 212 cas. À 23 autres positions de CN04, la même phrase provient d’une construction différente. Les 235 Check associés gardent tous leur texte et leur propre clause. Le [recalcul sur les deux gels](audit-orange.mjs) retrouve leurs anciennes signatures en remettant uniquement la clause du Why précédent dans le choix capturé, hors production. La [ventilation](../common-integration.md) donne 320 champs dans CN04, 122 dans SC25, 26 dans S5I5 et 2 dans CRAF. Ces cas s’ajoutent aux 1 347 pertes antérieures, toutes encore orange.

### Reproduire les vérifications

Les matrices, les paquets et les tableaux restent dans le dépôt. Les vues, journaux et observations complètes sont dans les archives Actions. Depuis le dossier de cette campagne, lancer les commandes suivantes pour vérifier la remise ou relire trois gestes précis.

~~~sh
python3 verify.py
python3 verify.py AS66 21 30 137
python3 verify.py WA30 74 612 613
python3 signatures.py
python3 aggregate.py
~~~

Pour les contrôles complémentaires, extraire les fichiers de revue compressés des archives des [groupes 3, 6 et 7 de P6](../pass-6/artifacts.json) dans un dossier P6. Extraire ceux de la [demande 48](request-48-artifacts.json) dans un dossier D48 et ceux de la [demande 49](artifacts.json) dans D49. Les trois noms ci-dessous représentent les chemins de ces dossiers.

~~~sh
node compare-runs.mjs D48 D49
node audit-orange.mjs P6 D49
python3 verify-scenes.py D49
python3 verify-observations.py D49
~~~

Les deux contrôles de scènes rapprochent le texte de positions, de masques et de mesures publiques sur les cas documentés. Ils complètent la lecture des triplets. Les 143 [plafonds par niveau](limits.json) couvrent aussi le témoin. La plus petite marge de temps actif est de 1 506 ms à WA30 L9, avec 49 494 ms sur 51 000 ms. Les dix groupes ont duré 560 s au mur, avec un pic de dix groupes et 3 512 s cumulées, installation et contrôles compris. Les 22 parcours cumulent 1 199,047 s de temps actif. Les [reçus](receipts.json) donnent les valeurs par niveau.
