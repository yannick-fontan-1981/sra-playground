# U824a · Restreindre un grand domaine sans dépasser le contrat

[Défaut initial](U823-interruption.md) · [Critères d'U823](U823-protocole.md) · [Intersection](../../src/gsa/knowledge/common/binding-domains.mjs) · [Interventions](../../tests/unified/binding-pages.test.mjs)

Développement sur le tirage déjà engagé dans U823. L'expansion hypothétique peut produire plus d'alternatives que n'en accepte en une fois la relation de compatibilité. La borne de 512 lignes et 512 colonnes reste inchangée. Le collecteur est celui de la reprise U823r. Cette révision n'accorde aucun nouveau droit d'essai.

## Correction

Après déduplication et à chaque poids, réserver une branche par bloc et le nombre entier de comparaisons du produit cartésien. Si le budget est insuffisant, déclarer une coupure avant toute lecture. Dans chaque bloc de lignes, intersecter les réponses des blocs de colonnes. Réunir les blocs de lignes disjoints en retrouvant les indices d'origine. Une réponse manquante interdit de conclure sur les autres blocs. Même calcul pour le témoin direct. Les petits domaines conservent leur débit et leur ordre. Aucun score ne peut reposer sur la décision partielle des seules premières lignes.

Les tests couvrent les dimensions 511, 512, 513, 1 024 et 1 025, les deux axes simultanés, le refus du dernier bloc, les limites de tests, d'arêtes et de branches, les identités après sélection et le contrôle de déduplication. L'exception reproductible du lecteur antérieur est injectée au bord du contrat pour tester l'examinateur.

## Comparaison

Reprendre l'intégralité des conditions et des deux présentations du même tirage, sans relancer le générateur aléatoire. Mesurer les exceptions, les coupures, les budgets et les différences de gestes, y compris les parcours sans erreur préalable. Rejouer dans un second processus et vérifier les empreintes. Ne pas confondre la récupération d'un échec logiciel et un progrès sur une autre réserve. La contribution de la stratégie reste à confirmer après cette correction sur d'autres situations.

```sh
node --test --test-concurrency=2 tests/unified/correspondence-verdict.test.mjs tests/unified/correspondence-judge.test.mjs tests/unified/correspondence-world.test.mjs tests/unified/operation-window.test.mjs tests/unified/response-strata.test.mjs tests/unified/response-revisit.test.mjs tests/unified/term-deficits.test.mjs tests/unified/common-term-relations.test.mjs tests/unified/common-term-readings.test.mjs tests/unified/correspondence-reserve.test.mjs tests/unified/deficit-revisit.test.mjs tests/unified/isolated-rejection.test.mjs tests/unified/binding-pages.test.mjs
node scripts/unified/correspondence-challenge.mjs retest ../u-lab/U824-repair 4 ../u-lab/U823-C
node scripts/unified/correspondence-challenge.mjs repeat ../u-lab/U824-again 4 ../u-lab/U824-repair
```

55 tests avant le gel. Même dossier source d'origine que dans [la reprise](U823-interruption.md). Aucune modification des formes, des plafonds, du pilote historique ou du jury.