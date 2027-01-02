# U941b · Nécessité et suffisance locale à la frontière d’un niveau

[Prédiction et témoins](U941-protocole.md) · [U939b](U939-resultats.md) · [15 parcours](evidence/U941b-rescue.json.gz) · [Contrôle des répliques](../../scripts/unified/readiness/rescue-results.mjs) · [PC8](U931-proprioception.md)

**Les trois conservations annoncées rétablissent les crédits, les gestes et les reçus du parcours d'origine.** Les six substitutions croisées perdent toutes les cinq réussites suivantes. La première observation après crédit est identique. Les trois jeux sont des diagnostics de H sélectionnés d'après les retraits précédents. Ce test garde la même instance et les autres mécanismes qui n'appartiennent pas à ces huit familles.

| État conservé parmi les huit | CAVA | FT09 | MEMO | Fins | Gestes | CPU lecteurs (s) |
|---|---:|---:|---:|---:|---:|---:|
| Tout | 6 | 6 | 6 | 3 | 219 | 17,185 |
| Aucun | 1 | 1 | 1 | 0 | 65 | 8,733 |
| Calcul spatial | 6 | 1 | 1 | 1 | 125 | 12,466 |
| Contenu transmis entre représentations | 1 | 6 | 1 | 1 | 124 | 11,028 |
| Expériences de trajets et de signes | 1 | 1 | 6 | 1 | 100 | 10,091 |

Les 633 commandes ont été contrôlées. Les six témoins sans retrait ou avec retrait groupé retrouvent aussi les preuves du gel précédent. Les trois cas de restauration retrouvent 84, 75 et 60 commandes. La conservation d'une même famille partout ne produit qu'une fin sur trois. Le tableau compare des politiques entières et n'additionne pas les meilleurs résultats.

## Lecture pour la distillation

* **N1.** Une fonction privée a un effet sur le prochain niveau alors que le premier est déjà réussi. Le résultat concerne le module supprimé, qui peut conserver plusieurs propriétés. Les conditions sont celles du [gel 6bc83674b](https://github.com/yannick-fontan-1981/sra-playground/commit/6bc83674b44465d0499c8a5cd75a01ea9f17c65a).
* **N2.** L'invariant proposé consiste à maintenir la ressource dont la prochaine décision dépend, même si le geste local a changé. Aucun remplacement entre ces familles ne rétablit la réussite ailleurs. Une analogie par changement de contenu seul trompe sur FT09. Il faut chercher le consommateur effectif avant d'attribuer un besoin.
* **N3.** Le choix du module à maintenir appartient ici à l'examinateur. La prédiction automatique de la perte avant l'interruption, son coût et la sélection par le moteur restent à éprouver. LS19 et LS20 nécessitent d'abord une attribution distincte.

Aucun contenu copié dans un autre lecteur, aucun nouvel enseignement de K, aucun gain sur le pilote ordinaire. Les contrôles d'intégrité sont réexécutables sans lancer un jeu.

~~~sh
node scripts/unified/readiness/family-results.mjs
node scripts/unified/readiness/rescue-results.mjs
~~~
