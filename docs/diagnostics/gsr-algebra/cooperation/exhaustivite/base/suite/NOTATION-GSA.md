# GSA — Notation fondamentale officielle (GFN)

**Décision de nomenclature adoptée par Yannick Fontan le 19 décembre 2026.**

## Notation canonique

**𝓖 = {D̥, G̥, N̥}**

Cette écriture désigne la base génératrice candidate étudiée dans le chantier GSA de SRA-Playground. Les trois majuscules portent un cercle souscrit (et non un point, un zéro ou un indice). Le cercle est la marque graphique commune des générateurs fondamentaux.

| Symbole | Nom français | Nom anglais | Identifiant historique |
| --- | --- | --- | --- |
| D̥ | Déduction — clôture relationnelle positive | Deductive generator | `E07` |
| G̥ | Génération — constructeur successeur | Generative constructor | `S` |
| N̥ | Non-intersection — test d'absence d'intersection | Non-intersection operator | `C` (E15-13) |

## Sémantique et portée

Les symboles sont des alias notationnels exacts des schémas définis dans [B103](B103.md) :

- **D̥ (E07)** : produit le plus petit point fixe de règles relationnelles positives sûres, par jointure, projection et union des conclusions. Sans construction, les valeurs restent dans le domaine actif.
- **G̥ (S)** : construit le successeur d'une adresse naturelle ; un terme de tête +t désigne t + 1, avec la même valeur pour des occurrences de même argument. Il ne fournit ni oracle, ni choix arbitraire de noms, ni garantie générale de terminaison.
- **N̥ (C)** : teste, sur variables liées et relations closes, l'absence d'un élément commun ; les dépendances négatives visent des strates antérieures. Il ne conclut pas à une absence à partir du seul silence de données incomplètes.

La notation n'est pas une redéfinition des opérations. Les contrats, limites, coûts et régimes de B103 restent applicables. En particulier, D̥ et G̥ peuvent suffire dans certains régimes et D̥ seul dans d'autres ; la nécessité de N̥ dépend de la représentation.

**Validation de la nomenclature ≠ preuve de minimalité ou d'universalité.** L'adoption de 𝓖 ne préjuge ni du résultat des obligations scientifiques globales, ni de l'originalité mathématique de la base.

## Encodage interopérable

| Glyphe | Séquence Unicode canonique |
| --- | --- |
| 𝓖 | U+1D4D6 (MATHEMATICAL BOLD SCRIPT CAPITAL G) |
| D̥ | U+0044 + U+0325 |
| G̥ | U+0047 + U+0325 |
| N̥ | U+004E + U+0325 |

U+0325 est COMBINING RING BELOW. Conserver la séquence lettre latine majuscule + diacritique en UTF-8. Éviter la normalisation de compatibilité NFKC/NFKD lorsqu'elle supprime la distinction visuelle de 𝓖. Selon la police, le placement du cercle peut varier : vérifier le rendu lors de la composition d'une publication.

En LaTeX mathématique, une représentation typographique possible est `\boldsymbol{\mathcal{G}} = \{\underset{\circ}{D},\underset{\circ}{G},\underset{\circ}{N}\}` (avec amsmath) ; ajuster au besoin le rendu pour rapprocher le cercle de la lettre. La séquence Unicode ci-dessus est la référence textuelle.

## Mise en application

- Dans les nouveaux documents, présentations et rapports GSA, employer en priorité la notation **𝓖 = {D̥, G̥, N̥}** et expliciter la correspondance historique à la première occurrence lorsque nécessaire.
- Conserver `E07`, `S`, `C` et `E15-13` dans le code, les identifiants de contrats, les données machine, les tests et les preuves déjà enregistrées. La nomenclature historique reste un alias ASCII stable, notamment pour la reproductibilité et la recherche dans le dépôt.
- Les documents historiques ne sont pas à réécrire rétroactivement. Les nouveaux travaux citant les résultats anciens doivent conserver leur portée exacte.
- Appliquer aussi cette nomenclature aux futurs documents GSA-BIB lors de leur synchronisation avec la présente décision, sans présupposer que les symboles ou le formalisme sont inédits dans la littérature.

Cette convention est officielle **au sein du projet SRA-Playground**. Elle ne revendique ni une normalisation externe, ni l'exclusivité universelle des glyphes.
