# U792a · Les moyens disponibles avant et après une ouverture

[Passage et commande](distillation/SS02.md) · [Décomposition précédente](U791-resultats.md) · [Calcul des réserves](../../src/gsa/knowledge/common/approach-reserves.mjs) · [Confrontation](../../scripts/unified/provision-projects.mjs)

### Question

La nouvelle difficulté présente plusieurs obligations simultanées dont les moyens sont dispersés entre des régions séparées. Quand doit-on traiter d’abord la plus éloignée pour se donner les moyens de poursuivre, et suffit-il de mieux estimer ce qui est utilisable maintenant ?

Pour la recherche d’un placement qui dépend de plusieurs occupations, tenir compte de deux limites rencontrées dans le calcul antérieur.

1. Une charge au-delà de la région praticable ne permet pas encore d’ouvrir une première liaison. Recalculer la région après chaque transformation et les charges de cette région après chaque déplacement.
2. Une charge est une entrave plausible dans un passage étroit sur l’image initiale. Une charge qui vient d’y être acheminée dans la projection peut précisément être le moyen d’ouverture. Ne plus supposer le blocage permanent hors des sites d’origine.

Essayer en plus une prévision. Pour chaque accès, estimer le reste disponible après paiement de l’accès, récupération du stock de la nouvelle région et maintien de ses occupations. Comparer à la prochaine liaison distincte la moins exigeante. Les coûts d’accès peuvent partager un tronçon, les charges peuvent être coincées et une région peut changer pendant le transport. La marge sert donc à ordonner les hypothèses, sans autoriser de coupe ni de saut dans la simulation. Recalcul direct et mêmes plafonds.

### Onze bras

L’essai de développement sur SS02 donne un quatrième crédit en 86 gestes. Les deux premières modifications semblent indispensables à ce résultat. Le pronostic sur les liaisons change la première région étudiée et économise cinq développements, avec les mêmes commandes. Prédiction à vérifier au rejeu sur les 40 ouvertures, avec budget des inventaires inclus.

| Bras | Intervention |
|---|---|
| model | Régions, révision des entraves et marge |
| prior | U791 |
| free | Autoriser dans le classement les charges encore inaccessibles |
| fixed | Chaque charge étroite garde le statut d’entrave |
| both | Les deux retraits précédents |
| myopic | Omettre l’effet de la marge |
| unreserved | Ne rien retenir pour les obligations locales futures |
| spent | Omettre ce que l’accès procure |
| direct | Même hypothèse par inventaire direct |
| first, permuted | Première offre admissible et permutation |

Comparer les crédits, les gestes, les effets et les coûts séparément. Mesurer model − free − fixed + both. Les autres jeux de développement, le témoin intact, les résultats de C et le jury gardent leur statut. Aucun savoir externe à l’épisode ni changement par défaut.

```sh
node --test tests/unified/common-provision.test.mjs
node scripts/unified/provision-projects.mjs ../u-lab/U792-matrix model,prior,free,fixed,both,myopic,unreserved,spent,direct,first,permuted 4
```
