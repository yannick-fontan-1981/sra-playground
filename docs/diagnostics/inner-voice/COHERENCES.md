# Cohérences du raisonnement

[IV-03](iv03/README.md) éprouve CR01, CR03 à CR06 et CR09 à CR11 selon les témoins. CR02 vérifie des provenances ciblées. CR07 compare la nouveauté d’un test sans optimisation générale de l’information. CR08 reste ouvert. CR12 prépare une candidate inactive. Les exemples du catalogue ci-dessous conservent leur statut historique.

La BCA demande ce que le monde devrait faire après un geste. Inner Voice demande ce que ce retour autorise le solveur à conclure, à conserver et à changer dans son plan. Par exemple, une commande peut ouvrir un accès sans fournir la valeur cherchée. Quelle partie du plan faut-il alors revoir ?

Les douze questions sont des **propositions** pour le *Resolution Summary*. [Le prototype](BILAN.md) éprouve CR01, formule CR02 et CR03 et vérifie certains aspects de CR11. Chaque entrée indique quand intervenir, quelle comparaison faire et quand laisser le plan se poursuivre. Les preuves concernent le moteur de départ à [e2b16336](https://github.com/yannick-fontan-1981/sra-playground/commit/e2b163365c6dbd3c8e41c51d9d56ef4502ce8864).

- **Mesuré** renvoie à un retour ou à un essai contrôlé documenté. **Local** indique ce qu'un mécanisme particulier sait déjà faire.
- **Cas à tester** signale une limite ou un contraste tiré des [lectures de la campagne F][F]. Ces situations servent à construire des tests. Elles ne démontrent aucune intervention d'Inner Voice.
- Le **silence** concerne le dialogue supplémentaire. Les faits, les contrôles ordinaires et les incertitudes restent consignés. Un manque de preuve qui empêche une décision mérite une réponse explicite.

## CR01 · Séparer les effets d’un même geste

*Do the readers now point to different sources even though I got no reading?*

Après un retour mixte, comparer séparément les liaisons avant et après le clic, puis chercher le changement qui attribuerait une valeur à une source. À A17, les lecteurs visent désormais deux sources distinctes. Aucune mesure n’est validée. Conserver cette observation, réexaminer la préférence pour cette commande et laisser la valeur inconnue. Une nouvelle animation sans liaison identifiable ne confirme aucun de ces effets.

**Mesuré.** [PRSM A17][A17] supprime le rappel de séparation dans la [mémoire locale][M]. Le [banc isolé](BILAN.md) retrouve un gain d’un geste en protégeant le rappel aussi à A18 et A20. Le coût en production reste inconnu. [WA30 A548][F] fournit un second cas à tester. La pièce bouge, mais manque la destination prévue.

## CR02 · Retrouver la provenance du fait utilisé

*Which reading tells me what belongs to the left source?*

Avant de répondre, remonter de la demande à la source, puis au geste qui a confirmé sa valeur. Après A21, le losange de gauche a sa propre preuve, indépendante de celui de droite lu à A19. Si seule la preuve de droite subsiste, rouvrir la question de gauche. Deux valeurs égales et deux provenances confirmées ne justifient aucune relecture.

**Local.** [PRSM A19–A23][P5]. **Mesuré.** À [A3, dans deux historiques dont un construit][H], remplacer la première lecture change la réponse proposée à image finale identique. Le test s’arrête au choix.

## CR03 · Justifier une répétition

*What can the same click tell me now?*

Lorsqu’une commande revient, comparer son destinataire, le manque à combler et le gain attendu. À A6, le lecteur gauche vise maintenant la source manquante. Garder le même geste. À A2, changer de lecteur. Sans changement pertinent, chercher une autre expérience. Laisser se poursuivre une répétition qui fait avancer une jauge selon une progression contrôlée.

**Local.** [PRSM A2 et A6][P]. **Cas à tester.** [S5I5 A2][F] suggère une progression. Une seule hausse ne garantit pas la suivante.

## CR04 · Distinguer contradiction et perte d’observation

*Did the piece miss the mark, or did I lose track of it?*

Si une arrivée attendue manque, vérifier d’abord l’identité de la pièce et la visibilité de la marque. Une position différente et certaine réfute l’arrivée. Si le suivi est perdu, suspendre le jugement et chercher à retrouver la pièce. Si son arrivée est visible sans ambiguïté, aucune enquête supplémentaire.

**Cas à tester.** [WA30 A548 et RECR A90][F]. **Local.** [Le contrôle de mesure de PRSM][R] distingue déjà les retours illisibles et contradictoires.

## CR05 · Revenir à l’objectif initial

*The piece now fits. Is this still the request I was trying to fill?*

Après résolution d’une sous-question, retrouver la demande d’origine, la pièce et la condition encore ouverte. Si la demande reste identifiable et la pièce bien orientée, proposer la livraison. Si la demande devient ambiguë, suspendre la reprise. Après consommation attestée et changement de demande, clore sans rouvrir la question.

**Mesuré dans LIFE.** [Transitions 37 à 39 et retours contrôlés][L]. La bonne orientation précède la livraison. Le [déplacement simulé de la demande][D] teste la suspension.

## CR06 · Vérifier que l’expérience a eu lieu

*Have I tried the push yet, or just moved into position?*

Avant d’écarter une hypothèse, retrouver la commande de contact exécutée et son retour. Si le déplacement place seulement l’acteur derrière la pièce, garder la poussée à essayer. Si une poussée a bien été exécutée et observée, traiter son résultat une fois. Ne pas interrompre une suite de préparation encore valide.

**Cas à tester.** [SKBN A91, SS02 A463 et SS08 A335][F]. Le dernier exemple distingue la sélection d’une pièce de la libération effective de la commande.

## CR07 · Choisir une expérience qui départage les hypothèses

*Which move would give different results under the two explanations?*

En présence de choix concurrents, grouper les hypothèses par retour prévu pour chaque geste réalisable. À coût égal, préférer le test qui laisse le moins de possibilités dans le pire cas, si la distinction change le plan. Si tous les retours conduisent à la même décision sûre, économiser le test.

**Local.** [DICO A35][F] sépare 360 candidats en deux groupes de 180 sous l’hypothèse d’un déclencheur unique. **Cas à tester.** [GORI A30 et LOGI A22][G] n’établissent pas ce gain.

## CR08 · Distinguer accord et identification

*Would both rules have picked that answer?*

Après une réponse acceptée, vérifier quelles règles la prédisaient avant le geste. Si les deux la prévoyaient, les garder toutes deux. À leur première divergence utile, ouvrir CR07. Si une seule règle survit parmi celles testées, borner la conclusion à cet ensemble.

**Cas à tester.** [CATL A1][F] admet deux règles pour la même étiquette. Dans [SYME A59][G], l’explication géométrique reste une interprétation.

## CR09 · Donner une durée aux acquis

*Does the gate still need to be held open?*

Avant de relâcher un appui, identifier qui en dépend encore et jusqu’à quel événement. Si une traversée reste exposée, maintenir l’appui ou chercher un essai réversible. Si tout le monde est passé et que le plan ne requiert aucun retour, lever la contrainte pour ce plan. Une réussite avec maintien laisse la nécessité du maintien ouverte.

**Cas à tester.** [M0R0 A210 et SS05 A356][F] motivent le maintien pendant une phase précise.

## CR10 · Vérifier la clôture

*The pattern matches. Has the game accepted it?*

Après un alignement, distinguer le motif visible, le changement de demande et le crédit officiel. Tant que le niveau reste ouvert, examiner une validation accessible, un délai ou un objectif oublié. Dès le crédit officiel, arrêter les essais sur ce niveau.

**Mesuré.** [PRSM A3 puis A4][P] séparent nouvelle demande et crédit. **Cas à tester.** [SB26 A124][F] soumet le motif. Cette réussite ne démontre pas que l’attente seule aurait échoué.

## CR11 · Vérifier la fidélité de l’explication

*Did that fact actually change my choice?*

Quand **Why** attribue un choix à un fait, vérifier qu’il existait avant le geste et retrouver la comparaison qui l’a utilisé. En validation, retirer ce fait seul et comparer les propositions. À décision inchangée, examiner les raisons concurrentes avant de lui attribuer un rôle décisif. Corriger une phrase excessive sans modifier un geste valide. Si seul le retour futur varie, **Why** et **Check** restent stables, **Observed** suit le retour.

**Mesuré.** [PRSM A1 et A3][V] séparent ces deux moments. **Cas à tester.** [UPST A1][G] départage deux surfaces par leur taille. Lui attribuer un gain d’information demanderait une autre preuve.

## CR12 · Délimiter une transformation du raisonnement

*When would this new rule lead me astray?*

Quand la même erreur de méthode revient, proposer une règle révisable avec ses conditions d’emploi. Par exemple, conserver séparément les effets de CR01 si chacun possède sa propre preuve. Prédire un cas de réussite, un cas ambigu et un cas qui impose de retirer le rappel. Comparer ancienne règle, candidate et retrait ciblé sur des situations réservées. Si la candidate persiste malgré une liaison clairement inchangée ou dégrade les acquis, la laisser inactive et archiver le contre-exemple.

**Mesuré localement.** [Le retrait du rappel dans PRSM][T] porte le parcours de 29 à 33 gestes. Il évalue le rappel existant dans son ensemble. Le [gain local d’IV-02](BILAN.md) porte sur une règle conçue à la main. Son acquisition et son [transfert en aveugle][B] restent à mesurer.

[F]: ../sic-bca-experiment/inventaire/lectures.csv
[G]: ../sic-bca-experiment/LACUNES.md
[P]: ../sic-bca-experiment/PARCOURS.md
[P5]: ../sic-bca-experiment/PARCOURS.md#niveau-5
[R]: ../../../src/sic/expected-coherence.ts#L57-L67
[M]: ../../../src/sic/measure-and-match.ts#L80-L101
[H]: ../sic-bca-experiment/BILAN.md#une-réponse-qui-dépend-réellement-du-passé
[T]: ../sic-bca-experiment/BILAN.md#retirer-une-preuve-à-la-fois
[B]: ../sic-bca-experiment/BILAN.md#ce-que-cette-victoire-permet-de-conclure
[L]: ../../migration/lot1-retained-material-parent.md#a-bounded-causal-trace
[D]: ../../migration/lot1-retained-material-parent.md#the-demonstrated-baseline-gap
[A17]: https://github.com/yannick-fontan-1981/sra-playground/blob/e25949f24133052bc1c7e2c659191b28da39748e/docs/diagnostics/sic-bca-experiment/LIVRAISON.md#une-attente-encore-trop-grossière
[V]: https://github.com/yannick-fontan-1981/sra-playground/blob/e25949f24133052bc1c7e2c659191b28da39748e/docs/diagnostics/sic-bca-experiment/LIVRAISON.md#ce-que-lexplication-fait-réellement
