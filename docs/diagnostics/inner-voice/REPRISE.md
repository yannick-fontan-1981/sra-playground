# Reprendre Inner Voice · IV-04

[Dépôt et branche](https://github.com/yannick-fontan-1981/sra-playground/tree/docs/inner-voice-20261211/docs/diagnostics/inner-voice) · [Bilan IV-03](iv03/README.md) · [Prompt à copier](PROMPT-IV-04.md) · [Reprise antérieure](https://github.com/yannick-fontan-1981/sra-playground/blob/a8e59cd72aac0dfb507f1daad1e03ce847501caa/docs/diagnostics/inner-voice/REPRISE.md)

## Source et portée

Branche `docs/inner-voice-20261211`. Base expérimentale `a8e59cd72aac0dfb507f1daad1e03ce847501caa`. Le moteur de la branche correspond à la base de développement IV-02. L’arbre `src` est `41a71bfb00c4d218c3ac9ca35a3ddab698ceb30a`. Le dernier main relevé, `0831c47de2efed3467355569a24bf52a3ac141e9`, contient le lot 4. Son arbre `src` est `53708da3965314c9ab0c16b50d8565cbefa92768`, avec 81 chemins différents. Les fichiers du runtime V6, de la mesure, de l’assemblage et de la composition d’acteurs coïncident. La projection du résumé et les admissions ont évolué. Avant d’attribuer des résultats à une autre base, vérifier les références, les voies et les textes sur cette base.

| Dépôt GitHub | Contenu vérifié |
| --- | --- |
| `1c03e593` | Contrôleur et contrôles négatifs |
| `b67ccc4a` | Adaptateur et collecte SS10 |
| `d807d1d9` | LIFE et témoins V6 |
| `64dd7fa1` | SS11, chronologie et intervention |
| `6a0f30fc` | SS10, réparation et archive SS11 L2 |
| `cd8f7318` | Prismes, sept sessions du moteur complet |
| `bfaa77fb5af112e25f7089b271d05132657c07c2` | Relecture et préparation de la transformation |

Le tout reste sous `docs/diagnostics/inner-voice/`. Aucune intégration sur main et aucune publication de ce chantier. La v388 mentionnée dans les documents historiques situe une expérience BCA antérieure. Elle ne renseigne pas sur la version actuelle. Préserver la cible et les variantes indépendantes de BCA hors des exemples d’Inner Voice. Les branches G et EBG restent séparées.

## Contrôles depuis la racine, Node 24

Conserver les trois contrôles originaux et leurs preuves. Les cinq commandes suivantes relisent les contrôles et les projections IV-03. Le contrôle Chromium utilise Playwright Python et, si nécessaire, la variable CHROMIUM_PATH avec le chemin de l’exécutable.

```bash
D=docs/diagnostics/inner-voice
node "$D/test.mjs"
node "$D/lecture.mjs"
node "$D/temoins.mjs"
node "$D/iv03/common.test.mjs"
node "$D/iv03/prsm-test.mjs"
node "$D/iv03/ss10.mjs"
node "$D/iv03/transversal.mjs"
node "$D/iv03/lecture.mjs"
python3 -B "$D/iv03/test-lecture.py"
```

Pour reproduire les comparaisons natives, lancer en série dans des processus distincts. Le contrôle LIFE utilise également Python 3. Les durées murales restent indicatives. Réutiliser les reçus avant tout nouveau calcul. Ne pas réécrire les preuves de la base antérieure lors d’une qualification de main.

```bash
D=docs/diagnostics/inner-voice/iv03
node --max-old-space-size=320 "$D/ss11.mjs"
node "$D/prsm-test.mjs" --replay
node --max-old-space-size=512 "$D/life.mjs"
node "$D/ss10.mjs" --native
```

## Prochaine étape

Suivre [PROMPT-IV-04](PROMPT-IV-04.md). Priorité au résumé ordinaire de SS11 avant A36 et A54. L’explication du geste immédiat ne nomme pas encore l’essai final déjà décidé. Préserver les commandes en observation et séparer les conclusions des expériences d’intervention. Ne donner aucune autorité supplémentaire à la voix lors du branchement du panneau.
