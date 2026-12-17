# B4 · Comment reconstruire des raisonnements à partir de la base

[Définitions et preuve de la base](BASE.md) · [Dictionnaire](OPERATIONS.md) · [Retour au bilan](README.md)

Les formules ci-dessous sont des constructions explicites. Les rapprochements avec les identifiants du catalogue portent sur la partie décrite ici. Ils ne transforment pas une vérification finie en validation complète d’une capacité.

## 1. Construire le monde compatible et raisonner à rebours

**Entrées.** B(s) est l’ensemble des états encore possibles. T(s,a,t) indique les transitions permises. O(t,o) précise quelles observations peuvent être reçues. Le but est G(t). Ces quatre relations sont des données à acquérir ou des hypothèses à tester.

- Prévision après commande, sans encore voir le résultat, B′(t) = ∃s [B(s) ∧ T(s,a,t)].
- Correction après réception de o, B″(t) = B′(t) ∧ O(t,o).
- Régression possible du but, Pr(s,a) = ∃t [T(s,a,t) ∧ G(t)].
- Régression garantie, S(s,a) = (∃t T(s,a,t)) ∧ ∀t [T(s,a,t) ⇒ G(t)].
- Choix sans connaître s, C(a) = (∃s B(s)) ∧ ∀s [B(s) ⇒ S(s,a)].

La deuxième condition de S est vraie par vacuité pour un geste impossible. Le premier terme exclut ce faux succès. Un ensemble B vide signale une incompatibilité du modèle avec les données. La garde de C exclut alors toute « victoire ». Il faut rouvrir une hypothèse pour avancer. Ces opérations éclairent K01, K03, R01 et S01. Leur utilité dépend de la qualité de T et O.

Pour une observation connue **avant** la commande, poser H(s,o) = B(s) ∧ O(s,o). Avec un domaine de commandes non vide, des mondes possibles et au moins une observation par monde, une politique sûre à un pas existe si

**∀o ∃a ∀s [H(s,o) ⇒ S(s,a)].**

Le choix de a dépend du signal, jamais d’une information cachée. C’est le changement d’ordre entre quantificateurs qui encode ici l’information utilisable. Cette formule décide l’existence. Pour exécuter une politique, il faut retenir un témoin pour chaque o accessible.

### Expérience exhaustive à deux mondes

Deux mondes considérés possibles, deux commandes, deux issues dont une gagnante. Pour chacun des quatre couples monde-commande, quatre ensembles d’issues sont possibles, y compris l’ensemble vide. Les 4⁴ = 256 tables sont parcourues. Une commande est sûre seulement quand l’unique issue permise est gagnante.

| Question | Tables satisfaisantes | Vérification indépendante |
|---|---:|---|
| Une même commande gagne dans les deux mondes | 31 | Pour chaque commande, 16 tables l’autorisent partout. Soustraire la table commune, 16+16−1. |
| Chaque monde possède sa propre commande gagnante | 49 | Dans chaque monde, 16−9=7 lignes ont au moins une commande sûre. Les deux lignes donnent 7². |
| Il faut distinguer les mondes pour conclure | 18 | Les 49 précédentes moins les 31 solutions communes. |

Les quatre capteurs déterministes à réponse binaire sont ensuite testés pour chaque table. Deux sont constants, deux séparent les mondes. Pour chaque configuration, comparer la formule à l’énumération directe des quatre politiques possibles. **1 024 accords sur 1 024**, dont 36 configurations où le capteur permet une garantie inaccessible sans signal. Il s’agit de 18 tables avec deux codages du même renseignement. Le signal est gratuit, fiable, préalable et ne modifie pas le monde. Cette expérience ne démontre ni qu’un agent sait inventer le capteur ni qu’il sait financer une expérience irréversible.

## 2. Transformer une analogie en expérience

À partir d’un état de croyance et de deux modèles candidats, calculer deux ensembles non vides de réponses possibles P(a,o) et Q(a,o). Une expérience à un pas sépare certainement les modèles si Bₒ(P(a,o),Q(a,o)) est vraie. Ici Bₒ est le lieur de la [base](BASE.md), distinct de l’ensemble de croyance précédent. Vérifier auparavant que les deux modèles admettent une réponse et que la commande est exécutable.

S’il existe un résultat commun, la séparation certaine échoue. Le geste peut encore avoir une valeur statistique. Pour la chiffrer il faut spécifier probabilités, coût, suites possibles et critère de choix. Cela explique les besoins supplémentaires de T01, T02, E6-07 et E20-11.

Pour E25-03, l’opération réapparaît dans une autre tâche. Une case de la table de composition entre deux étiquettes i,j autorise k exactement lorsque

**∃x ∃y ∃z [Rᵢ(x,y) ∧ Rⱼ(y,z) ∧ Rₖ(x,z)].**

Le [contrôle](preuves.mjs) reconstruit les neuf cases par formules et les compare aux observations regroupées par le [constructeur antérieur](../passe-3/invention.mjs). Sept cases déterminent un résultat, deux en admettent trois. Deux requêtes, (m,m) et (v,v), séparent le modèle ordonné et le modèle circulaire. Le test réutilise les codages antérieurs. Il ne redécouvre pas l’ordre, le cycle ni le choix des relations à observer. Étendre ce résultat à de nouveaux objets impose de prouver que tous les motifs nécessaires sont représentés.

## 3. Résoudre des chemins arbitrairement longs

Pour E07, H01, P04 et R02, le calcul à un pas ne fixe aucune profondeur maximale. Sur un graphe fini de successeurs E, poser F(X) = G ∪ {s tels que ∃t (E(s,t) ∧ X(t))}. Le plus petit point fixe contient exactement les états qui peuvent atteindre G. À l’itération 1, seuls les buts sont retenus. Par induction, l’itération k+1 retient les états à distance au plus k.

Pour une victoire garantie en temps fini sous information parfaite, remplacer le prédécesseur possible par « il existe une commande exécutable dont toutes les issues sont dans X ». À la première entrée d’un état dans la suite, garder une commande qui mène vers un rang strictement inférieur. Une boucle sans progrès ne constitue pas une victoire. Sous information partielle, il faut en outre conserver l’uniformité des décisions, en raisonnant par exemple sur des ensembles de croyance. L’essai de graphes vérifie la première formule, pas cette généralisation.

**Contrôle.** Tous les graphes dirigés à boucles autorisées sur 1, 2 et 3 sommets sont examinés, soit 2+16+512=530 graphes. Pour chaque couple départ-but, la régression par point fixe est comparée à un parcours avant indépendant.

### Le point fixe est-il vraiment élémentaire ?

Si l’on dispose déjà de l’énumération de **toutes** les parties d’un support fini et d’une intersection, on peut calculer

**μF = ⋂ {X tels que F(X) ⊆ X}.**

Pour un transformateur monotone, appeler L cette intersection. Pour tout X de la famille, F(L) ⊆ F(X) ⊆ X. Donc F(L) ⊆ L. Par monotonie F(F(L)) ⊆ F(L), donc F(L) fait aussi partie de la famille et L ⊆ F(L). L est bien le plus petit point fixe. Le plus grand s’obtient par dualité ou réunion des X tels que X ⊆ F(X).

Le [deuxième contrôle](extensions.mjs) énumère les 256 applications des parties d’un ensemble à deux éléments vers elles-mêmes. Les 36 monotones donnent toutes le même résultat par itération et par les deux caractérisations ensemblistes. Une précondition de monotonie reste à établir sur les autres entrées. L’interprète ne la décide pas pour une fonction quelconque.

Ce résultat rationalise le classement. L’extension **fixe** ajoute de l’expressivité au premier ordre uniforme. Elle devient dérivable si l’on autorise déjà la génération des parties et les opérations d’ensemble correspondantes. Sur m éléments, le parcours exhaustif peut visiter 2ᵐ parties contre au plus m augmentations strictes de l’itération. Compter les symboles sans compter cette différence conduirait à éliminer un outil utile.

## 4. Une construction universelle, à taille bornée

**Proposition.** Sur les structures non vides de taille au plus N, de signature relationnelle finie fixée avec égalité, toute propriété booléenne invariante par renommage des éléments est exprimable avec les deux constructeurs de la base. La propriété doit dépendre exclusivement de la structure présentée. Pour construire la formule il faut connaître sa valeur sur chaque classe, ou disposer d’une autre description qui permette de la calculer.

**Construction.** Pour une structure A à n éléments, introduire n variables. Imposer qu’elles soient deux à deux distinctes et qu’elles épuisent le domaine par ∀y (y=x₁ ∨ … ∨ y=xₙ). Pour chaque tuple de chaque relation, imposer l’atome s’il est présent dans A et sa négation sinon. Quantifier existentiellement les n variables. Tout modèle de la phrase fournit une bijection qui préserve et reflète toutes les relations. Réciproquement toute telle bijection donne les témoins. La phrase reconnaît donc exactement la classe d’isomorphisme de A.

Prendre ensuite la disjonction des phrases des classes acceptées. Pour une sélection vide utiliser une contradiction. Il y a un nombre fini de classes sous la borne. Les connecteurs et quantificateurs se traduisent par EQ et B. Les requêtes à paramètres peuvent se traiter en marquant les éléments désignés par des prédicats supplémentaires.

| Sommets | Graphes dirigés étiquetés, boucles permises | Classes à renommage près |
|---:|---:|---:|
| 1 | 2 | 2 |
| 2 | 16 | 10 |
| 3 | 512 | 104 |
| Total | 530 | 116 |

[Contrôle exécutable](diagrammes.mjs). Chaque graphe est d’abord classé en énumérant les permutations. On construit une phrase pour chaque représentant puis on l’évalue sur les 530 graphes de toutes les tailles du tableau. Chaque graphe satisfait exactement sa phrase. **61 480 comparaisons** portent sur l’appartenance aux classes. Les 2¹¹⁶ propriétés possibles de cet univers s’en déduisent par disjonction. Elles n’ont pas été parcourues une par une.

Cette construction établit l’expressibilité **avec une borne**. Elle ne donne ni une méthode d’apprentissage à partir de quelques exemples, ni une formule de longueur raisonnable, ni une formule unique pour toutes les tailles. Par exemple, l’accessibilité est exprimable sous chaque borne séparée mais échappe au premier ordre uniforme sur les graphes finis arbitraires.

## 5. Même composition, réponses de nature différente

La forme C(i,k) = ⊕ⱼ A(i,j) ⊗ B(j,k) suppose des opérations de valeurs explicites.

| Question | Combiner deux segments ⊗ | Réunir les voies ⊕ | Exemple contrôlé |
|---|---|---|---|
| Existe-t-il un chemin ? | ET | OU | Deux voies donnent vrai |
| Combien de chemins ? | Multiplication | Addition | Les deux donnent 2 |
| Quel coût minimal ? | Addition | Minimum | Les coûts 2+3 et 5+1 donnent 5 |
| Quelle masse finale ? | Produit conditionnel | Somme sur cas disjoints | 0,25×0,5 + 0,75×1 = 0,875 |

La projection booléenne élimine les doublons. Un dénombrement doit garder les témoins distincts. Des probabilités de preuves qui se recouvrent ne se somment pas directement. Les [cas de dépendance de la deuxième passe](../passe-2/E15.md) restent des contre-exemples à une fusion naïve.

## Portée des autres contrôles

[preuves.mjs](preuves.mjs) reconstruit les 16 fonctions booléennes binaires à partir des projections et de la barre, compare 84 paires de prédicats unaires, 1 024 cas de composition et de résiduation, et teste les gardes de portée et de signature. [extensions.mjs](extensions.mjs) ajoute les quatre statuts de soutien sur 32 affectations, 128 cas d’image et préimage et les 27 fonctions sur trois points pour un quotient fixé. Ces tests se recoupent. Ils ne se somment pas en un score de raisonnement.
