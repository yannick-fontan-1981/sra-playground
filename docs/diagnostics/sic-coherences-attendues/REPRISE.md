# Reprise · BCA-01

**Série 1 poussée avec ce point de reprise · 2/23.** Les quatre références correspondent au cadrage. Départ vérifié `0c2634a4804f5fb460378167a07a6fa9df6dd436`. Les quatre commandes ci-dessous passent, dont les six tests. Les deux blobs PRSM de [sources.json](sources.json) et les deux clics du reçu natif ont été vérifiés. Le préfixe de 555 gestes a la même empreinte que celle référencée dans G03. [Fiches](lot-01/fiches.jsonl).

Avant A59, la comparaison des deux sources manque dans le résumé. Avant A124, l'admission des signes comme commandes candidates est inconnue. Deux possibilités physiques établies hors agent, aucune attribution causale. Point vérifié `faa5c1fa1d2f88913db60f6ce209d9ec4aadcb9f`.

**Série 2 · 21/23.** R11 a été examiné en commençant par ZIPP, WA30 et RECR. Contrôles sur le corpus d’explicabilité F, les sept tables G01 et les 16 reçus natifs à `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Les 19 commandes, témoins et gestes suivants sont rapprochés, avec huit couvertures, neuf immobilités, un déplacement hors marque et un retour illisible. Aucun crédit immédiat. La couverture du point par une boîte diffère de l’égalité des centres dans trois témoins. Tête vérifiée avant recoupement de l’index F complet, `0bc5d065`. Le contrôle documentaire lit les trois objets figés et les reçus, sans moteur. [Run documentaire 48900020573](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48900020573) réussi sur `e23a8f8fdfefc3ab0fde2c89f8a33ce54fb74ab9`. Deux citations de la paire de vues et trois rappels différés du retour seul. Pour les quatorze autres, pas de citation de ces formes dans l’index. L’utilisation causale reste indéterminée.

**Série 3 · 23/23.** CONN D63 et SYME D78 relus au moteur V8 `8ce7ee3563fa1d5eca1639c6ad03975cfc962460`. Une continuation locale confirmée et une réparation sans prédiction vérifiée. Les coordonnées de F sont conservées uniquement dans le contraste. Les 23 identifiants sont présents une fois. Tête vérifiée `c8029fb5b85e261c183368c657a589642a077409`. Contrôle de sortie lancé avec ce point de reprise, incluant 18 tests du pilote et la comparaison des 19 relevés aux archives. [24 tests réussis](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48900748339) sur `b0c5b39d0abc0acfedca6becf68740028f857e5c`. [Contrôle étendu réussi](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48901035392) sur `489efcc24dfbe19c9bd563b3e76b5e0fc95cece8`. Les contrastes, le préfixe PRSM, les reçus F de CONN et SYME et la file des 109 jeux ont été recoupés. [Bilan et reproduction](lot-01/BILAN.md). Le workflow temporaire est retiré. Prochaine étape, BCA-02. Aucune campagne ni promotion.

| Référence Git | Valeur au cadrage |
| --- | --- |
| Branche de travail | `docs/sic-coherences-attendues-20261211` |
| Cadrage initial | [3ffa57f0](https://github.com/yannick-fontan-1981/sra-playground/commit/3ffa57f04edfd767c9b51b9aadaaec1e572bd8c2) suivi du lecteur, des deux index et de cette reprise |
| Base documentaire | `docs/sic-generalisation-composition-20261209` à `d464a323f17021ce858ffd580c3ac81c97369859` |
| main observé | `e11361eafc109901e2beeaf1a0eb017d51dd500e` |
| Branche EBG séparée | `experiment/sic-ebg-production-20261211` à `570782c5565e378f6a0aee64ab37cfde18664612` |

Vérifier les têtes distantes avant d’écrire. Conserver [les références des sessions](sources.json) même si main évolue. La branche BCA descend de la branche documentaire afin de conserver les dossiers G01, G02, G03 et EBG. La publication privée 385 désigne l’observation historique de PRSM. Les travaux de préparation sont documentaires.

## Premières commandes

Depuis `docs/diagnostics/sic-coherences-attendues/` avec Python 3.10+.

```sh
python3 -B catalogue.py
python3 -B -m unittest -v test_catalogue
python3 -B catalogue.py --pilote
python3 -B catalogue.py --jeu WA30
```

Les six tests contrôlent notamment le périmètre des jeux, la séparation des sessions et le rejet d’une source altérée. Une lecture par fichiers GitHub suffit si le dépôt complet est trop volumineux. Pour reconstruire le dossier minimal, conserver le chemin relatif des sept CSV de `../sic-generalisation/G01/` énumérés dans [sources.json](sources.json). Vérifier leurs empreintes avant l’analyse. Aucun téléchargement de campagne complète n’est nécessaire au démarrage.

## Les trois séries du pilote

1. **Prismes, deux décisions externes.** Lire le [bilan des 494 actions](https://github.com/yannick-fontan-1981/sra-playground/blob/3566c780b87ca124dc45dcc6c3d876d4cff6672d/docs/diagnostics/prismes-playground/BILAN.md), les [extraits du site](https://github.com/yannick-fontan-1981/sra-playground/blob/3566c780b87ca124dc45dcc6c3d876d4cff6672d/docs/diagnostics/prismes-playground/site-sic.json) et, en appui distinct, la [trace native de 555 actions](https://github.com/yannick-fontan-1981/sra-playground/blob/3566c780b87ca124dc45dcc6c3d876d4cff6672d/docs/diagnostics/prismes-playground/sic-integration.json). Comparer A25 à A59, puis l’ouverture A123 à la décision A124. La trace de 589 actions appartient au navigateur de CI. Aucun crédit manuel dans SIC. Consulter [G03/PRSM](../sic-generalisation/G03/PRSM.md) pour les contre-épreuves. Séparer l’acquisition de l’information manquante et la mise à profit de la réponse disponible.
2. **R11, 19 tests sur 16 jeux de F.** Commencer par [les trois cas commentés](PROTOCOLE.md), puis poursuivre toutes les lignes de [indices.csv](../sic-generalisation/G01/indices.csv). Examiner l’obligation, le témoin cité et le geste du test avec le [guide de provenance](../sic-generalisation/G01/INDICES.md). Les quatre catégories de retours historiques sont un contrôle de lecture. Apporter une explication rivale et localiser les preuves d’utilisation ou leurs limites pour chaque situation.
3. **CONN et SYME, deux situations V8.** Retrouver D63 et D78 dans [les démarches](../sic-generalisation/G01/demarches.csv), [la comparaison](../sic-generalisation/G01/comparaison.csv) et [les variations proposées](../sic-generalisation/G01/epreuves.csv). Chercher si une même attente de complétion peut s’appliquer et dans quelle situation la répétition et la symétrie commanderaient deux valeurs différentes. Les variations imaginées restent hors des résultats historiques.

Les 23 situations touchent 18 identifiants du corpus des 109 jeux, plus PRSM. Les deux gestes V8 ne sont pas des gestes supplémentaires de F. Les colonnes vides de [corpus-109.csv](corpus-109.csv) signalent l’absence d’entrée dans les extraits correspondants.

## Livrables et contrôle de sortie

- `lot-01/fiches.jsonl` suit le [modèle](PROTOCOLE.md). Une ligne par clé de [pilote.csv](pilote.csv), avec références, portée et limites. Garder l’ordre des actions de chaque session et utiliser des références explicites pour les actions antérieures.
- `lot-01/verifier.py` contrôle la couverture exacte, les doublons, les sources, l’antériorité des témoins, les incompatibilités de sessions et les inconnues justifiées. Ajouter des tests négatifs, notamment la confusion d’une perte de suivi avec une contradiction et celle du clic V8 avec le clic F.
- `lot-01/BILAN.md` compare les attentes formulées avant la décision dans les archives et celles reconstruites par l’analyste. Distinguer relation compatible, contredite et indéterminée, puis formalisation et exploitation observables. Préciser si le répertoire apporte une hypothèse discriminante supplémentaire par rapport aux règles R04, R11 et R17. Documenter aussi une conclusion négative. Retenir un seul prochain essai avec un résultat qui ferait réviser le diagnostic.
- Actualiser ce fichier après chaque série avec les contrôles, la dernière source vérifiée et la suite. Pousser les points de reprise sur la branche BCA. Les séries 2 et 3 peuvent se poursuivre même si une preuve manque à la première. Une projection rétrospective ne qualifie aucune capacité générale.

## Prompt de démarrage

```text
SRA — Bibliothèque de cohérences attendues — BCA-01

Reprends yannick-fontan-1981/sra-playground sur la branche
docs/sic-coherences-attendues-20261211.
Vérifie sa tête distante, main et la branche documentaire G03.
Lis AGENTS.md puis, dans docs/diagnostics/sic-coherences-attendues/,
REPRISE.md, README.md et PROTOCOLE.md. Réutilise les sources figées
et lance les contrôles indiqués dans REPRISE.md.

Exécute et termine le pilote rétrospectif BCA-01.
Commence par Prismes avant A59 puis avant A124. Examine ensuite
les 19 tests R11, en commençant par ZIPP, WA30 et RECR.
Termine par CONN D63 et SYME D78. Conserve les sessions séparées.

Pour chaque décision, distingue l’indice public, la relation attendue,
une hypothèse rivale, le test qui les départage, le retour réel
et son utilisation par SIC. Cherche ce qui est déjà formalisé et ce
qui reste implicite. Documente les inconnues sans les combler.

Produis les 23 fiches, leur vérificateur et le bilan prévus dans
REPRISE.md. Propose un seul essai discriminant et précise ce qui
ferait changer le diagnostic. Ne modifie ni SIC ni les qualifications.
Aucun rejeu de campagne, fusion ou déploiement pour ce lot.

Pousse un point de reprise après chaque série et avant tout contrôle
long. Termine par le SHA vérifié, les liens GitHub et le verdict bref.
```
