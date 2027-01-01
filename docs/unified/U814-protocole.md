# U814a · Déduire la conséquence ou transformer les exemples

[U811](U811-resultats.md) a permis de relever une liaison de termes sans emprunter la question du spécialiste. [K9i](U813-resultats.md) formule le besoin, mais ne sait pas réaliser ce type de changement. Le développement a utilisé le code du spécialiste et les observations publiques déjà ouvertes de TR87. Premier parcours exploratoire sans reprise, cinq crédits en 128 gestes. Avec reprise contrôlée, six en 149. Ce gel sert à la mesure et aux retraits. Aucun cas inédit natif n'est ouvert.

## Le problème à reconstruire

Le même support porte des correspondances et deux expressions non appariées. La position de la marque de contrôle indique quelle partie est variable. Si elle est sur une expression isolée, en dériver les valeurs possibles à partir de l'autre par segmentation, substitution et composition. Si les deux sont fixes, chercher quelles correspondances auraient pu les relier. L'ensemble des valeurs conjointement atteignables détermine les hypothèses réalisables. Une commande touchant un mot entier n'accorde pas des réglages indépendants pour ses lettres.

Le modèle teste des classes de formes de plus en plus larges. L'échec de la lecture littérale peut conduire à chercher une invariance par rotation, puis avec réflexion. Les opérateurs d'image et les groupes restent fournis. La réponse, les segments, les liens actifs et les gestes sont construits pendant l'épisode. Le graphe détaché conserve uniquement les chemins de types et la transduction, la propagation des égalités, l'inversion et l'énumération des suites atteignables. Il écarte les décisions historiques, leur sélection et la question historique.

Le choix des fonctions axiales, l'hypothèse de cyclicité et l'essai d'une réciproque sont programmés. Les ordres sont vérifiés sur le retour. L'effet d'une commande inconnue est d'abord prédit sur le support, valeur éventuellement non déterminée. Chaque sondage est débité. Une prévision d'effet inverse reste une conjecture. Une contradiction directe remplace la table concernée. Une solution encore atteignable doit toujours satisfaire les deux extrémités et les segmentations concurrentes. Le témoin qui se contente de vérifier le moyen local ne contrôle pas la validité de la relation.

Seules des substitutions observées et la largeur de représentation peuvent être réutilisées d'un niveau au suivant de la même partie créditée. Les réalisations et les intentions restent locales. Chaque départ et chaque bras reçoit une instance vierge. Aucun stockage interpartie, aucun exemple du jury, aucun changement de l'édition par défaut.

## Comparaisons avant le passage complet

Départs A+B autorisés et plafonds inchangés. Témoin K9i et 16 autres conditions, toutes depuis l'ouverture. Les retours terminaux sont séparés des prévisions de contenu. Ne pas compter une prédiction de changement comme la prédiction de la valeur obtenue.

- `model`, `prior`, `watch`, `direct` et `permuted` contrôlent respectivement l'emploi, la version antérieure, le retrait du droit de proposer après calcul, les mêmes hypothèses sans requête à l'atlas et l'ordre de présentation.
- `literal`, `onehop`, `rigid` retirent les équivalences de forme, la composition de plusieurs types ou la modification des exemples. Risque prévu dès l'ouverture pour la première, à la chaîne de deux relations pour la deuxième, au premier contrôle des prémisses pour la troisième.
- `nodiscovery`, `nolearning`, `noinverse` et `forget` retirent l'enquête sur l'effet inconnu, son acquisition, le pari d'inversion ou sa transmission après crédit.
- `noconverse` enlève la préférence pour une lecture réciproque. `firstbinding` conserve la première affectation admissible au lieu de comparer le nombre d'éditions nécessaires.
- `rebuild` repart de zéro après chaque geste. `discardcheck` paie également la vérification puis repart de zéro. `cacheonly` reprend la cible encore accessible sans établir à nouveau l'accord des termes. Le gain de reprise ne pourra être attribué à la vérification si ce dernier témoin réussit également. Une cible périmée mais atteignable est aussi éprouvée en test construit.

```sh
node scripts/unified/term-study.mjs ../u-lab/U814-matrix model,prior,watch,literal,onehop,rigid,nodiscovery,nolearning,noinverse,forget,noconverse,firstbinding,rebuild,discardcheck,cacheonly,direct,permuted 4
```

Les mises en correspondance et les états de recherche sont facturés, avec une borne locale par segmentation. Le débit est un indicateur de travail algorithmique. Comparer également CPU, latences, décisions et gestes natifs. Le budget au départ du niveau suivant est celui du protocole de jeu. Un succès de reconstruction dans cette campagne reste une preuve de développement.
### Reprise intégrale U814a3

La collecte initiale en `a79084442` est exclue. Sur le retrait de la transmission, le projet d'enquête sur une prémisse modifiable sans valeur cible fournissait une condition non sérialisable. Le registre l'a refusée. La cible demeure inconnue, désormais représentée explicitement par `null`. Le refus des valeurs non sérialisables est conservé. Un test sur une relation construite vérifie l'enquête et le passage au registre. Même protocole, mêmes 17 conditions et mêmes budgets dans un nouveau dossier, sans réemploi de décisions ou de coûts de la collecte interrompue.

```sh
node scripts/unified/term-study.mjs ../u-lab/U814r-matrix model,prior,watch,literal,onehop,rigid,nodiscovery,nolearning,noinverse,forget,noconverse,firstbinding,rebuild,discardcheck,cacheonly,direct,permuted 4
```
