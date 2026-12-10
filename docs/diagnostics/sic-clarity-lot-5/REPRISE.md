# SIC clarity — lot 5 — point de reprise

## Base et périmètre

- Branche : `codex/sic-clarity-lot-5`.
- Base distante vérifiée : `966661d1a2537918c5bb9be20f980efafdabd2ef` (`main`, PR #318 intégrée).
- Source historique F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- Priorité : MOTO, VALV, GLOB. Puis CASC, DICO, GMAP, GRAV, KATA, LS20, ONDE, REWI, RSWP, SS06, SS08, SS09, TEQU, TR87, TRCP, TRIA, VC33, VOIS.
- Intégration main, campagne complète et publication différées au rapprochement des cinq lots.

## Résultat vérifié et source en préparation

- Dernière source rejouée : `aaba4cd8c5c9c4702faa8ff8f590f45b7850e6e5`, run [48466501535](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48466501535).
- Les trois reçus vérifiés donnent **18 niveaux et 193 actions**, identiques à F pour les commandes/retours publics et chaque préfixe de niveau : MOTO57, VALV57, GLOB79. Les raisons structurées manquantes passent de116 sur F à2 sur cette source (GLOB74/75, producteur commun). Ce compteur ne vaut pas admission éditoriale.
- Artefact16362459401, SHA256 `31e4a5cebc9115c13761dde60a4a146ceda761a365a52076f746ba0277ef9343`, 11063851octets. Reçus condensés : `priority-aaba4cd8-receipts.json`.
- Le typage CI a réussi. Les tests ont réellement donné **19/20**, malgré un statut CI success : le pipeline vers tee masquait l’échec. L’assertion MOTO attendait “appear” au lieu du grammatical “appears”. Le prochain workflow utilise explicitement bash avec pipefail et le test est corrigé. Ne pas certifier cette source comme entièrement verte.
- Relecture chronologique : GLOB79actions effectuée, MOTO57 et VALV57 en cours. Aucun nouveau blanc automatique. Les résultats typés propres au lot nécessitent encore le raccord commun, volontairement différé.
- Le report concaténait à tort les candidats Observed de resultClauses ; le viewer en choisit un. Les doublons du report ne sont pas un défaut UI démontré. Export corrigé pour la prochaine source, archive originale conservée.

**Corrections locales en préparation, non créditées au SHA aaba4cd8 :** continuité MOTO entre niveaux, ordre de placement versus ordre de parcours et preuves centrées sur les plots ; GLOB incertitude de position finale conservée, effet connu non appelé “unmeasured”, Why moins redondant. CASC/GMAP sont préparés dans des espaces séparés ; DICO ensuite, série distincte.

**Prochaine action exacte :** terminer la correction MOTO, vérifier les tests et le typage sur une source figée, rejouer MOTO/VALV/GLOB depuis L1 en série, puis relire les seules phrases modifiées contre leurs nouveaux reçus. Sauvegarder les verdicts Why/Check/Observed et notes sur le périmètre réellement relu. Geler ensuite CASC/DICO/GMAP.

## Première source candidate sauvegardée

- SHA candidate : `de1ed37ad7df3203f17e0b647101cfd632f94eaf`.
- Premier diagnostic sauvegardé : `110a88053e944ecba8746c38d833eaefd5df2736`.
- Workflow ciblé : [48465926307](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48465926307), source candidate ci-dessus, tests puis rejeux MOTO → VALV → GLOB en série depuis L1.
- Statut au gel : en cours ; aucun verdict de rejeu candidat encore déclaré.
- Les trois producteurs ont désormais des faits de choix et des Check composés, plus des retours mesurés typés. Le raccord de ces nouveaux Observed au rendu commun reste différé et documenté.
- Inventaire restant sauvegardé : six séries, 18 jeux, 55 comparaisons F déjà acquises ; notes inchangées, portée échantillonnée explicite.

**Prochaine action exacte :** lire les steps et artefacts du run 48465926307 ; corriger toute erreur TypeScript/test, puis vérifier le parcours public et chaque préfixe de niveau contre F. Relire les paires de phrases du rapport sans transformer automatiquement la présence d’un certificat en admission.

## Diagnostic préalable au 10 décembre 2026

Les reçus F et les notes existantes ont été lus avant tout nouveau rejeu. MOTO : 6 niveaux / 57 actions / 57 Why manquants ; VALV : 6 / 57 / 57 ; GLOB : 6 / 79 / 2. Les 116 manques signalés sont donc confirmés sur F. Ces nombres restent attachés à F.

Le checkout isolé a été préparé depuis la base exacte. Le disque workspace était saturé ; le checkout a été placé dans /tmp. L’exécuteur est ensuite devenu hors ligne avant toute modification de code ou nouveau rejeu réussi. GitHub reste disponible. Les producteurs et le contrôle ciblé ont ensuite été sauvegardés via GitHub ; le statut courant est indiqué plus haut.

Aucune note, aucune admission Why/Check/Observed et aucun résultat de campagne n’ont été améliorés sur la seule base de ce diagnostic.

## Premiers défauts ancrés

| Jeu / action globale | Texte composé F | Détail perdu | Producteur à corriger |
| --- | --- | --- | --- |
| MOTO L1 #1 | “15 pixels changed on frame 2.” | Distinguer une modification temporaire au départ d’un mouvement réellement mesuré ; conserver la limite de ce que le retour prouve. | `src/sic/arrange-turn-posts.ts` |
| MOTO L6 #57 | “SIC completed level 6.” | Entrée de la pièce dans l’ouverture de gauche avec orientation vers l’extérieur lorsqu’un témoin d’animation l’atteste. | même producteur |
| VALV L1 #1 | “72 pixels changed.” | Variations des champs 0→4, 0→4, 21→13 ; elles répondent à l’essai d’un réglage et doivent être conservées. | `src/sic/field-isolation.ts` |
| VALV L6 #57 | “SIC completed level 6.” | Libération de la réserve vers les trois récepteurs, lorsque le retour public l’atteste. | même producteur |
| GLOB L1 #1 | “312 pixels changed.” | La pièce apparaît au départ choisi et les instructions restent identiques : le programme peut ensuite être lancé pour mesurer ses effets. | `src/sic/program-origin.ts` |
| GLOB L4 #12 | complétion seule | La position finale et l’instruction surlignée doivent répondre à l’hypothèse de redirection. | même producteur |
| GLOB L6 #79 | complétion seule | Deux mouvements observés et incertitude conservée sur la condition gagnante exacte. | producteur commun : proposition d’intégration |

Preuves réutilisées : `../sic-choice-rationale-109/candidate-f-native-receipts/{MOTO,VALV,GLOB}.json`, `candidate-f-sampled-quality-corpus.json.gz`, `candidate-f-sampled-quality-legacy.json.gz`, `candidate-f-sampled-quality-ratings.json`, et notes éditoriales F. Les localisateurs exacts des membres, octets et SHA-256 sont conservés dans ces corpus.

## Prochaine action exacte

1. Sauvegarder des producteurs propres à MOTO, VALV et GLOB qui capturent les faits de choix avant l’action et les retours publics après l’action, avec tests de contradiction/absence de témoin.
2. Figer le nouveau SHA ; exécuter les trois jeux en série depuis L1, un worker, avec les budgets historiques. Conserver les journaux comme artefacts et comparer les commandes/retours et préfixes à F.
3. Relire les actions chronologiquement, valider Why, Check et Observed séparément ; ne modifier la note que pour le périmètre réellement relu.
4. Le routage des nouveaux résultats typés dans `resolution-reasoning.ts` est commun. Garder ce changement dans une proposition d’intégration et conserver l’ancien Observed orange tant que ce raccord n’est pas intégré.
5. Ouvrir ensuite la série CASC, DICO, GMAP sur les preuves existantes.

## Actions à examiner dans Playground

Compteurs globaux de la session depuis L1 : MOTO #1–6 puis #45 et #57 ; VALV #1 puis #57 ; GLOB #1–4, #11–12 et #79. Ces repères proviennent de F et devront être revalidés sur le nouveau reçu. Aucun viewer modifié n’a encore été vérifié.
