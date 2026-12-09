# Admission éditoriale des explications dynamiques

La demande utilisateur du 9 décembre impose une amélioration de compréhension, en plus de la fidélité aux décisions. La qualification sémantique conserve ses gardes, empreintes de source, preuves antérieures, contre-épreuves et retours natifs. L'admission en blanc exige aussi une comparaison humaine séparée pour chaque canal.

Le contrôle de schéma ne juge pas la qualité d'une phrase. Il empêche simplement une absence de revue, un texte changé, une autre action ou une approbation du Why d'être présentés comme une revue du Check ou de l'Observed. Les véritables lectures et réserves restent documentées. Aucune approbation ne doit être générée automatiquement depuis la présence d'un AST, un taux de couverture ou une réussite de jeu.

## Paquet de comparaisons

Un document JSON de schéma `sic.explanation-editorial-comparisons.v1` contient `examples`. Chaque exemple lie :

- `id`, `sourceSha`, `game`, `level`, `sequence`, `channel` (`reason`, `expectation` ou `result`) et `clauseShapeSha256` à l'action native réellement relue ;
- `legacyText` (ou `null` si aucune formulation héritée n'existe), `composedText` et son `composedTextSha256` aux phrases exactes comparées ; le composé doit aussi égaler `actionReview.phrase` (ou `actionReview.why` pour la raison) du reçu relu ;
- `decisiveFacts` aux chemins des faits déterminants et `evidence` à leurs références réellement disponibles ;
- `questions.why/how/where/when`, chacun avec `applicable`, `answered` si applicable et une `explanation` concrète de ce que le texte explique ; une dimension non pertinente demande aussi une justification ;
- `grammaticalEnglish`, `understandableWithoutProofPanel`, `improvesExplanation` et `faithfulToDecision` aux conclusions de la lecture ;
- `verdict: "approved"` seulement après lecture satisfaisante, et `reviewNotes` aux raisons de ce jugement, aux corrections et à ses limites.

Le contexte peut être donné par un autre canal ou un objectif immédiatement visible : la revue doit alors désigner ce texte précis. Une hypothèse doit rester une hypothèse ; un ordre heuristique ne prouve pas que le contrôle choisi aura un meilleur effet. Les références détaillées servent à vérifier une explication déjà compréhensible.

## Liaison au catalogue

Le champ `editorialReview` de la variante concerne la raison. Les champs `expectedReview.editorialReview` et `resultReview.editorialReview` concernent leurs propres canaux. Chacun suit ce schéma :

```json
{
  "schema": "sic.explanation-editorial-review.v1",
  "reviewed": true,
  "document": "docs/diagnostics/sic-choice-rationale-109/comparisons-of-frozen-source.json",
  "sha256": "SHA-256 exact du document",
  "exampleId": "GAME:level:sequence:channel"
}
```

L'ajout du lien ne rend pas une variante admissible sans tous les contrôles sémantiques précédents. Une approbation de raison ne qualifie ni l'attente ni le retour. Une modification du document de comparaison invalide son lien jusqu'à nouvelle revue explicite.

Les rapports C et D conservent leurs qualifications historiques. Ils ne sont pas réécrits pour leur attribuer cette nouvelle revue éditoriale. Une phrase en attente reste orange si son héritage est disponible, avec **Prewritten explanation** ; cette présence reste une lacune de migration.

## Canaux indépendants, y compris lorsque Why est refusé

Un même critère peut désormais porter `reasonReviewed: false` et un canal `expectation` ou `result` explicitement admis. Les gardes communs (source, capture native, fait déterminant, forme de la branche et contre-épreuve) restent vérifiés ; seule la décision éditoriale est séparée. Le Why demeure orange ou absent. Le compteur `reviewedVariants` compte toujours les raisons admises ; `channelOnlyVariants` et `independentlyReviewedChannels` rendent visibles les admissions distinctes. Une déclaration de source sale, une empreinte périmée ou une preuve non retenue interdit les trois canaux.

L'ancienne source E reste identifiée par son SHA et ses onze empreintes dans le paquet de preuve. Une mise à jour du mécanisme d'affichage ne donne aucun droit de transférer une revue à un producteur de phrase modifié : les producteurs et le composeur restent liés à leurs empreintes, et les tests du mécanisme d'admission vérifient séparément ses nouveaux cas.
