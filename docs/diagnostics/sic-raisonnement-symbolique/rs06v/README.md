# RS-06V · Ressources observées et effets attendus

[Protocole](PROTOCOLE.md) · [Lectures communes](../../../../src/sic/resource-questions.ts) · [Tests](../../../../tests/sic-resource-questions.test.ts) · [Résultats par geste](resultats.jsonl)

Les quatre présuppositions sont construites avant la recherche ou le choix dans trois lecteurs. Le calcul commun reçoit des grandeurs, des transformations proposées, des contacts, des candidats et des contributions à un ensemble borné. Il ignore le nom du jeu et le résultat du geste. Chaque hypothèse commence au statut `possible`.

## Ce que la scène permet de supposer

| Cohérence | Condition que le lecteur apporte | Portée actuelle |
|---|---|---|
| C04 · Conservation | Une pièce déplaçable a une largeur ou un jeton à placer a une marque. | Le transfert sur support lie sa prévision à la largeur de C04. La marque est confrontée au retour dans le diagnostic. |
| C06 · Exclusivité | Plusieurs candidats distincts peuvent viser une même place précise ou la dernière unité d’une réserve. | Le lecteur conserve les rivaux. Il ne déduit aucune interdiction de la seule concurrence. |
| C18 · Compensation | Un stock variable et une partie déjà affectée contribuent à une même quantité bornée. | Le retour de placement contrôle séparément les deux variations. La file et sa réserve sont comparées dans le diagnostic. |
| C19 · Substitution | Un contact est occupé et un autre corps visible pourrait y tenir. | Deux prévisions restent ouvertes. La fonction à vérifier dépend du prochain usage demandé. |

## Parcours depuis L1

| Jeu | Crédits | Gestes | C04 | C06 | C18 | C19 |
|---|---:|---:|---:|---:|---:|---:|
| HANO | 4 | 60 | 30 | 26 | 0 | 26 |
| SB26 | 8 | 124 | 116 | 34 | 116 | 28 |
| RECR | 6 | 53 | 0 | 11 | 17 | 0 |

Chaque colonne compte une observation source au plus une fois par cohérence parmi les propositions exécutées des lecteurs instrumentés. Une sélection et un placement forment une seule proposition dans HANO et deux dans SB26. Les chiffres ne s’additionnent pas. Les trois traces, les commandes, les effets et les budgets concordent avec [M](../rs06m/jeux.csv) pour **18 crédits en 237 gestes**.

- **C04**. Les 30 largeurs et les 58 marques prévues correspondent à la lecture après placement. La suite de tests comprend aussi des cas où la transformation est indisponible.
- **C06**. Le geste utilise une ressource disputée dans 17 transferts sur support, huit placements de jeton et onze affectations de la dernière unité. Un geste avec un seul candidat retenu ne prouve pas qu’il est impossible d’en placer deux.
- **C18**. Le stock diminue autant que le contenu augmente dans 58 placements de SB26 et six affectations de RECR. Onze autres affectations de RECR changent de contexte avec disparition du compteur. Le résultat reste inconnu.
- **C19**. Sur HANO, six changements d’occupant au même contact correspondent à un candidat envisagé avant la libération. Trois permettent de vérifier une suite. Aux gestes 28, 42 et 58, une pièce de largeur 11 est effectivement posée sur celle de largeur 15 qui a remplacé celle de largeur 7. Selon la contrainte d’ordre, la pièce de largeur 7 n’aurait pas pu la porter. Cette dernière comparaison est une projection. Une substitution de position ne garantit donc pas l’équivalence pour un usage donné.

Sur S5I5, la couleur commune de deux boutons ne suffit pas à établir deux contributions à un même total. BP35 et SS08 restent à examiner pour la compatibilité de contact. Aucun des trois n’a été rejoué ici. Le contrôle de chaque prémisse porte sur la formation de la question. Aucun changement de choix global ou gain de crédit n’est attribué à ces quatre conditions. Les recherches spécifiques restent en place.

Le [chargeur](native.mjs) conserve les observations avant et après. Le [vérificateur](verify.mjs) reconstruit les questions avec les seules données antérieures, retire chaque fait à tour de rôle et contrôle les suites. Typage et 414 tests ciblés réussis.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs06v'
node "$dir/verify.mjs" .sic-iv08/06M/catalogue .sic-iv08/06V
```
