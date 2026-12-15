# Lot 03 · Découvrir une condition après une contradiction

**Décision du 15 décembre 2026.** Conserver le calcul hors du chemin de décision. La nouvelle opération prédit un effet sur des configurations inédites dans le banc synthétique. Sur PRSM elle n’ajoute aucune bonne prévision à la recherche directe. Avant de passer aux expériences autonomes, éprouver une meilleure description du contexte.

[Calcul TypeScript](../../../../src/sic/algebra/conditions.ts) · [Tests](../../../../tests/gsr-algebra-conditions.test.ts) · [Banc](verify.mjs) · [Mesures](results.json) · [Référence](../00/README.md)

## Comment le moteur apprend

La [mémoire](../../../../src/sic/algebra/episodes.ts) restitue les observations antérieures pour une même commande, un même rôle et une même époque. Les [contrastes](../../../../src/sic/algebra/contrasts.ts) indiquent quelles propriétés diffèrent entre deux retours incompatibles. Chaque paire doit être distinguée par au moins une propriété choisie. Le [calcul de couverture des accès](../../../../src/sic/inner-voice-access-conditions.ts) cherche les ensembles minimaux qui satisfont toutes ces obligations. Les tables conservent les sources des valeurs et les paires qui justifient chaque condition.

Les hypothèses restent séparées. [P24](../../../../src/sic/inner-voice-histories.ts) autorise une réponse commune uniquement si elles prédisent toutes la même valeur. Une combinaison jamais vue ou masquée suspend la prévision correspondante. Quand deux indices corrélés annoncent 3 et 4, le test vérifie avec [P26](../../../../src/sic/inner-voice-refutations.ts) puis par réapprentissage que chaque retour possible élimine la bonne hypothèse.

Le domaine reprend les quatre colonnes, deux conditions et seize nœuds du [protocole](../../../../tests/fixtures/gsr-algebra/protocol.json). Le budget de 28 paires couvre huit observations, 36 pour l’essai supplémentaire du leurre. Un dépassement donne un résultat incomplet. Les 256 fonctions binaires sur trois bits donnent les mêmes ensembles minimaux que [l’énumérateur du lot 00](../../../../tests/fixtures/gsr-algebra/minimal.mjs), extrait sans changer son algorithme.

## Ce qui change avant le résultat

- **Huit clics.** Au troisième retour, la première paire contradictoire distingue la valeur du voisin. Avant le quatrième clic, la combinaison position 5 et voisin 7 est inédite. La règle annonce 4, vérifié au retour. Cinq bonnes prévisions, trois abstentions. La mémorisation du contexte complet en obtient quatre et s’abstient quatre fois. Le module historique du lot 00 se trompait au troisième clic puis suspendait ses prévisions.
- **Quatre grilles synthétiques.** Le [lecteur](../../../../src/sic/algebra/contact-fields.ts) propose les quatre pixels adjacents. Seul le banc connaît la direction pertinente et la loi. Chaque orientation et palette est apprise séparément. Après huit mesures, deux positions inédites et un distracteur changé donnent huit prévisions justes sur huit au total. La recherche directe s’abstient huit fois. Échanger les deux pixels pertinents inverse le choix sur chaque grille. Retirer les observations qui soutiennent le résultat recherché suspend ce choix. Masquer le pixel pertinent suspend la prévision. Il s’agit d’une sélection hors jeu parmi deux options fournies. Aucun ticket exécuté ni transfert sans réapprentissage.
- **Archives PRSM.** Le calcul a été figé au commit `6a68cfaa2` avant le comparatif. Le banc contrôle l’empreinte publique à chaque geste sur les huit traces [RS-10L](../../sic-raisonnement-symbolique/rs10l/README.md). Il calcule les réponses avant de lire le verdict d’acquisition de la valeur. Les deux méthodes disposent des mêmes quatre mesures, du même historique, du même minimum de deux exemples et des mêmes coupures temporelles. Seuls les 132 retours avec verdict booléen sont comptés.

| PRSM | Justes | Fausses | Abstentions |
| --- | ---: | ---: | ---: |
| Recherche directe par contexte complet | 19 | 6 | 107 |
| Induction par conditions minimales | 19 | 5 | 108 |

Sur les 30 occasions avec contradiction passée, l’induction répond 21 fois. Les neuf autres préfixes contiennent une paire d’entrées identiques aux effets opposés. **Augmenter le nombre de combinaisons des quatre pixels ne peut pas résoudre ces contradictions.** La troisième trace au niveau 6 en fournit un exemple. Au même point (12, 36), le centre vaut 5, les quatre voisins valent 10. L’acquisition échoue à la révision 25 et réussit à la révision 27. Les images complètes diffèrent.

Le calcul direct a examiné 135 lignes. L’induction a comparé 69 paires et visité 144 nœuds de recherche, en plus du rappel et de la constitution des tables. Ces unités ne mesurent pas une durée. Les traces partagent le même jeu, elles ne constituent pas une épreuve indépendante.

## Suite proposée et reproduction

Conserver ce contre-exemple en développement. Comparer à budget fixé une relation déjà disponible sur la configuration complète et un événement antérieur daté. Figer les candidats avant un essai distinct. Garder PORT et la future famille indépendante en réserve.

Depuis la racine avec Node 24, exécuter `node docs/diagnostics/gsr-algebra/03/verify.mjs` et `node --test tests/gsr-algebra-conditions.test.ts`. Les contrôles des lots 00 à 02 restent applicables. Aucun solveur ajouté, aucune partie relancée, aucune modification de l’arbitrage.
