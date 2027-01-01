# U816 · Que vérifie-t-on sur chaque geste des parties terminées par K10 ?

[Les quinze jeux, niveau par niveau](distillation/K10.md) · [Distillation dans les deux sens](distillation/registre.md) · [Protocole](GSA-distillation-bidirectionnelle.md) · [Comparaisons et retraits](U814-resultats.md) · [Révision des preuves](https://github.com/yannick-fontan-1981/sra-playground/tree/c81825f98f5c71af931704bd69d1bc519c5d25d5)

**3 387 commandes documentées sur 3 387, dans les 104 niveaux des 15 jeux que K10 termine seul.** Cette couverture concerne la lecture d'une proposition codée et le contrôle de son retour. Il manque une épreuve de transfert pour de nombreuses relations. On ne peut en déduire ni un pourcentage de compréhension totale d'un jeu ni une validation HID indépendante de chaque interprétation.

### Proposition, choix et retour

Sur [le même bras de développement](evidence/U814b-native.json.gz), 572 gestes poursuivent plusieurs intentions explicites. 391 occasions conservent plusieurs projets au dernier arbitrage. Deux comparent des projets ayant le même premier geste. 389 opposent des commandes différentes, soit 11,5 % des gestes. Sur les autres gestes, le choix peut déjà avoir été fait pendant la perception, la projection ou la reprise d'un projet.

La lecture principale est celle demandée par le projet. Si plusieurs intentions y participent, leurs identifiants et leurs fins doivent concorder avec les lignes de choix. Le contrôle réconcilie les commandes retenues et émises, la suite annoncée, les retours au même niveau et chaque crédit. Les chiffres excluent les 283 commandes des 25 parties incomplètes, dont les résultats et arrêts restent dans U814.

| Résultat de la lecture principale | Gestes |
|---|---:|
| Accord sur le fait local prévu | 3 251 |
| Changement d'un signe sans valeur certaine au départ | 18 |
| Démenti de la prévision retenue | 14 |
| Autre absence de mesure | 0 |
| Crédit du niveau sans image intermédiaire | 104 |

Les huit lectures parallèles et les 155 indicateurs de révision concernent des commandes déjà décomptées. Un indicateur de révision n'établit pas qu'un nouveau choix était nécessaire. Le jugement d'accord reste tributaire du capteur et de la projection concernés.

### Quatre écarts instructifs

- [SS07](distillation/SS07-K10.md) · 20 gestes ont deux intentions en commun. Au geste 335, interroger l'effet du site 195 et son rôle conjoint pour le site 312 conduit au même clic. Le changement d'acteur anticipé est observé. Les deux relations demandent encore leur propre preuve.
- [DIM6](distillation/DIM6-K10.md) · 294 gestes servent des conditions conjointes. Au geste 47, le contact parallèle est démenti et les 19 gestes du projet principal sont conservés. Au 259, le retour principal dément le support supposé. Le premier clic futur passe de (17, 25) à (59, 53). Au 289, le projet s'achevait. Une nouvelle suite de cinq gestes est produite.
- [SS05](distillation/SS05-K10.md) · Après le geste 370, la nouvelle suite et celle qui était prévue commencent toutes les deux par A5. Les suites de 17 et 25 gestes divergent dès le pas suivant. Un contrôle limité à la première commande manquerait la révision.
- [TR87](distillation/TR87-K10.md) · Chaque prévision de substitution renvoie à ses mesures antérieures. Le dictionnaire en fin de page donne la forme visuelle des termes. Au geste 74, la prédiction est attribuée à une mesure du geste 43. Au geste 149 les liens sont présents, le crédit est observé et l'image du résultat reste inconnue.

Sur les 14 démentis de la lecture principale, neuf surviennent en fin de projet. Trois des cinq continuations restantes changent immédiatement de commande, une autre diverge après un geste et une conserve les 17 commandes de [SB26](distillation/SB26-K10.md). Le tableau des divergences en fin d'[index](distillation/K10.md) compare les prévisions successives. Seul un retrait pourrait établir ce que le maintien de l'ancien plan aurait coûté.

### Reproduction

```sh
node --max-old-space-size=8192 scripts/unified/distillation-cycle.mjs
node scripts/unified/distillation-continuations.mjs
node --test --test-concurrency=1 tests/unified/common-distillation-cycle.test.mjs tests/unified/common-distillation-continuations.test.mjs tests/unified/common-distillation-verdict.test.mjs
```

Pour régénérer les seize pages à partir des preuves versionnées, ajouter `--write` à la première commande. Les 13 tests vérifient notamment le traitement des gestes sans observation terminale, des cibles indéterminées et des continuations. La reproduction des quatre pages antérieures U797 est conservée. Aucun appel au moteur de jeu, changement du pilote ou accès réservé n'est nécessaire pour cette lecture.