# Reprise · BCA-02 · Inventaire des 109 jeux

**BCA-01 est terminé, 23/23.** [Bilan scientifique et essai retenu](lot-01/BILAN.md) · [Fiches](lot-01/fiches.jsonl) · [Ordre des 109 jeux](lot-02/ordre-109.csv) · [Protocole](PROTOCOLE.md)

Le [bilan vérifié](https://github.com/yannick-fontan-1981/sra-playground/commit/4f6bb29daba9e25ca3821850fba9373823404adf) et les [contrôles de sortie](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48901035392) précèdent cette reprise. Les scripts, les données et la file de BCA-02 sont ceux du contrôle étendu `489efcc24dfbe19c9bd563b3e76b5e0fc95cece8`. Pour connaître la tête de reprise exacte, vérifier la référence distante de la branche de travail. **Aucun jeu n’est encore inventorié intégralement par BCA-02.**

| Référence Git | Valeur au cadrage |
| --- | --- |
| Branche de travail | `docs/sic-coherences-attendues-20261211` |
| Cadrage initial | [3ffa57f0](https://github.com/yannick-fontan-1981/sra-playground/commit/3ffa57f04edfd767c9b51b9aadaaec1e572bd8c2) suivi du lecteur, des deux index et de cette reprise |
| Base documentaire | `docs/sic-generalisation-composition-20261209` à `d464a323f17021ce858ffd580c3ac81c97369859` |
| main observé | `e11361eafc109901e2beeaf1a0eb017d51dd500e` |
| Branche EBG séparée | `experiment/sic-ebg-production-20261211` à `570782c5565e378f6a0aee64ab37cfde18664612` |

Vérifier les têtes distantes avant d’écrire. Conserver [les références des sessions](sources.json) même si main évolue. La branche BCA descend de la branche documentaire afin de conserver les dossiers G01, G02, G03 et EBG. La version privée 385 désigne uniquement l’observation historique de PRSM.

## Contrôles de reprise

Depuis `docs/diagnostics/sic-coherences-attendues/`, avec Python 3.10 ou ultérieur.

```sh
python3 -B catalogue.py
python3 -B -m unittest -v test_catalogue
python3 -B catalogue.py --pilote
python3 -B catalogue.py --jeu WA30
python3 -B lot-01/verifier.py
(cd lot-01 && python3 -B -m unittest -v test_verifier)
```

Attendus, 109 jeux F, 19 768 gestes, 23 fiches, six tests de catalogue et dix-huit du pilote. Les scripts contrôlent les sept tables G01, les index et le préfixe de [G03](../sic-generalisation/G03/PRSM-clics.json). Les deux contrôles supplémentaires sur archives sont reproductibles depuis [le bilan](lot-01/BILAN.md#reproduction). Réutiliser leurs résultats tant que les objets restent identiques.

## Première série à instruire

Prendre les trois parcours les plus courts des 35 jeux qui n’ont ni démarche indexée ni test R11 dans ces extraits. Ce tri donne trois niveaux de disponibilité du critère. Il ne sélectionne pas les cas selon leur résultat.

| Jeu | Niveaux | Gestes F | Sans identifiant de critère | Extraits détaillés |
| --- | ---: | ---: | ---: | ---: |
| AMZE | 6 | 34 | 0 | 5 |
| GORI | 6 | 46 | 32 | 5 |
| MOTO | 6 | 57 | 57 | 3 |
| Total | 18 | 137 | 89 | 13 |

Le [groupe 1](lot-02/ordre-109.csv) réunit 35 jeux, 237 niveaux et 8 298 gestes dont 197 sans identifiant de critère. Le groupe 2 contient les 74 autres jeux. Sur l’ensemble, 708 niveaux et 636 gestes sans identifiant. L’ordre proposé trie chaque groupe par nombre de gestes puis par jeu. Les extraits disponibles sont comptés à part et ne garantissent aucune explication complète.

1. **Rapprocher les pièces.** Les [archives au SHA figé](https://github.com/yannick-fontan-1981/sra-playground/tree/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-choice-rationale-109) sont distinctes de l’arbre BCA. Réutiliser [sources.json](sources.json), [les empreintes de G01](../sic-generalisation/G01/mesures.json) et [les contrôles de lecture](lot-01/citations.py). Le rapport donne les totaux, la projection indexe les opérations, le corpus contient les extraits et les reçus donnent les effets. Utiliser les fonctions `games`, `operations` et, sans récupération, `receipt` de [inventaire.py](../sic-generalisation/G01/inventaire.py). Lire uniquement les reçus nécessaires à la série.
2. **Dénombrer sans confondre.** Clé de travail, version, session, jeu, type d’opération et séquence globale. Garder le niveau avant décision. Les cinq récupérations, SS01, SS04, SS08 et deux dans SS09, exigent un alignement séparé des commandes. Aucun décalage supposé. Pour ESCT, FT09 et SPOR, `clean_local_native_replay` ne remplace jamais un reçu du run. Conserver les sources locales en parallèle.
3. **Chercher les occasions.** Examiner les retours sans effet, les conflits, les reprises, les premiers gestes après changement de niveau et la première utilisation d’une acquisition. Une action sans critère peut porter une attente. Décrire les indices antérieurs, au moins une rivale, l’épreuve qui distinguerait les lectures, le cas illisible et la condition d’abandon. Laisser les cas sans attente défendable dans le décompte. Conserver les numéros de gestes déjà couverts par le pilote sans les additionner.
4. **Publier la couverture réelle.** Par série dans `lot-02/`, conserver un registre des plages examinées et exclues, les identifiants des fiches, leurs preuves et les raisons d’indétermination. Distinguer opérations indexées, gestes lus, prédictions présentes avant le geste, propositions d’analyste et usages ultérieurs constatés. Contrôler l’unicité des clés, les chevauchements et la réconciliation des effectifs. Mettre à jour cette reprise et pousser après chaque série et avant tout contrôle long.

La paire Prismes reste le seul essai prévu après l’inventaire. Les pistes sur la transformation des commandes et l’identité des sources orientent la lecture rétrospective. Les qualifications restent inchangées.

## Journal BCA-01

**Série 1 poussée avec ce point de reprise · 2/23.** Les quatre références correspondent au cadrage. Départ vérifié `0c2634a4804f5fb460378167a07a6fa9df6dd436`. Les quatre commandes ci-dessous passent, dont les six tests. Les deux blobs PRSM de [sources.json](sources.json) et les deux clics du reçu natif ont été vérifiés. Le préfixe de 555 gestes a la même empreinte que celle référencée dans G03. [Fiches](lot-01/fiches.jsonl).

Avant A59, la comparaison des deux sources manque dans le résumé. Avant A124, l'admission des signes comme commandes candidates est inconnue. Deux possibilités physiques établies hors agent, aucune attribution causale. Point vérifié `faa5c1fa1d2f88913db60f6ce209d9ec4aadcb9f`.

**Série 2 · 21/23.** R11 a été examiné en commençant par ZIPP, WA30 et RECR. Contrôles sur le corpus d’explicabilité F, les sept tables G01 et les 16 reçus natifs à `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Les 19 commandes, témoins et gestes suivants sont rapprochés, avec huit couvertures, neuf immobilités, un déplacement hors marque et un retour illisible. Aucun crédit immédiat. La couverture du point par une boîte diffère de l’égalité des centres dans trois témoins. Tête vérifiée avant recoupement de l’index F complet, `0bc5d065`. Le contrôle documentaire lit les trois objets figés et les reçus, sans moteur. [Run documentaire 48900020573](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48900020573) réussi sur `e23a8f8fdfefc3ab0fde2c89f8a33ce54fb74ab9`. Deux citations de la paire de vues et trois rappels différés du retour seul. Pour les quatorze autres, pas de citation de ces formes dans l’index. L’utilisation causale reste indéterminée.

**Série 3 · 23/23.** CONN D63 et SYME D78 relus au moteur V8 `8ce7ee3563fa1d5eca1639c6ad03975cfc962460`. Une continuation locale confirmée et une réparation sans prédiction vérifiée. Les coordonnées de F sont conservées uniquement dans le contraste. Les 23 identifiants sont présents une fois. Tête vérifiée `c8029fb5b85e261c183368c657a589642a077409`. [24 tests réussis](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48900748339) sur `b0c5b39d0abc0acfedca6becf68740028f857e5c`. [Contrôle étendu réussi](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48901035392) sur `489efcc24dfbe19c9bd563b3e76b5e0fc95cece8`. Les contrastes, le préfixe PRSM, les reçus F de CONN et SYME et la file des 109 jeux ont été recoupés. [Bilan et reproduction](lot-01/BILAN.md). Le workflow temporaire est retiré. Prochaine étape, BCA-02. Aucune campagne ni promotion.

## Prompt de reprise

```text
SRA — Bibliothèque de cohérences attendues — BCA-02

Reprends yannick-fontan-1981/sra-playground sur
docs/sic-coherences-attendues-20261211.
Vérifie la tête distante, main, la base documentaire G03 et EBG.
Lis AGENTS.md, puis REPRISE.md, README.md, PROTOCOLE.md, familles.csv
et lot-01/BILAN.md dans docs/diagnostics/sic-coherences-attendues/.
Exécute les contrôles de reprise. Réutilise le run 48901035392.

Commence l’inventaire des 109 jeux de F avec lot-02/ordre-109.csv.
Traite d’abord AMZE, GORI et MOTO, puis poursuis par petites séries
les 35 jeux du premier groupe avant les 74 autres.
Pour chaque jeu, publie les sessions, niveaux et gestes réellement
examinés, les fiches étayées, les exclusions et les inconnues.
Sépare les récupérations et les exécutions locales du run F.
Cherche les attentes implicites dans les échecs comme dans les succès,
y compris hors des 14 familles. Distingue identité de la source,
rôle de la commande et usage du retour. Une citation ne suffit pas
à établir une dépendance causale.

Préserve les 23 fiches, les qualifications G01–G03, EBG et SIC.
Aucune campagne complète, fusion, publication ou exécution de la
paire Prismes. Mets à jour REPRISE.md et pousse après chaque série
et avant tout contrôle long. Termine par le SHA vérifié, la couverture
réelle, les découvertes et la suite.
```
