# Contrat proposé pour un observateur sans autorité de commande

## Frontière

Une instance suit un épisode depuis sa première observation. Le pilote conserve le contrôle exclusif de la session. Il remet à l’observateur une copie de la vue publique, puis le point réellement envoyé, puis le retour correspondant. Un changement d’épisode ferme les attentes en cours. Aucun accès à l’état du jeu, aux solutions, au futur, aux choix des autres programmes ou à la mémoire privée de SIC. Aucun appel à l’arbitre, au moteur de jeu, au stockage du solveur ou à la file de commandes. L’observateur pourrait échouer ou s’abstenir sans changer le geste.

Le prototype [observateur.mjs](observateur.mjs) reçoit des grilles stables et des coordonnées. Le banc fait les copies de jeu et contrôle le résultat officiel, hors du calcul. [indice-panneau.mjs](indice-panneau.mjs) et [contrepreuve.mjs](contrepreuve.mjs) sont deux diagnostics séparés. Ils n’arbitrent pas les propositions. La réservation d’un budget, la reconnaissance d’une ouverture opérante, la décision de revenir à l’écran précédent, le délai des effets et la vérification de non-interférence en exécution native restent à construire.

## Trois échanges ordonnés

| Moment | Informations à enregistrer | Contrôle de fidélité |
| --- | --- | --- |
| Avant tout envoi, `before()` | Empreinte de vue, candidats bruts et gains, lecture proposée, indices de demande et concurrents, sources manquantes, proposition de réponse conditionnelle et sa preuve, raisons de s’abstenir. | Conserver la proposition même si elle est écartée. Même préfixe public implique même résultat, indépendamment du scénario futur. |
| Point réellement envoyé, `sent(xy)` | Point et vue préalable, liaison visée si elle est unique, autre interprétation possible, effet attendu et échéance. | Une prévision sur le geste envoyé peut être différente du conseil. Ne jamais compter une idée comme une expérience réalisée. Refuser un second envoi sans retour. |
| Retour, `returned(rows)` | Image reçue, changement, sujet apparu, échantillon provisoire ou manquant, conflit, liaison rejetée, suspension locale et faits conservés. | Ne pas reconstruire la raison préalable. Réconcilier une seule fois, puis recalculer la proposition. Le rapporteur externe lie le résultat officiel à son envoi. |

Le journal minimal d’un fait associe le sujet visuel, le motif complet et son format, le point essayé, les deux empreintes de vue et les régions témoins. Deux valeurs égales conservent deux provenances. Un identifiant de vue sert à retrouver la preuve et à borner une suspension. Il ne déclenche aucune stratégie par reconnaissance d’une partie.

## Suffisance selon la décision

**Essayer.** Formuler au moins une attente observable et une rivale donnant des retours distincts pour le même geste. Indiquer quelle décision ultérieure changerait. Si les deux issues conduisent au même geste, l’information supplémentaire n’a pas encore de justification pour cette décision. Il peut exister un motif indépendant d’agir, par exemple une visite exigée par l’interface. Expliciter le coût en gestes, l’incertitude sur le retour et le risque de fermer l’accès à une information. Une expérience discriminante peut être trop coûteuse ou irréversible. Le prototype ne connaît pas encore ces risques de lui-même.

**Compléter.** Distinguer les actions requises pour accéder aux choix, les sujets déjà visités, les sujets dont on a un échantillon et ceux qui pourraient être demandés. Si la demande peut changer et que l’ouverture peut interdire la suite des lectures, couvrir les sujets encore plausibles est justifié pour préserver une réponse. Si elle est stable, ne pas rendre la consultation d’un autre sujet obligatoire sans preuve d’une contrainte d’accès ou d’un besoin de comparaison.

**Répondre.** À convention de reproduction directe et banque opérante supposées, le calcul requiert une demande unique, une attribution au sujet demandé conservée sans conflit de valeur, une seule correspondance exacte exploitable et un point non suspendu. On peut enlever l’autre fait au comparateur. L’égalité des pixels ne valide ni le rôle du motif ni la convention. Pour une décision irréversible, chercher les interprétations encore soutenues qui prescrivent un geste différent ou aucun geste. S’il en reste, consigner le désaccord et le contrôle possible. Une réponse commune à toutes les hypothèses conservées n’est robuste que dans ce périmètre. La construction exhaustive de ces rivales ne fait pas partie des résultats de 02c.

## Réviser au niveau du démenti

| Observation | Ce qui change | Ce qui reste ouvert ou préservé |
| --- | --- | --- |
| Clic sans effet visible au délai court | Suspendre le centre sur cette vue. | Effet différé, autres points, preuves antérieures. |
| Autre emblème au retour | Rejeter la liaison prédite pour cette commande. | Ne pas réattribuer l’échantillon. Conserver les lectures antérieures attestées sous l’hypothèse d’identité stable. |
| Emblème attendu sans valeur lisible | Soutenir la liaison. | La valeur reste inconnue. |
| Même sujet, motif incompatible | Retirer la valeur en conflit. | Conserver l’autre sujet et l’observation de liaison. Une valeur dynamique reste une hypothèse. |
| Motif absent de la banque | Ne pas le compter comme correspondance. | Une mesure réelle peut être hors des options. Conserver son origine. |
| Même barre après une visite supplémentaire | Réfuter la variation systématique annoncée dans ce contexte. | Progression sur un palier, valeur stable et décoration fixe restent compatibles. |
| Séparation des lecteurs sans mesure | Enregistrer le résultat relationnel séparément. | La mesure peut échouer. Rappel, emploi du rappel et crédit officiel ont leurs témoins propres. |
| Changement d’image après réponse | Consigner le changement. | Il faut un retour qualifié pour conclure à l’acceptation. Un échec peut porter sur la valeur, le rôle du panneau ou la convention. |

## Conditions de passage

1. Reproduire le premier écart sur les observations publiques. Documenter où le rôle est appris et consommé, ses conditions de réemploi et le premier retour susceptible de le démentir. Garder indépendants les effets acquis et les coordonnées.
2. Avant toute autorité, vérifier un flux parallèle sans influence. Comparer journaux désactivé/activé, tickets, commandes et retours identiques à entrée égale. Mesurer coût mémoire et temps, tests de retard, d’erreur et de duplication. Une absence d’effet sur les trajectoires historiques reste à démontrer en session.
3. Pour un changement futur de SIC, appliquer [AGENTS.md](../../../../AGENTS.md). Scénario réel depuis L1, au moins deux transferts distincts avec formes, couleurs, positions et commandes variées, ambiguïté et contradiction, première réutilisation et révision locale attestées dans les tickets. Respect des actions continues et des effets physiques protégés. Test du rôle dans le moteur natif et `npm run test:sic-continuity` avant intégration. Une éventuelle campagne complète relève de GitHub Actions.
4. Pour prétendre au transfert en aveugle, geler de nouveau les prédictions et les retraits avant qu’une autre cible soit conçue indépendamment. Permuter les sujets demandés et l’ordre des lectures. Comparer les premières décisions, préfixes publics, coûts, motifs d’abstention et crédits, puis rendre le verdict avant toute adaptation. Tous les exemples de 02 à 02c sont du matériel de développement.
