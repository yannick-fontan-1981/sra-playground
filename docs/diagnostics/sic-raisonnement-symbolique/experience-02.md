# Expérience 02 · Passage au moteur SIC ordinaire

Le candidat `eddc181e8` obtient trois crédits successifs sur SS11 en 63, 29 et 17 commandes dans le contrôle de continuité natif. Le moteur garde la mémoire du niveau précédent. Le scénario ne contient aucune séquence de solution. Il n’importe aucun module expérimental IV‑07.

| Niveau | Crédit cumulé | Gestes | Décisions | Gestes poursuivis dans une série | Plus longue série |
| --- | ---: | ---: | ---: | ---: | ---: |
| L1 | 1 | 63 | 25 | 38 | 9 |
| L2 | 2 | 29 | 17 | 12 | 6 |
| L3 | 3 | 17 | 10 | 7 | 4 |

**Ce qui change.** Après l’ouverture puis la fermeture d’un passage et le constat d’une traversée impossible, SIC conserve cette difficulté. Quand un acteur a déjà atteint séparément les deux destinations, le moteur privilégie un contact accessible avec une charge. Il observe que l’acteur arrive sur le motif et que ce motif reprend exactement sa place. Il vérifie le reste de la grille avant de retenir la permutation. Dans ce parcours, cette preuve est acquise au geste 36, contre 53 au laboratoire. La première proposition de L2 et celle de L3 citent toutes deux le retour de L1 à la révision 37.

**Contre-épreuve.** En exigeant un déplacement de plus d’une case pour l’induction, le premier prototype natif a mis 93 gestes au L1. Accepter aussi un échange au contact quand les deux extrémités et le reste de la grille concordent donne 63 gestes. Les deux prototypes retrouvent ensuite 29 et 17 gestes. Le [banc antérieur](experience-01.md) reste archivé à la révision `8d74c1d13`, avant l’intégration native. Y exécuter les comparaisons historiques sur ce commit.

**Limites.** Le modèle projette des hypothèses de portée, de poussée, de formation d’appui et de précaution vis-à-vis d’un motif distinct. L’induction autonome de ces hypothèses et un transfert sur des mondes inédits restent à établir. Le contrôle natif vérifie les positions des deux acteurs et le noyau des charges, les changements du motif distinct et l’apparition des nouvelles surfaces. Il suspend la projection en cas de désaccord. Les compteurs de continuité mesurent les séries exécutées. Aucun décompte de phrases véritablement composées ne se déduit de ces résultats.

**SS10.** Sur la base `03d5efe2`, le prolongement du banc historique reproduit les cinq crédits en 307 gestes. Il s’arrête au L6 après 113 gestes supplémentaires sans sixième crédit. Empreinte de la trajectoire prolongée `0bd0badc565258f321429c4b0941ab467e9490d074b472bdccba24f9ba85d65a`. Le contrôle protégé des cinq premiers niveaux demeure inchangé.

## Reproduire le contrôle SS11

Depuis la racine avec Node 24, définir les variables d’environnement `SIC_STUDY_CONTINUITY=1`, `SIC_STUDY_WORKERS=1` et `SIC_STUDY_SOLVER=sic`. Exécuter ensuite les deux commandes suivantes.

```sh
node scripts/compare-source100.mjs . . ss11.jsonl SS11 1 3 240
node --input-type=module -e "import {checkRun} from './scripts/verify-sic-continuity.mjs'; import {readFileSync} from 'node:fs'; console.log(checkRun(JSON.parse(readFileSync('ss11.jsonl'))))"
```

Pour contrôler une version compilée et servie sur le port 4173 avec Playwright et Chromium, utiliser le [vérificateur d’interface](verify-browser.py).

```sh
python -B docs/diagnostics/sic-raisonnement-symbolique/verify-browser.py 'http://127.0.0.1:4173/?game=SS11&runThrough=3#playground'
```

Le contrôle sur Chromium 158.0.8127.108 a affiché trois crédits aux gestes 63, 92 et 109, puis le L4. Il a comparé les 109 commandes et empreintes des transitions à celles de la session native. Le compteur de séries closes indique 52. Version locale du moteur eddc181e8 avec la même base de code de jeu. Ce relevé est distinct de la vérification hébergée.
