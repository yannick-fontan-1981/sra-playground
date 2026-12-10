# HPDL et MIND — corrections propres avant rejeu

Branche : `codex/sic-clarity-lot-4`. Base : `745d9eb4618e91b1188c01d86f503f8eb59ace42`. Les blobs de cette remise doivent recevoir un nouveau SHA avant les rejeux. Aucune note n’est attribuée à un parcours encore inexécuté.

## Reçus et périmètre relus

Les reçus F, source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`, ont été relus avant toute modification. HPDL : 54 actions, 6 niveaux, trace `08163cf885f8d1190aff44dc452a0371fe491974fd30a56fba9abae96c1b2e65`. MIND : 93 actions, 6 niveaux, trace `7a9cac0f1e17d2904152b04479b45764a0834dff75c3426db1e90333f2785001`. Zéro reset et zéro undo.

La revue du parent `series-04.md`, ses JSON par jeu et leurs trois canaux ont été relus. Portée conservée : HPDL A1–3, A24–34, A51–54 ; MIND A1–8, A70–93. Les images HPDL A32/A33 et MIND A72/A75 ont été inspectées directement lors de cette correction. Les notes historiques 1,6 et 2,1 restent attachées à F.

`producer-consumers.json` vérifie les 109 compacts : `window-coverage.*` n’apparaît que dans les 54 actions HPDL ; `feedback.*` uniquement dans les 93 actions MIND. Leurs fonctions sont donc déplacées dans des modules dédiés. Les deux anciens agrégateurs remplacent seulement le bloc propre par un réexport ; leurs autres fonctions restent identiques.

## HPDL : le réglage final et le résultat de ce clic sont séparés

À L5 A32, la cible finale est gris clair, mais le clic immédiat doit faire passer la couleur de cyan à rouge. A33 poursuit le même cycle de rouge à gris clair. Le producteur conserve maintenant le numéro du récepteur, sa boîte, le point du champ, le domaine cyclique, le sens retenu et le nombre de changements encore nécessaires **après** ce clic. Ces faits viennent de l’édition choisie et de son domaine ; aucun retour exécuté n’entre dans la composition.

Le `Why` A32 composé devient notamment :

> Click should change the color at pixel (59, 29) from the cyan color to the red color. The planned setting requires 1 remaining change after Click.

La première phrase rattache ce geste au récepteur qui doit produire le gris clair. Les repères de plateau nomment `Receiver 6` et `output color` autour de la fenêtre et du contrôle réellement sélectionnés. Le nombre de commandes reste celui de la configuration complète ; une phrase précise qu’il inclut le lancement final.

Le `Check` est maintenant autonome : vérifier cyan → rouge au point `(59,29)`, puis la préservation de la séquence et des autres réglages. A33 a son propre `Check` rouge → gris clair et une raison qui annonce l’atteinte du réglage prévu. La variante de lancement demande le traitement de toutes les unités et le progrès du niveau ; elle ne décrit pas ce résultat comme déjà observé.

Les tests invoquent la vraie famille sur les publics F A32/A33 : commandes, édition et valeur attendue identiques. La même animation ne confirme pas une édition attribuée à un autre récepteur. Un changement du point ou de la valeur intermédiaire change le `Check`, en gardant distinct le réglage final.

## MIND : la saisie ne réalise pas encore la réduction du candidat complet

À L6 A72, le `Why` nomme la tuile bleue de palette au pixel `(16,54)`, son emplacement suivant `(16,46)`, puis les tuiles rouge et verte déjà présentes aux pixels `(4,46)` et `(10,46)`. Le repère de plateau nomme explicitement `Entry slot 3`. Le `Check` demande la tuile bleue dans cet emplacement et la conservation du préfixe exact.

La borne est une projection conditionnelle :

> The model predicts at most 155 remaining answers if the positional feedback contradicts the complete trial after the submission.

Elle n’est attribuée ni au clic A72 seul ni à un résultat acquis. A70 désigne les 52 candidats **compared**, pas 52 essais joués. Quand le niveau n’a encore aucune ligne de feedback, le texte dit que les 7776 réponses possibles restent disponibles ; il ne prétend pas déjà disposer d’un feedback de ce niveau. Après le retour A75, le nouveau choix A76 conserve les 104 réponses calculées depuis la vraie ligne de feedback.

## MIND : preuve durable de soumission

À A75, `knownSubmission` restait vrai après éviction du témoin par la liste des six références récentes. La vieille phrase affirmait un feedback antérieur, alors que le témoin pertinent au changement de niveau était une acceptation.

Un champ de preuve, `submissionEvidence`, conserve désormais la commande, les références avant/après, les valeurs soumises et le type du retour (`feedback` ou `accepted`). Il est créé seulement sur une séquence complète visible avant la commande, avec la commande réellement émise. L’acceptation nécessite le progrès officiel ; le feedback nécessite la ligne correspondante et la ligne d’entrée vidée. Le champ est conservé par la mémoire d’interface déjà utilisée pour changer de niveau.

La sélection continue de dépendre de `local.submission`, sans consulter ce nouveau témoin. Le certificat ajoute les deux vraies références au moment de réutiliser la soumission. Sans témoin ou avec des références manquantes, il ne peut plus affirmer qu’un retour antérieur a eu lieu.

Sur les publics F A69→A81, les commandes restent identiques. À A75, les références de l’acceptation A69 sont encore citées alors que la référence avant A69 a quitté la liste récente. La phrase dit alors : « Space completed the earlier level with the earlier trial. » À A81, le témoin a été remplacé par le feedback A75 et la phrase peut dire qu’il a produit du feedback positionnel. Supprimer le nouveau témoin conserve la commande et retire seulement l’affirmation historique. Un progrès officiel avec une séquence avant différente ne crée pas de certificat d’acceptation.

## Validation et limites

46 tests passent dans cinq fichiers ; journal `targeted-tests-final.log`. La fixture contient 29 lignes natives F, chacune extraite de son ZIP par offset et taille et vérifiée par SHA256 avant réduction aux entrées du test. `fixture-provenance.json` conserve les pointeurs et le hash de la fixture décompressée.

Les tests de transfert existants exécutent la vraie carte compilée et les tickets natifs sur deux interfaces variant position, taille, couleurs et contrôle de soumission. Les tests de composition utilisent aussi les vrais publics F. Leur petite doublure de carte isole uniquement la classification P02/P05 inchangée ; le calcul du candidat, les commandes et les gardes proviennent de la famille réelle. Cela ne remplace pas un rejeu frais depuis L1.

`composition-preview.json` contient huit comparaisons exactes avant/après, l’hérité de la même action, les faits et les références. C’est un aperçu sur publics conservés, pas un reçu de campagne nouvelle.

Le rendu et l’admission restent inchangés. Les `Observed` génériques restent orange : HPDL A54 doit encore conserver la bande pleine et les 18 unités marquées ; MIND A93 doit montrer les cinq valeurs de la séquence acceptée. Le vocabulaire des contrôles, la notation des pixels, les numéros de récepteurs/emplacements dans la grammaire et l’explication humaine des marques de feedback restent des cas d’intégration commune. Les repères propres au plateau rendent déjà les contrôles et emplacements retrouvables.

## Prochaine action exacte

Intégrer les blobs, exécuter le contrôle TypeScript et les cinq fichiers de tests, puis rejouer HPDL et MIND depuis L1 avec les budgets F et un travailleur. Comparer les commandes, préfixes, niveaux et effets physiques ; distinguer tout changement de compteur de preuves. Relire HPDL A1–3, A24–34, A51–54 et MIND A1–8, A70–93, en jugeant `Why`, `Check` et `Observed` séparément. Associer alors les notes et les actions Playground au SHA réellement relu.
