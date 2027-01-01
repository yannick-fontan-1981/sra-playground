# U820a · Quand un silence mérite-t-il une seconde mesure ?

[Échec de l'hypothèse locale](U819-resultats.md) · [Apprentissage](../../src/gsa/knowledge/common/response-strata.mjs) · [Examinateur](../../scripts/unified/response-revisit.mjs)

**Développement C exposé.** Sur une première vue étudiée pendant la conception, la lecture des deux instants séparément récupère sept pertes liées à la valeur et garde deux gains sur la règle de répétition bornée. Une règle sans distinction des contextes y parvient également. Reprendre les 32 structures et les quatre rivales déjà exposées d'U819, toutes les lois, deux vues liées, sans tirer de nouveau cas. L'objectif est de vérifier l'attribution et de qualifier les échecs restants.

## Choix fait avant le retour

Le premier instant est l'usage d'une commande. Le second est sa répétition immédiate, au même endroit et sur la même entrée après une image inchangée. GSA ajuste séparément les prédictions de changement aux deux instants. Il considère une réponse constante, puis des partitions par commande, emplacement, canal, entrée entière ou composante, puis certaines conjonctions. Une contradiction invalide la partition correspondante. Un désaccord à complexité égale conduit à suspendre le jugement. Le motif et les effectifs sont enregistrés avant observation. Les hypothèses sont locales à l'épisode.

Le premier silence permet de suspendre provisoirement l'opération si une seconde absence de changement est prévue sur des répétitions réellement observées et si la commande a déjà produit un effet immédiat sur ce support. Sinon un nouvel essai est possible. Quand une répétition produit un effet, les exclusions empruntées sont rouvertes. Une absence de mesure ne devient jamais une preuve. Le plafond de deux observations reste un choix du programme. Une troisième tentative susceptible de réussir est une limite ouverte.

## Comparaison

- `contrast` est la condition principale. `direct` emploie le calcul direct avec les mêmes options.
- `pooled` retire la segmentation des contextes, `withoutLocal` retire la condition d'un effet immédiat local. `watchDelay` mesure les mêmes hypothèses sans raccourcir la fenêtre.
- `repeat` et `local` doivent retrouver les décisions, lectures et débits de l'archive U819. Les temps sont relevés à nouveau.
- Vérifier l'image de départ et la première décision avant toute divergence observable entre les lois, rejouer chaque épisode, contrôler le budget entier et l'évaluateur distinct. Compter les structures robustes et les couples structure–loi réussis sous les deux présentations, les premiers choix différents, les gains, les pertes et la précision avec son dénominateur. Une variation des hypothèses sans variation des commandes reste un effet diagnostique.

```sh
node --test --test-concurrency=2 tests/unified/correspondence-verdict.test.mjs tests/unified/correspondence-judge.test.mjs tests/unified/correspondence-world.test.mjs tests/unified/operation-window.test.mjs tests/unified/response-strata.test.mjs
node scripts/unified/response-revisit.mjs run ../u-lab/U820b-response.json.gz
```

Exécuter la seconde commande depuis cette révision propre détachée, vers un fichier absent. Aucun appel au pilote historique, au jury ou à une mémoire externe pendant la décision. Les archives servent à l'examinateur.