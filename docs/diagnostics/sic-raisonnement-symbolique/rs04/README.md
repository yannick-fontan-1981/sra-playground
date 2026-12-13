# C01 à C28 · Quand envisager une relation ?

[Bilan du pilote](RS-04A.md) · [Plan RS-04](../RS-04.md) · [Règles exécutables](catalogue.json) · [Tests de retrait](verifier.mjs)

Chaque ligne propose un **minimum de départ**. Les indices ouvrent une possibilité. L’action exige ensuite une cible observable, une commande admissible et une raison de choisir cet essai. Une prévision confirmée localement peut encore avoir plusieurs explications.

Les conditions portent sur des objets et des relations. Elles n’imposent aucun jeu, niveau, pigment ou geste particulier. Un fait inconnu ne vaut jamais une observation négative. Pour une même famille, une autre combinaison d’indices pourrait suffire. Les 28 premières combinaisons ci-dessous sont à tester et à réduire sur des cas indépendants.

| Famille | Indices minimaux proposés | Explication concurrente | Comment les départager |
| --- | --- | --- | --- |
| **C01 · Correspondance** | Deux éléments distincts portent un même signe discriminant. | simple ressemblance | Modifier A seul et suivre B puis un témoin. |
| **C02 · Complétude** | Un motif se répète et une place attendue de ce motif est visible et vide. | vide intentionnel | Comparer la réponse au remplissage de P et d’une autre place. |
| **C03 · Symétrie** | Un axe est repérable et un élément se trouve hors de cet axe. | translation | Tester une position où réflexion et translation donnent deux résultats distincts. |
| **C04 · Conservation** | Une grandeur mesurable est attachée à une entité qui peut être transformée. | perte ou gain | Remesurer G sur la même entité après T. Contrôler les entrées et sorties. |
| **C05 · Continuité** | Deux segments distincts présentent des extrémités en contact et compatibles. | jonction seulement graphique | Vérifier le passage à la jonction dans le sens proposé. |
| **C06 · Exclusivité** | Deux candidats distincts visent la même ressource délimitée. | partage possible | Essayer B pendant la présence de A puis après sa libération. |
| **C07 · Complémentarité** | Un résultat a deux composantes distinctes et deux contributions disponibles couvrent ces composantes. | une contribution suffit | Comparer A seul, B seul et leur combinaison. |
| **C08 · Dépendance** | Une commande variable et un élément à deux états partagent un indice. | inhibition ou indépendance | Comparer P sous appui et après libération, autres causes stables. Distinguer activation, inhibition et absence de variation. |
| **C09 · Utilité fonctionnelle** | Un élément devient accessible et offre une interaction possible. | élément sans effet pertinent | Vérifier qu’une possibilité utile apparaît réellement. |
| **C10 · Progression** | Un acquis est observable et il reste une obligation ouverte du même but. | sacrifice nécessaire | Tester la suite avec maintien puis mesurer ce que change la perte de A. |
| **C11 · Cohérence causale** | Une intervention datée précède un changement observable dans le même intervalle. | évolution spontanée | Comparer à une attente de même durée sans T en contrôlant les autres causes. |
| **C12 · Cohérence temporelle** | Une même transition de phase est observée deux fois à intervalles comparables. | coïncidence ou dépendance à une commande | Prédire la prochaine occurrence avant de recevoir son retour. |
| **C13 · Cohérence informationnelle** | Deux modèles compatibles prédisent des observations différentes pour le même essai disponible. | résultat illisible ou commun | Choisir un essai sûr dont les prédictions sont incompatibles et le résultat lisible. |
| **C14 · Cohérence du but** | Un but présumé présente au moins deux contraintes distinctes. | condition supplémentaire | Observer le crédit officiel à la satisfaction conjointe puis tester le retrait d’une condition. |
| **C15 · Consensus** | Deux modèles encore possibles recommandent indépendamment le même geste. | accord accidentel | Comparer les deux prévisions au même retour. Un accord sur le geste laisse la cause ouverte. |
| **C16 · Réciprocité** | Un effet orienté de A vers B a été observé et B peut agir en retour. | sens unique | Inverser les rôles dans des conditions comparables et vérifier l’effet sur A. |
| **C17 · Réversibilité** | Une transition est attestée et une opération de sens opposé est disponible. | irréversibilité ou état caché différent | Retrouver l’état et vérifier une possibilité qu’il offrait. |
| **C18 · Compensation** | Deux contributions jouent sur une même grandeur bornée et l’une peut varier. | variation libre du total | Mesurer le signe et l’amplitude de la variation de B et du total. |
| **C19 · Substitution** | Un corps occupe un contact et un autre corps de gabarit compatible est visible. | effet propre au premier occupant | Identifier l’effet à suivre, puis contrôler la relève sans interruption et la libération réelle. Le gabarit seul ne garantit ni l’accès ni le maintien. |
| **C20 · Équivalence fonctionnelle** | Deux formes différentes offrent la même interface observable. | interface semblable mais fonctions différentes | Soumettre séparément A et B à la même demande et comparer les effets. |
| **C21 · Composition** | La sortie possible d’une opération correspond à l’entrée d’une autre. | précondition intermédiaire perdue | Vérifier X après T puis l’admission et le résultat de U. |
| **C22 · Propagation** | Une impulsion est plausible et un chemin de contact prolonge sa direction vers une cible distincte. | effet local ou chaîne bloquée | Observer en ordre le départ et la dernière cellule touchée. Tester une rupture de liaison. |
| **C23 · Synchronisation** | Deux conditions variables distinctes concernent le même événement. | mémoire séquentielle | Comparer un recouvrement à une réalisation décalée des mêmes conditions. |
| **C24 · Provenance** | Un fait a une source identifiée et une utilisation ultérieure est possible. | valeur indépendante de la source | Échanger les sources à valeur constante puis inverser les valeurs. |
| **C25 · Persistance conditionnelle** | Un effet actif coexiste avec une condition active dont on peut provoquer la fin. | effet mémorisé ou retardé | Observer pendant le maintien puis après libération et après le délai attendu. |
| **C26 · Déblocage** | Un accès est indisponible et une commande modifiable porte un indice lié à cet accès. | changement visuel sans ouverture | Tester le franchissement après variation et vérifier que le passage était inaccessible avant. |
| **C27 · Minimalité** | Un même ensemble comporte une relation satisfaite et une relation insatisfaite. | réorganisation globale nécessaire | Corriger seulement B et vérifier A ainsi que le résultat global. |
| **C28 · Hiérarchie des contraintes** | Une opération envisagée requiert une condition manquante qu’une autre opération pourrait produire. | ordre indifférent ou autre voie | Comparer l’admission de U avant et après T et rechercher une autre manière d’obtenir X. |

## Trois seuils à mesurer indépendamment

1. **Envisager.** Une conjonction d'indices disponibles lie les rôles à des objets. Un rôle porte le même nom partout où la règle exige la même instance. Le champ `distinct` exclut les associations avec soi-même. Plusieurs affectations peuvent rester ouvertes.
2. **Essayer.** Au moins deux explications produisent des observations discriminantes ou justifient un geste commun utile. Vérifier le coût, le délai de réponse, la sécurité, l'accessibilité et les engagements déjà pris. En cas de doute, chercher une mesure réversible. Cette sélection reste à raccorder à SIC.
3. **Réutiliser.** Attacher la prévision antérieure, le geste réel, le retour daté et le périmètre à l'explication. Vérifier ailleurs que le rôle est identifiable et que la même dépendance tient. Une contradiction locale limite la portée sans effacer les faits indépendants.

## Comment éprouver le minimum

Pour chaque règle, tenir les autres faits fixes et retirer un indice. Si la même prédiction reste justifiée par une preuve indépendante, consigner un autre ensemble suffisant. Si l’indice ne change rien sur les contrastes prévus, le retirer de la règle candidate. Essayer aussi un cas de ressemblance trompeuse et un cas positif où la forme ou la commande change. Les tests fournis mesurent la nécessité des termes dans la règle écrite. La nécessité empirique doit être mesurée séparément.

Dans le prototype, une ligne de `si` est un prédicat suivi de variables. Toutes les lignes doivent correspondre à des faits de même contexte et encore valides. Les alternatives structurées sont présentes pour C08, C19, C22, C25, C26 et C28. Les autres familles portent une explication concurrente écrite à destination du lecteur. Les libellés de ce tableau sont de la documentation et ne comptent jamais comme phrases dynamiques du Resolution Summary.
