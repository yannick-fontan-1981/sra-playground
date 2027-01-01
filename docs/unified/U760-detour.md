# U760b · Éviter un retour supposé quand une autre suite satisfait le même but

[Gel U760a](https://github.com/yannick-fontan-1981/sra-playground/commit/9373c1d8b0abdd99bf8af3fc42cb5c2be3b38803) · [Comparaison des projets](../../src/gsa/knowledge/common/comparison.mjs) · [Recherche à coût partagé](../../src/gsa/knowledge/common/paths.mjs)

Le modèle conserve les projets dont une étape dépend d'une relation encore conjecturée. Si tous ses chemins vers un même ensemble d'obligations en dépendent, il cherche aussi un chemin évitant les adresses incertaines, y compris après le premier geste. Le retrait concerne l'adresse entière. L'interpréter comme une arrivée ordinaire certaine fausserait l'expérience. Le critère de suite non établie, déjà utilisé pour l'affectation, intervient après la couverture des obligations. L'absence de détour n'interdit rien à elle seule.

## Sur C déjà exposé

Reprise des 40 géométries de [U758](U758-sens.md), avec leurs quatre lois chacune et les deux mêmes apparences. Aucun nouveau tirage. 137 des 160 couples sont physiquement accessibles à temps. Les deux présentations de chaque couple produisent toujours le même résultat final, parfois par des gestes différents. [6 400 épisodes avec répétition dans un second processus](evidence/U760b-trials.json.gz), 36 086 gestes. Le [dépouillement](evidence/U760b-verdict.json.gz) conserve notamment les gains et pertes individuels.

| Condition | Couples sur 160 | Gestes sur 320 présentations | Recherches | Développements |
|---|---:|---:|---:|---:|
| U757 rejoué | 124 | 1 914 | 395 | 16 111 |
| U759 sans réciprocité | 112 | 1 628 | 432 | 17 318 |
| U759 | 125 | 1 802 | 469 | 18 316 |
| Critère seul | 125 | 1 800 | 468 | 18 266 |
| Autre chemin seul | 125 | 1 802 | 615 | 26 752 |
| Les deux | **126** | 1 822 | 588 | 25 360 |
| Premier projet | 125 | 1 809 | 624 | 27 282 |
| Calcul direct équivalent | 126 | 1 822 | 588 | 25 360 |

**Une seule réussite de plus face à U759, aucune perte.** L'interaction vaut +1. Le seul couple exigeant ces deux interventions face aux retraits est précisément celui qui a guidé la correction. Le témoin sans hypothèse inverse le gagne lui aussi et perd quatorze autres couples face à la combinaison. Le direct reproduit les décisions. L'abandon de la propagation collective donne le même score. L'expérience ne prouve aucun gain indépendant.

Dans la géométrie 24 à sens unique, quatre projets en cinq commandes exigent le retour, un autre en sept l'évite. Au quatrième geste, le projet change sous les deux apparences. La commande diverge au geste 5 dans la présentation 194, (32, 33) au lieu de (32, 17), et au geste 4 dans la présentation 195, (23, 32) au lieu de (15, 40). Crédit au dixième dans les deux cas. La comparaison des projets s'exerce sur 152 décisions avec cette incertitude, dont 112 retiennent le risque. Sur les 40 autres, au moins une alternative est écartée par la comparaison des prémisses en suspens. Dix-huit présentations changent de commande face à U759.

Deux limites demeurent. Dix couples accessibles de la famille ambiguë échouent encore. La recherche du correspondant s'arrête à plusieurs marques compatibles. Les quarante transferts physiques non prédits restent enregistrés. Dans la géométrie 20 à sens unique, la première entrée entraîne déjà le déplacement. Le retour est ensuite démenti et le modèle n'a plus de suite. Pour la suite du travail, vérifier la portée du déplacement possible avant toute première entrée et distinguer plusieurs réceptions concurrentes.

## Sur A+B

[400 parcours et 4 589 gestes](evidence/U760b-native.json.gz). K seul demeure à 6/40, 38/270 et 483 gestes, 0/80 dans A, 38/190 dans B. Les quatre configurations du croisement ont exactement les mêmes trajectoires. Direct identique, permutation et témoin sans propagation identiques en commandes. Le premier projet atteint 4/40 et 27/270. Au geste 42 sur CAVA, deux détours assurent le site 27 mais aucun n'assure 3 puis 27. Le modèle conserve le risque au bénéfice des deux obligations. Les seules décisions avec une telle dépendance sont 41, 42, 78 et 79, toutes dans ce diagnostic. Aucune candidature au jury.

## Coûts et vérification

En C, la protection ajoute 119 recherches et 7 044 développements face à U759. 21 branches au maximum. Temps de décision en ms sur 1 890 occasions, médiane 6,17, p95 12,58, maximum 138,50. CPU du premier passage 18,45 s et 219 436 Kio au maximum. En natif, 60 recherches au lieu de 55, 4 896 développements au lieu de 4 788, 851 887 opérations au compteur d'arêtes. 29 branches maximum, dix limites de largeur. Médiane 7,58 ms, p95 19,96 ms, maximum 146,92 ms, 60,98 s CPU de campagne pour le bras K et 754 356 Kio cumulés au pic du processus. Charges concurrentes, aucun classement de vitesse.

```
node --test --test-concurrency=3 tests/unified/common-*.test.mjs
node scripts/unified/reversible-study.mjs example
node scripts/unified/reversible-study.mjs revisit ../u-lab/U760-risk.json.gz
node scripts/unified/contingency-trials.mjs ../u-lab/U760-native model,without,protect,bypass,single,base,simple,first,direct,permuted 2
node scripts/unified/contingency-verdict.mjs docs/unified/evidence/U760b-native.json.gz ../u-lab/U760-native
node scripts/unified/contingency-verdict.mjs
node scripts/unified/reversible-verdict.mjs
node scripts/unified/paired-surface-verdict.mjs
node scripts/unified/scope-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-contingency-native.test.mjs tests/unified/common-scope-fallback.test.mjs tests/unified/common-scope-verdict.test.mjs tests/unified/common-bypass.test.mjs tests/unified/common-reversible.test.mjs
```

Node 24.22.1, 172 tests communs au gel et dix tests ciblés. Les essais utilisent une copie propre du gel, les contrôles sans arguments relisent les traces publiées. Les fichiers bruts incluent le temps et leur empreinte est propre à cette exécution. Une première assertion attendait le même moment de divergence sous les deux apparences. Elle a été corrigée et rejouée après mesure des préfixes, sans changement du pilote. La protection reste expérimentale. La priorité suivante est l'ouverture d'intentions sur les déplacements et les ressources de maintien, dont DIM6 et SS07.
