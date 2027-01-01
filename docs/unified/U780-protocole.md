# U780a · Rôles mesurés, disponibilité et multiplicité

Dans l’expérience autonome K de [U779](U779-resultats.md), deux reprises de calcul sont coûteuses. Une loi discriminée par des gestes observés doit être retrouvée en repartant de toutes les hypothèses. Par ailleurs, deux destinations peuvent se voir attribuer le même porteur quand on estime leurs dépenses séparément. Les essais restent limités à A+B, au sein de chaque partie, sans autre ouverture, variante perceptive ni mémoire entre jeux.

## Deux propositions

1. **Filiation d’une compétence entre niveaux.** Une hypothèse d’effet ne devient candidate que si les prévisions formulées avant le geste distinguaient des effets, si le geste effectif a modifié la configuration, si sa conséquence exacte est visible et s’il ne reste qu’une explication parmi les lois testées. Le crédit sépare deux épisodes et ne crée aucune preuve. Les marques du groupe doivent rester compatibles et distinctes. La comparaison utilise le signe visible local, sans rang de niveau. En cas de correspondance, la conjecture filtre les propositions du calcul de trajet. Les prévisions du capteur conservent les lois locales concurrentes. Une mesure incompatible suspend la liaison concernée. La restriction peut empêcher de générer une expérience qui l’aurait démentie. Aucune persistance hors partie. Le contrat est fourni, l’association entre participant et effet est construite.
2. **Dépense minimale pour plusieurs rôles.** Tester la marche relâchée quand on hésite entre viser les marques et éprouver un contact. Si un groupe de k marques exige une présence simultanée, il doit exister au moins k porteurs distincts pouvant atteindre une de ces marques. Pour chaque groupe, retenir la dépense du kᵉ porteur le moins coûteux. Le maximum est la plus petite borne permettant une affectation injective dans cette relaxation. Vérification sur 19 683 matrices à trois origines et trois marques face à une énumération indépendante. Deux porteurs peuvent utiliser le même appui permanent. Additionner leurs dépenses compterait parfois deux fois la même transformation. Un passage spécial peut invalider la nécessité de la marche.

## Ce qui est déjà connu et ce que l’on mesure

La mise au point sur SS05 a atteint six crédits avec la mémoire au lieu de deux. Sur SS07, la deuxième recherche d’ouverture a baissé de 18 570 à 4 069 développements. Le même modèle a ensuite prévu qu’une capacité de déplacement s’appliquait à deux charges contiguës. Le geste a été refusé. Une affectation distincte porte l’estimation de marche d’une à trois dépenses pour deux charges visibles. La nouvelle expérience découvre alors une condition, sans réussir à terminer le niveau. Ces constats orientent le développement. Leurs causes et leurs effets secondaires restent à contrôler.

Le carré croise `prior` de U779, `memory`, `expense` et `model`. Les retraits `withheld` et `forget` distinguent calcul sans droit d’utilisation et oubli après crédit. `double` exige deux épisodes compatibles. `rotate` fait correspondre la loi au signe du voisin pour contrôler la liaison sans transformer les observations. Quand il n’y a qu’un acteur, cette permutation est l’identité. Comparer aussi calcul direct, permutation des fournisseurs, premier projet, recherche de la cible seule et priorité à l’expérience sans comparaison des deux futurs. Les budgets restent identiques, consommations et premières divergences sont contrôlées séparément.

Écarter toute preuve sans prévision antérieure ou simulant un crédit comme un retour visuel. Distinguer un rôle transmis, une évolution de commande, un coût évité et un gain de crédit. Une erreur après transmission peut concerner une limite d’application, une contradiction locale ou une dépendance non observée. La conservation ne prouve pas un transfert indépendant.

```sh
node --test tests/unified/common-capability-recall.test.mjs
node scripts/unified/capability-projects.mjs ../u-lab/U780-matrix model,prior,memory,expense,direct,permuted,first,withheld,double,rotate,forget,target,plain 4
```
