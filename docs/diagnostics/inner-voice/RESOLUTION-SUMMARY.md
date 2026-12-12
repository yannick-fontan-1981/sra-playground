# Inner voice dans le Resolution Summary

[IV-03](iv03/README.md) relie les sept champs dans un [lecteur expérimental](iv03/IV-03.html). [IV-04](iv04/README.md) les relie dans le panneau ordinaire sur la branche. La consultation de la preuve renvoie à l'action antérieure. Seul le consommateur confirmé crée le lien inverse. Le [protocole de lecture](iv04/lecture.md) reste à réaliser auprès de nouveaux lecteurs.

**Contrat proposé.** Le lecteur doit pouvoir retrouver le moment où SIC a douté, l’observation qui a tranché et la première décision qui s’en est servie. Sur une ligne ordinaire sans doute pertinent, garder la lecture actuelle.

## Le problème visible à l’action 17 de Prismes

Dans le [relevé Chromium de la v388](https://github.com/yannick-fontan-1981/sra-playground/blob/e25949f24133052bc1c7e2c659191b28da39748e/docs/diagnostics/sic-bca-experiment/preuves/site.json), **Check** demande déjà de suivre le bord supérieur de la source gauche et les connexions des deux lecteurs. **Observed** constate que ce bord reste fixe et que les lecteurs visent désormais deux sources distinctes. Le [contrôle de la mémoire](https://github.com/yannick-fontan-1981/sra-playground/blob/e25949f24133052bc1c7e2c659191b28da39748e/docs/diagnostics/sic-bca-experiment/LIVRAISON.md) montre que SIC retire la préférence pour le lecteur reconnu à partir d’A13.

La question utile porte sur la portée de cet échec. Voici une **maquette rédactionnelle** de l’action 17, au niveau 5. Les trois premières lignes reformulent les faits archivés. Le dialogue et la révision décrivent un candidat à expérimenter.

| Moment | Champ | Texte anglais proposé |
| --- | --- | --- |
| Avant | Why | Both readers point left. At action 13, a reader with this shape split the connections. Try the left reader first. |
| Avant | Check | Watch the top edge of the left source. It should change when its symbol appears. Also check where each reader points. |
| Après | Observed | The top edge stayed still. The readers now point to different sources. |
| Inner voice | Question | Did the failed reading also rule out what I learned at action 13? |
| | Answer | No. The connections split again. I still can’t tell which source the symbol came from. |
| | Revision | Keep this reader as a candidate for splitting the connections. Leave the left source unread. |
| | Still open | Will the same shape work when both readers point to one source again? |

Afficher **Revision** uniquement si la mémoire a effectivement été modifiée ou confirmée dans ce sens. En analyse hors ligne, annoncer *Proposed revision*. A18 voit les nouvelles connexions à l’écran. Cela ne prouve aucun rappel de la préférence d’A13.

## Placer le dialogue au moment de la décision

Dans **Current decision → Resolution summary → Full timeline**, intégrer **Inner voice** à la ligne du geste, avec la question et sa réponse visibles ensemble. Réserver le dépliage aux alternatives écartées, aux preuves et à leur comparaison visuelle. Dans la vue condensée, signaler une révision importante par sa conséquence et un lien vers le geste.

- **Avant le geste**, une objection sur le choix se place après **Why**. Sa résolution justifie **Check**, qui précise où regarder et quelle observation distinguerait les hypothèses. Figer cette version dès la sélection. Une question sans réponse reste ouverte.
- **Après le geste**, une objection soulevée par le retour se place après **Observed**, **Revise** ou **Outcome**. Donner une réponse limitée aux faits disponibles. Indiquer ce qui reste valable, ce qui est retiré et la question suivante si elle est utile.
- **À la réutilisation**, ajouter **Used at** à la ligne d’origine et, au geste destinataire, expliquer dans **Why** quel fait antérieur départage les options. Relier les deux lignes avec les boutons de navigation existants. Le premier choix qui lit le fait peut survenir bien plus tard. Une simple citation ou la présence du fait en mémoire ne suffit pas. Réserver *changed the decision* à une comparaison avec retrait de cette preuve.

**Exemple de liaison à vérifier.** À A20, *“Does this failed attempt erase the diamond on the right?”* La mesure d’A19 concerne la droite et l’essai d’A20 la gauche. À A21, *“The left reader failed with these connections. Try the right reader for the missing left source.”* Vérifier séparément la lecture du fait d’A19 et l’exclusion issue d’A20 avant d’attacher les deux liens à A21.

**Autre mécanisme.** Dans le [test de LIFE où la demande est déplacée](../../migration/lot1-retained-material-parent.md), le [contrôle de la demande](../../../src/logos-engine/v6-typed-material-composition.ts) suspend le plan. Dialogue proposé avant reprise du plan, sur ce cas construit uniquement. *“Would turning the piece still serve the original request?”* — *“I can no longer match the target to that request.”* — *“Pause the turn and check the target again.”* Une suspension sans commande doit apparaître sur la décision suspendue, sans inventer de geste ni de résultat.

## Relier chaque phrase à sa preuve

Points d’insertion vérifiés sur `e2b16336`. Les ajouts de la troisième colonne sont à construire.

| Étape | Chemin actuel | Extension proposée |
| --- | --- | --- |
| Décision | [measure-and-match](../../../src/sic/measure-and-match.ts) place les faits du choix et le texte de [explain-linked-displays](../../../src/sic/explain-linked-displays.ts) dans `steps[i].resolutionExplanation`. [choice-rationale](../../../src/sic/choice-rationale.ts) contrôle la provenance de `sic.choice.v1`. | Attacher à la décision retenue la règle de cohérence, les propositions en tension, leur portée, les observations sources et le test discriminant. Construire les phrases avec ces mêmes propositions. |
| Retour | [native-resolution](../../../src/sic/native-resolution.ts) lit le choix et le retour. [main](../../../src/main.ts) les rapproche, puis [ResolutionHistory.capture](../../../src/sic/resolution-summary.ts) consigne le geste. | Conserver un verdict par proposition. Distinguer « contredit », « confirmé » et « illisible ». Enregistrer séparément l’effet réellement appliqué à la mémoire et son auteur. |
| Réemploi | [resolution-reasoning](../../../src/sic/resolution-reasoning.ts) projette le choix et les observations. | Exiger une référence du choix consommateur à la proposition précise et à sa version. Vérifier session, portée, ordre, geste et observation. Une révision d’image ne vaut pas numéro d’action. |
| Rendu | [panel](../../../src/sic/panel.ts), `renderResolutionSummary`, appelle [ordinaryPresentation](../../../src/sic/decision-reading.ts) en mode ordinaire et utilise `openAction` pour les liens. | Ajouter le dialogue au même endroit que les champs existants. En relecture, limiter les liens aux événements déjà connus à cet instant. Le moteur prend ses décisions sur les propositions, indépendamment de la langue et de l’ouverture du panneau. |

Le texte anglais doit rendre vérifiables les distinctions du moteur. Si le lecteur ne peut pas retrouver le sujet d’une phrase, l’alternative ou la preuve invoquée, consigner la lacune. Si le moteur lui-même ne connaît pas le sujet, conserver une question ouverte au lieu de compléter la phrase par conjecture.

## Critères de livraison

1. **Vérité temporelle.** Modifier seulement le retour. Les formulations antérieures restent identiques. À A17, modifier seulement les connexions, puis seulement la preuve de mesure. Chaque réponse évolue avec sa propre preuve. Une animation ambiguë ne valide aucune valeur.
2. **Provenance.** Retirer la référence consommatrice, changer de session ou substituer un fait de même valeur issu d’une autre source. Le lien correspondant et toute affirmation de réemploi doivent disparaître. Masquer le panneau doit laisser les décisions intactes.
3. **Admission éditoriale.** Contrôler séparément `reason`, `expectation` et `result` selon les [statuts existants](../../../src/sic/resolution-explanation-migration.ts). Les 87 champs historiques de Prismes sont orange. Garder **Prewritten explanation** en orange pour toute formulation préécrite, même paramétrée. Évaluer séparément chaque nouveau champ verbal du dialogue, hors des compteurs historiques. Réserver le blanc aux phrases dynamiques anglaises relues et qualifiées sur preuves. Compter les preuves manquantes à part.
4. **Lecture.** Dans Chromium ordinaire, vérifier les textes visibles, les statuts, la navigation au clavier et le retour au geste d’origine. Faire lire deux versions, avec et sans dialogue, à des lecteurs découvrant le jeu. Avant de révéler le retour, demander pourquoi agir maintenant et où regarder. Après, demander quel fait reste valide et quel choix s’en sert. Consigner les réponses, les erreurs d’attribution et le temps de lecture. À A17, attribuer le symbole à gauche ou affirmer que le rôle a été réutilisé à A18 constitue une erreur.

## Deux cas supplémentaires pour IV-03

[SS10 et SS11](SS10-SS11.md) donnent deux tests de fidélité. Sur SS10 T301, clore une série de commandes laisse l’expérience des destinations ouverte. L’objection doit rester silencieuse si le plan traite déjà ce point correctement. Sur SS11, le lecteur peut comparer A18, A36 et A54 et retrouver le test qui suit chaque approche. Rendre explicite le moment où sa commande terminale est connue. Les 240 champs du relevé SS11 restent préécrits. Chaque nouvelle phrase doit citer une preuve contemporaine du geste. L’analyse rétrospective est présentée à part.
