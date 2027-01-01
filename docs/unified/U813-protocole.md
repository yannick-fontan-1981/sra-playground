# U813a · Préserver plusieurs lectures sans épuiser la décision

## Départ et hypothèse

[U812](U812-resultats.md) récupère SERI en laissant deux interprétations coexister, au prix d'une régression de calcul sur SS07. Les deux sont des diagnostics connus. L'essai préliminaire du filtre rétablit le dernier geste et conserve les 24 substitutions ou crédits. Vérifier la conservation sur l'ensemble de développement, avec H séparément et sans changer les plafonds. Aucune qualification externe.

## Conditions nécessaires à la lecture actuelle

La mesure de séries emploie les regroupements rectangulaires existants. Il faut au moins quatre supports et deux témoins extérieurs de même format. La mesure de correspondances demande au moins deux connecteurs d'une même apparence entre supports de part et d'autre. Vérifier l'existence de voisins admissibles et permettre des voisins supplémentaires. Il s'agit de conditions du détecteur actuel, pas d'axiomes sur les mondes. Elles ne suffisent ni à identifier le sens ni à ouvrir un projet. Chaque consultation de l'index est débitée, y compris en cas de rejet.

## Essai actif

Sept bras appariés, première image et budgets complets sur A+B, aucun indice sur l'origine. `base` est K8 sans nouvelle lecture. `prior` est K9 avec son filtre initial. `lattice` ajoute le contrôle des supports seuls et `bridge` celui des connecteurs seuls. Si un autre mode de saisie reste possible, la mesure complète est maintenue. `model` vérifie les deux conditions. `direct` et `permuted` conservent ce filtre et testent les décisions. Mesurer les quatre termes de l'interaction à partir de K9. Prédiction sur les situations connues, il faut les deux contrôles pour économiser la lecture inutile dans un univers où les deux menus sont présents. Le gain éventuel de niveau contre K9 doit être distingué d'un retour à K8.

## Essai passif

Rejouer le parcours de H et comparer séparément chaque observation de [U811](U811-resultats.md), même crédit et même budget par niveau. Les échecs par épuisement sont comptés séparément. Comparer les identités des observations, le relevé des questions et les coûts, y compris lorsque le filtre est interrogé hors des ouvertures habituelles du modèle. H reste seul auteur de ces commandes. Juger défavorablement toute perte de lecture ou de crédit face à l'une des références. Une égalité sur ces corpus ne prouve pas une absence générale de perte.

```sh
node scripts/unified/indexed-projects.mjs ../u-lab/U813-matrix model,prior,base,lattice,bridge,direct,permuted 4
node scripts/unified/index-retention.mjs ../u-lab/U813-retention.json.gz
```