# U815a · Laisser une mesure immédiate relever de l'initiative du modèle

[Relais F11](U810-resultats.md) · [Détection à coût borné](U813-resultats.md) · [Étude de la correspondance](U814-protocole.md) · [Conditions](../../scripts/unified/term-relay.mjs)

## Besoin et prédiction

La règle de démarrage de F11 vérifie si un projet exposé à des effets incertains prévoit un seul acteur. Si la question porte sur la transformation d'une valeur, l'absence d'un décompte d'acteurs laisse cette propriété inconnue. Elle ne rend pas pour autant l'expérience illégitime. La règle de lecture immédiate, déjà utilisée dans U796, est testable sur cette situation.

Prédictions annoncées après les diagnostics isolés. SERI devrait rester au modèle sous toutes les règles, même si son premier choix est celui de H. Sur TR87, une substitution inconnue peut être observée au prochain geste. La règle de l'acteur seul devrait céder le choix dès le départ, la règle de la lecture immédiate devrait l'accepter. Sur SS04, un acteur peut porter une initiative dont la mesure est plus lointaine. Sur SS06 et SS08, autoriser le modèle sans conditions avant le premier abandon risque de laisser au spécialiste un état ou un délai moins favorables. Ces situations ont été consultées en développement. Aucune règle ne reçoit d'identité d'origine.

## Gel de la comparaison

Un seul examen au lancement, ensuite cession définitive à H en cas d'abstention. H ne dispose d'aucune commande antérieure rejouée, aucun supplément de budget et aucun passage de mémoire de K. Le même processus isolé que celui d'U814 est chargé. Les contrôles des gestes et de leur auteur sont effectués à l'issue du parcours.

- `single` garde la politique de F11 avec la nouvelle version isolée.
- `guarded` cède tout projet contingent au spécialiste.
- `immediate` l'admet si une mesure est prévue dès la première action.
- `either` admet le projet s'il vérifie l'une au moins des deux propriétés. C'est la condition principale, annoncée avant l'expérience intégrée.
- `late` admet toutes les initiatives jusqu'au premier abandon. C'est un contre-témoin, y compris si K prend seul davantage de décisions.

Les deux propriétés ne sont consultées que pour les projets déjà qualifiés de contingents. Une absence de proposition ne devient jamais une commande. Comparer les 40 départs complets pour chaque condition. Référence antérieure F11 `single` pour les quatre premières, F11 `late` pour la dernière. Calculer sur les quatre premières l'interaction entre critères en niveaux, crédits attribuables à K et commandes. Une redondance entre critères d'admission ne doit pas être comptée comme une perte de niveaux. À choix identique, comparer l'auteur, la prévision, la date de cession et le retour. Signaler les interventions hôte.

## Commandes

```sh
node --test --test-concurrency=1 tests/unified/common-term-relay.test.mjs tests/unified/common-steering.test.mjs tests/unified/common-secondary-relay.test.mjs tests/unified/common-steering-verdict.test.mjs tests/unified/batch-index.test.mjs
node scripts/unified/term-relay.mjs ../u-lab/U815-matrix single,guarded,immediate,either,late 3
```

Périmètre A+B de développement uniquement. Les 900 formes et le témoin U447z sont conservés. Aucune proposition d'activation sur le jury.