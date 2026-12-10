# Annexes de l’analyse 01

Ces annexes accompagnent [ANALYSE-01.md](../ANALYSE-01.md). Elles conservent les lectures détaillées, les résultats structurés et les scripts de la séance. Elles ne constituent pas une modification du moteur ni une nouvelle suite de qualification de transfert.

## Lecture

- [Portée et expérimentation : DICO–LP85](portee/REPORT.md).
- [Contraintes : FT09 L6–LOGI L5](contraintes/ft09-logi-initial-analysis.md).
- [Maintien : SPOR–UPST et M0R0–ESCT](maintien/workflow-pair-analysis.md).

Les manifestes de chaque lot donnent les sources utilisées. Le [manifeste de livraison](../MANIFESTE-ANALYSE-01.json) donne les empreintes des fichiers livrés. Les SHA C, F et G désignent des preuves historiques distinctes ; le SHA du rapport n’est pas celui d’un nouveau parcours.

## Reproduction : préparation explicite des entrées

Les scripts de séance opèrent sur un répertoire de sources et de preuves matérialisées aux SHA indiqués. Ils ne doivent pas être lancés aveuglément contre la tête courante du dépôt. Node 24 a été utilisé ; Python 3 est nécessaire à la reconstruction analytique LOGI. Les fichiers source déjà présents dans Git ne sont pas recopiés dans le rapport.

Préparer un répertoire de travail distinct, avec les fichiers du dépôt à **6f7c4cda8648ab2e91ac9b6a4273764de80da0fc**. Copier les scripts dans ce répertoire ou créer à côté d’eux les chemins relatifs décrits ci-dessous. Les manifests doivent permettre de vérifier les blobs avant de comparer les résultats. La reproduction n’exige aucune ouverture des jeux réservés.

### Portée

Suivre la section « Livrables et reproduction » du rapport portée. Son script accepte explicitement le chemin de la fixture, le cache de sources et le répertoire de sortie. Le cache suit source-manifest.json : les deux producteurs historiques C sont sous source-c/, les dépendances communes et autres pièces selon leur chemin enregistré. La fixture est tests/fixtures/sic-scope-choice-public.json.gz lue au SHA d’analyse ; elle porte elle-même la provenance C.

Commande de séance : node --disable-warning=ExperimentalWarning analyze.mjs CHEMIN_FIXTURE CHEMIN_CACHE CHEMIN_SORTIE.

Le manifeste doit rester près du script. Les champs de complément issus du reçu F ou du corpus C ne doivent pas être présentés comme produits par le seul replay des pré-décisions. completion-evidence.json est une extraction distincte.

### Contraintes

Conserver les trois scripts et analysis-evidence.json. À côté des scripts, fournir :

- src/ et les dépendances TypeScript du dépôt au SHA d’analyse ;
- ft09-public-returns.b64 : encodage base64 du fichier tests/fixtures/sic-ft09-public-returns.json.gz ;
- ft09-g-editorial-source-proof.json : décompression de docs/diagnostics/sic-choice-rationale-109/ft09-g-editorial-source-proof.json.gz ;
- game-source/custom_games/ : contenu de public/python/custom-games.zip au même SHA, pour le moteur logic_circuit.py et ses niveaux.

Les six images LOGI reconstruites sont déjà conservées dans logi-l5-source-fixtures.json avec leur statut d’entrée préparée par l’analyste. measure-logi-l5.py permet de les reconstruire depuis le moteur de développement. check-logi-l5.ts utilise leurs pixels pour interroger le code courant. check-ft09-l6.ts utilise les retours conservés et les faits de la preuve G.

Commandes exécutées : python measure-logi-l5.py ; node check-logi-l5.ts ; node check-ft09-l6.ts. Les cinq tests ciblés ont été exécutés dans les sources préparées avec node --test tests/sic-logic-terminals.test.ts tests/sic-binary-field-effects.test.ts.

La vérité des portes LOGI issue du moteur est une connaissance de l’analyste. Elle ne doit pas être fournie à SIC dans une évaluation indépendante.

### Maintien

Le script probe-temporal-guards.mjs attend à côté de lui :

- src/sic/pressure-coupled-route.ts et src/sic/observed-route-intervention.ts au SHA d’analyse ;
- docs/diagnostics/sic-choice-rationale-109/esct-g-editorial-source-proof.json, obtenu par décompression du fichier .json.gz correspondant au même SHA.

Commande exécutée : node probe-temporal-guards.mjs.

Il extrait des fonctions locales et applique quatre sondes abstraites de pression et quatre sondes sur faits ESCT conservés ou modifiés pour le contrôle de garde. Les résultats sont dans temporal-guard-probe-results.json. Aucun moteur de jeu n’est lancé par ce script.

## Ce qui n’est pas couvert

Les vérifications ne reproduisent pas l’arbitre complet, les animations absentes des fixtures, la perception de nouveaux rendus ou un transfert sur des jeux inédits. Aucun résultat du rapport ne vaut qualification de ces capacités. Avant toute modification opérationnelle, reprendre le scénario natif, les contrats de régression et les règles AGENTS.md applicables.

