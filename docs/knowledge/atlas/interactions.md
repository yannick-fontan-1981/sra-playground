# AC8 · De la différence logique à la question de vérification

Une règle qui dépend séparément de deux entrées peut faire intervenir l’une comme condition de l’autre, s’en servir pour l’annuler ou les combiner en conservant deux effets distincts. **Changer une seule entrée ne suffit pas à distinguer ces cas.** On fait donc varier deux prémisses à deux valeurs et l’on calcule les quatre réponses. Le même principe sert ensuite à demander quelle observation permettrait de départager des hypothèses.

[Mesure des interactions](interactions.json) · [Mesure de la recherche de questions](reflection.json) · [Calcul des quatre coins](../../../scripts/knowledge/atlas/interactions.mjs) · [Enquête dans un épisode](../../../src/gsa/knowledge/atlas/investigation.mjs)

## 1 · Ce qui change selon l’autre prémisse

Les lettres codent l’égalité des réponses à l’intérieur d’une expérience. L’ordre est ligne 1 colonne 1, ligne 1 colonne 2, ligne 2 colonne 1, ligne 2 colonne 2. Les échanges d’axes, les inversions de ligne ou de colonne et les changements de nom des résultats préservent chaque catégorie.

| Exemple | Ce qu’on observe localement | Formes avec au moins un exemple |
|---|---|---:|
| A A A B | Une seule combinaison se distingue. Sur deux variables booléennes, elle peut par exemple correspondre à une conjonction. | 673 |
| A B B A | Changer un seul facteur change la classe, changer les deux retrouve la classe de départ. | 380 |
| A A B C | Une prémisse ne change rien dans un contexte et distingue deux résultats dans l’autre. | 707 |
| A B C A | Deux effets différents peuvent se compenser exactement sur la diagonale. | 571 |
| A B C D | Chaque combinaison livre un résultat identifiable. Cela reste compatible avec deux contributions indépendantes. | 637 |

Une forme peut admettre plusieurs motifs. Les effectifs ne s’additionnent pas. Les 15 partitions possibles de quatre résultats sont testées, y compris les cas constants et ceux où un facteur est sans effet. L’exemple numérique d’un changement de sens est compté séparément sur 164 formes. Il exige une variation supérieure à la tolérance relative de comparaison. Un changement d’ordre est visible sur 616 formes, un doublement d’élément sur 345 et l’échange de deux rôles de même type sur 338. La pertinence physique de chaque perturbation dépend d’un contexte à fournir.

Les témoins portent sur **771 formes à plusieurs rôles**. Pour chacune, au moins un couple change effectivement les réponses sur un même ensemble de quatre cas. Un total de 764 formes admet un motif d’interaction autre que les quatre réponses distinctes, ou une inversion du sens numérique. Les autres ne donnent ici qu’une séparation des quatre combinaisons. Les 129 formes à une entrée sont hors du dénominateur à deux facteurs.

### La seule paire qui ne doit pas interagir

Sur 1 762 paires, 1 761 disposent d’un rectangle où chaque facteur change la réponse dans au moins une des comparaisons. L’exception est la date de bifurcation et la durée de réparation dans [recoverable](../../../src/gsa/knowledge/atlas/mobilization/relevance.mjs). Si la décision provisoire est réversible, la dernière date est l’échéance moins le temps de réparation, bornée en dessous par −1. Si elle ne l’est pas, c’est la plus petite date entre l’échéance et le tour précédant la bifurcation. À réversibilité fixée, un des deux paramètres est donc toujours sans effet. Il joue pourtant un rôle dans l’autre branche. Ce constat résulte du calcul de la règle et d’un contrôle exhaustif des dates 0 à 11.

Le premier balayage ne trouvait un rectangle à deux effets que pour 1 746 paires. Les [quinze compléments](../../../scripts/knowledge/atlas/rectangles.mjs) déclarent quatre résultats attendus chacun. Ils couvrent notamment la cohérence des dates et des terrains, les contraintes d’inférence d’un seuil, l’existence d’un trajet et le maintien de deux catégories dans chaque groupe de comparaison. Les autres résultats du balayage restent des observations contrôlées sur un domaine fini. Les 19 736 610 rectangles réunissent aussi des recouvrements et réutilisent les mêmes réponses. Ils n’ont aucune valeur d’échantillon statistique indépendant.

### Exemple de parité logique

Quatre mondes codent les bits de deux caractères A et B. Une première paire de capteurs lit A et B. Une seconde paire lit A et la parité des deux caractères. Le but peut être de connaître B ou de connaître la parité.

| Capteurs disponibles | Besoin de connaître B | Besoin de connaître la parité |
|---|---:|---:|
| A et B | 1 lecture | 2 lectures |
| A et parité | 2 lectures | 1 lecture |

Le [calcul de profondeur optimale](../../../src/gsa/knowledge/atlas/mobilization/inquiry.mjs) produit les quatre valeurs. Le même moyen passe d’utile à insuffisant avec un changement de question. La difficulté de la situation ne découle donc ni des capteurs seuls ni du but seul.

## 2 · Comment une conclusion devient elle-même objet de raisonnement

L’[épisode](../../../src/gsa/knowledge/atlas/episode.mjs) propose `investigate`. L’appelant indique un effet attendu, des hypothèses et des lectures disponibles, bloquées ou de disponibilité inconnue. Chaque hypothèse reste dans une branche privée. L’épisode évalue la question et les lectures prévues sous cette hypothèse. Les réponses sont comparées à l’effet attendu avec leur type d’origine. Deux prévisions identiques peuvent être regroupées pour la décision courante sans fusionner les modèles correspondants.

La recherche utilise les [lectures indispensables](conditional.md) puis construit un arbre borné par le même budget que les simulations. La consultation `next` accepte le préfixe réellement fourni. Un canal inattendu, une mesure imprévue, un capteur manquant et un budget épuisé ont des réponses distinctes. Une prémisse retirée rend l’enquête périmée, y compris si elle est réintroduite à l’identique. Un changement indépendant la laisse disponible dans la même étape. Une fin d’étape ou une réinitialisation clôt l’enquête. Ce comportement conservateur ne prouve aucune persistance au-delà de cette frontière.

### Exemple où le capteur mesure autre chose que la prémisse

Dans l’exemple des deux mobiles, les hypothèses portent sur la présence d’un occupant. Deux lectures donnent la position prédite du premier ou du second mobile. L’enquête retrouve la projection, vérifie la contribution de l’occupant, puis choisit de lire **le second mobile**. Lire le premier ne permettrait pas de décider. Enlever le producteur du blocage empêche la déduction. Une position inattendue interdit de choisir arbitrairement une hypothèse. Les deux hypothèses restent des simulations et aucune observation n’est injectée dans la scène par cette procédure.

### Même opération appliquée à une méthode

Pour savoir si une méthode est à la fois correcte et exhaustive, deux ensembles doivent être connus, les solutions valides et les réponses proposées. Si chacun peut valoir {A} ou {A,B}, lire un seul ensemble ne suffit pas. Les deux lectures permettent de conclure et la direction de l’erreur dépend de l’ensemble qui manque un élément. L’essai demande 13 branches pour quatre hypothèses. Les [tests](../../../tests/knowledge/atlas/investigation.test.mjs) vérifient aussi l’abstention en présence d’un conflit, l’expiration et l’absence de lecture anticipée.

## 3 · Les contrôles de couverture et leur portée exacte

Pour chaque rôle ordinaire, le banc donne deux hypothèses dont la différence est connue et rend ce rôle lisible. Il demande si la conclusion est identique à celle du premier contexte. Il vérifie ensuite les deux réponses de l’arbre, le retrait du capteur, l’incertitude d’accès et la clôture de l’épisode. Il s’agit d’une **expérience assistée de compatibilité**, plus simple que la découverte spontanée d’un capteur pertinent.

- Les 400 formes du monde, 300 de raisonnement et 196 de mobilisation passent sur tous leurs rôles, soit 2 117 rôles. Le maximum observé est 17 branches.
- Dans quatre formes, le protocole général tenterait d’attribuer lui-même un droit ou le statut de la commande. L’épisode le refuse. En conservant les droits réels, trois permettent une expérience sur une autre prémisse. On teste respectivement le contact, le contraste et le type d’acte demandé.
- La dernière forme vérifie les droits de lecture, prévision, proposition et action à partir du mandat. Son résultat est [1,1,0,0]. Les droits sont imposés par le contexte. Ils ne sont jamais appris par une tentative.

Ainsi 899 formes ont été utilisées comme objet d’une enquête conditionnelle en test. Cette liaison passe par la vérité d’un effet demandé. **Elle ne transforme pas les sorties de 899 formes en entrées physiques interchangeables.** La carte des raccordements directs, le nombre d’appels sur traces et les effets natifs restent distincts.

### Rejouer

```powershell
node scripts/knowledge/atlas/interactions.mjs
node scripts/knowledge/atlas/interactions.mjs mobilization.inquiry.decisionTree
node scripts/knowledge/atlas/reflection.mjs
node --test tests/knowledge/atlas/interactions.test.mjs tests/knowledge/atlas/investigation.test.mjs
```

La seconde commande donne les valeurs d’entrée et de sortie d’un exemple pour chaque motif trouvé. Aucune donnée de jeu n’est requise.
