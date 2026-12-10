# SS04 — conserver le reset réel de F

## Référence vérifiée avant modification du harnais

Source F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`, artefact `16332986790`, lot 21. SHA-256 de l'archive téléchargée : `744e991e40ce0437cd5795a86b8b05b7e6d5575e3f71bc21e74949da4002a666`. Les empreintes et tailles des deux journaux complets ont été recalculées contre `receipt.json`.

Le journal brut conserve exactement **A130 → reset après A130 → A131**, au niveau 4. Il n'y a pas de commande supplémentaire numérotée 131 pour le reset. F compte **443 commandes, 1 reset, 0 undo, donc 444 opérations** sur huit niveaux. Le seul événement `stop` du journal SS04 est la fin à A443 ; aucun arrêt intermédiaire n'est inventé.

La trace des commandes seules est `edd2a72881e8a3ceb9ef474839491ececb9198884912422803ec2adda1e33340`. Elle exclut les resets. La trace des événements, qui inclut le reset et l'arrêt final, est `55f51e7df55dce4896a75039f84812f689d427f77826e220fd3fc4ddd8ef81a9`. Les deux ont été reproduites depuis les événements publics de l'archive.

## Ce que le reset démontre

Après Right à A130, l'état officiel est `GAME_OVER`. Le choix de récupération est capturé au niveau 4, à la séquence 130, avec l'observation de révision 131. Il reste 45 commandes sur le budget du niveau ; Undo n'est pas disponible. Le reset rend `NOT_FINISHED`, conserve le niveau 4 et ses trois niveaux déjà achevés. **23 pixels changent**, et le tableau retourné égale le tableau d'entrée conservé avant **A120**.

Les phrases F sont conservées séparément :

- Why : “The game ended the trial after Right. SIC has 45 remaining actions. SIC resets level 4 to restore the initial arrangement because it cannot undo the last command.”
- Check : “Check that the board matches the initial arrangement of level 4.”
- Observed : “The reset restored the initial arrangement of level 4.”

L'héritage existe seulement pour Why : “SIC reset the level to resume from a playable state after the game reported game over.” Check et Observed hérités sont absents. Leurs champs ne sont jamais remplis avec ceux de Right à A130. Cette préparation du harnais n'accorde aucune approbation éditoriale aux trois candidats.

## Modifications du lot

`scripts/sic-clarity-lot-1-recovery.mjs` indexe les commandes, récupérations et arrêts à partir du **journal brut**. Le fichier réduit place les récupérations après les commandes : son ordre ne sert donc pas d'ordre de lecture. Chaque récupération conserve son numéro d'action d'ancrage et reçoit un index d'opération distinct. Le prochain geste garde son vrai numéro public.

Le manifeste conserve maintenant les comptes de récupérations, le nombre d'opérations et `eventTrace` de F. L'extracteur vérifie ces valeurs en plus des préfixes, traces, quantités de commandes et limites déjà vérifiés. Une récupération manquante ou déplacée casse la continuité entre le tableau retourné et le tableau avant l'opération suivante. Le retour du reset est recomposé depuis ses vrais tableaux avant/après et sa cible conservée, puis comparé à la clause et aux faits natifs.

Les preuves contiennent `recoveryExamples`, une chronologie commune aux commandes et aux récupérations, ainsi que les trois comparaisons de chaque récupération. Aucun moteur, choix de récupération ou budget n'a changé. Le niveau 4 garde ses plafonds F : 56 commandes et 94 000 ms.

Le viewer propre au lot place le reset après A130 avec ses propres phrases et ses tableaux avant/après. Son installateur exige trois verdicts supplémentaires et refuse une confusion avec Undo ou A130. Le mode Summary commun repasse à la comparaison exacte lorsqu'une ligne contient une récupération : ses champs de récupération ne portent pas encore d'identifiant d'opération permettant la même garde éditoriale. Ce point reste à raccorder dans l'intégration commune ; aucun fichier de renderer commun n'a changé.

## Fixtures et vérification

`fixtures/SS04-reset-130-native-F.json.gz` conserve les lignes complètes de l'épisode A130/reset/A131, leurs offsets et SHA-256 d'origine, la référence d'entrée A120 et la vérification du journal entier. Chaque ligne sélectionnée reproduit exactement son empreinte native. `fixtures/SS04-public-events-native-F.jsonl.gz` conserve les champs publics nécessaires au recalcul des 443 commandes et de la récupération ; le test le lit en flux pour limiter la mémoire. Les projections sont déclarées explicitement ; les lignes complètes de l'épisode restent disponibles.

**9/9 tests passent** : `tests/sic-clarity-lot-1-recovery.test.mjs` et la suite existante `tests/sic-lot1-viewer-admission.test.mjs`. Les six nouveaux cas vérifient la capture native, les 444 opérations, les trois champs distincts, le rejet d'un reset supprimé/déplacé, le refus d'une cible ou preuve falsifiée et les verdicts séparés à l'installation. Les journaux sont conservés dans `/home/agent/sic-lot-1-artifacts/ss04-f-reset/`.

## Prochaine action exacte

Figer ces fichiers avec le prochain groupe incluant SS04 et ajouter `tests/sic-clarity-lot-1-recovery.test.mjs` aux tests de sa demande. Rejouer SS04 depuis L1 avec les mêmes limites F. Exiger les huit niveaux, les 443 commandes, le reset après A130 et la même trace complète des événements. Ensuite lire A130, le reset et A131 dans cet ordre et décider leurs neuf champs séparément.

Après installation du reçu, ouvrir `/sic-lot-1-review.html?game=SS04&action=130#reset-1`. Le reset est sous la commande A130 ; le bouton Next ouvre A131. Test de navigateur proposé pour l'intégration : vérifier les deux titres, les deux tableaux du reset, ses trois verdicts distincts, le maintien du texte hérité en orange et le numéro A131 après navigation. Aucun site hébergé n'est annoncé.
