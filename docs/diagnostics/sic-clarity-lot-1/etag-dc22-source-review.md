# ETAG / DC22 — préparation de la deuxième série

## État et preuve disponible

Base de travail : `8c95f6a033e5b41f72640f8c63cdb3983c13fcc4`, branche `codex/sic-clarity-lot-1`. Le SHA natif des futures corrections sera celui du prochain gel ; ce document ne prétend pas constituer ce reçu. Aucun jeu n'a été rejoué pendant cette préparation.

Les reçus, notes et exemples F ont été lus avant les producteurs : source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`, fichiers `candidate-f-native-receipts/{ETAG,DC22}.json`, `candidate-f-sampled-quality-{corpus,legacy}.json.gz` et leurs notes. ETAG a 274 actions sur six niveaux (7/35/40/46/66/80), trace `07b73e6e24a00c5f06ad367675c145e59bac9681d2e1911becb12e7dfb537baa`. DC22 en a 630 (22/44/45/76/185/258), trace `854ad877ba896c78a9a63fb3e30bf49d1a8778c164861f1fb935abce3c706e36`.

Les notes F **1,9/5 restent inchangées**. Elles portent seulement sur ETAG A1/A131/A274 et DC22 A1/A389/A630. Cette préparation ne vaut ni lecture des deux chronologies intégrales, ni validation visuelle, ni approbation de champ. Les notes et les verdicts seront décidés après les reçus de la source figée.

## ETAG : expliquer le prochain franchissement

Seuls `surfaceChoiceRationale` et ses imports dans `choice-route-rationales.ts` changent. `rg` confirme ses deux appelants dans `switched-surface.ts` ; leur choix et leur chemin ne changent pas. Le modèle de surfaces, les étapes retenues et les témoins du contexte d'approche étaient déjà capturés.

**A131, L5.** L'anglais F disait : “The earlier crossings revealed the new exit at the opening of the following floor so the selected approach preserves the same context.” L'héritage conservait des informations plus utiles : ouverture ligne 4, colonne 5 ; cinq commandes avec le franchissement ; plancher immédiatement au-delà ; un seul candidat avec ce contexte.

La nouvelle composition de ces mêmes faits contient : “Right prepares the crossing at row 4, column 5. The route requires 4 preparatory moves before the crossing.” Elle précise ensuite que la pièce reste sur la surface courante, que le plancher cartographié continue au-delà de cette ouverture, que les franchissements comparables ont révélé une autre sortie ou la destination, et qu'un candidat parmi deux partage ce contexte. Le **Check indépendant** demande l'arrivée ligne 5, colonne 4 sur la surface courante.

Preuves : `facts.route.steps[1..5]`, `facts.remaining=5`, `facts.probe.focus.cell=[4,3]`, `facts.probeChoice={crossings:2,preferred:1,tied:1,reversals:0}`, `facts.preferredContext=true`, `facts.preferenceEvidence` et références déjà citées avant la commande. Les quatre déplacements préparatoires comprennent la commande actuelle ; le cinquième geste teste le franchissement. Le numéro d'action publique ne sert jamais d'index de chemin.

**A274, L6.** Le candidat F décrivait seulement la minimisation des mouvements. La composition proposée nomme la destination ligne 5, colonne 11, la commande Down et le test du contact terminal. Le Check sépare l'arrivée attendue du contrôle de fin de niveau. Preuves : dernier pas du chemin, `remaining=1`, `goal=true`, absence de franchissement non mesuré, et destination de la surface identique à l'arrivée projetée. La fin n'est jamais présentée comme acquise avant le retour.

Les cinq exemples F ETAG (A1/A2/A131/A195/A274), les trois textes hérités et candidats, les faits complets, les références et les empreintes des sources sont conservés dans `etag-dc22-pre-native-examples.json`. Ce fichier contient des **compositions hors rejeu**, toutes sans approbation. Il affiche le draft du producteur seul ; la continuation commune (dont le retour de A130 pour A131) sera réappliquée par la capture native et contrôlée par l’extracteur. Les coordonnées initiales sont des pixels ; celles du modèle acquis sont des cellules. Aucun convertisseur de coordonnées commun n'a été modifié.

## DC22 : conserver l'incertitude et la cible du test

Seuls `cavityAccessChoice` dans `choice-motion-rationales.ts` et son unique appelant dans `cavity-access.ts` changent. Le producteur capture maintenant la commande sélectionnée, la boîte et la couleur d'une pièce suivie lorsqu'elle est unique, les ouvertures déjà lues pour la décision et la référence du retour à reproduire. Ces données étaient utilisées dans la famille mais absentes du certificat de phrase.

**A389, L6.** F conservait 14 ouvertures candidates et le classement Left/Right, mais ne donnait aucun Check composé. L'héritage disait où se trouvent trois de ces ouvertures et conservait la question : quelle forme, s'il y en a une, Left peut déplacer ? Le nouveau producteur distingue cette identification encore ouverte du test d'entrée, puis demande séparément de vérifier un passage, un arrêt dans l'ouverture ou un maintien à l'extérieur. Il ne transforme pas une ouverture visuelle en destination confirmée.

L'ancien certificat A389 ne contient pas les boîtes des ouvertures ni l'identité unique de la pièce. **Ces données ne sont pas reconstruites depuis le texte hérité pour valider rétroactivement F.** Le nouveau reçu devra montrer les valeurs effectivement capturées. Les positions de boîtes dans le test unitaire sont expressément des fixtures, pas une nouvelle preuve native.

Lorsque la commande actuelle rejoue un retour connu avant un test encore éloigné, le Why nomme distinctement la commande de rejeu et la commande à tester. Le Check demande la reproduction du tableau connu. La comparaison de commandes est recomposée depuis `frontier.comparison` et `frontier.depth` ; aucun anglais sauvegardé n'est réinjecté.

Les branches de glissade mesurée et temporisée restent distinctes. Les arrêts temporels sont des origines `[x,y]`, ceux de la mesure géométrique `[ligne,colonne]`. Le texte les convertit en centre de la même boîte que celle qui localise la pièce suivie. Le test contrôle ce contrat pour éviter l'inversion des axes ou le mélange centre/origine.

## Vérification locale et intégration du harnais

**57 tests ciblés passent** : les deux nouveaux fichiers `sic-choice-surface-rationale.test.ts` et `sic-choice-cavity-access-rationale.test.ts`, plus les suites existantes des producteurs de route et de mouvement. Ils vérifient les préparatifs, les faits qui changent le choix formulé, l'incertitude, les coordonnées et la recomposition du certificat. Aucun moteur natif n'est lancé par ces tests.

`node --check scripts/sic-clarity-lot-1-evidence.mjs` passe. Le compilateur TypeScript local a été arrêté par l'hôte (exit 137, aucun diagnostic TypeScript). **Le typecheck de la source figée en CI reste une condition à remplir** ; un arrêt du processus n'est pas un résultat de compilation réussi. Les journaux et `etag-dc22-local-validation.json` sont dans le dossier d'artefacts local, hors dépôt.

L'extracteur sait maintenant recomposer exactement `surfaceCopyChoice`, `surfaceChoiceRationale`, `cavityAccessChoice`, `lightRouteChoice` et `survivalChoiceRationale`, en plus de KLOT/GORI. Il conserve les empreintes des producteurs et de leurs appelants. La clause, les faits, les références, la capture et la continuation doivent égaler le choix natif complet. Les autres familles gardent `sourceFactsComposeText=false` ; cette vérification ne blanchit aucun champ.

## Cas réservés à l'intégration commune

1. **ETAG Observed A131** : “8 pixels changed” perd l'arrivée sur la même surface. Test proposé : le producteur de résultat conserve l'arrivée ligne 5, colonne 4 et l'absence de franchissement, reliées aux observations avant/après.
2. **ETAG Observed A274** : la seule fin officielle perd la preuve de contact physique dans l'animation. Test proposé : distinguer la preuve de contact sur la surface mémorisée et le compteur officiel, sans déduire l'une de l'autre.
3. **DC22 Observed A389** : le compte de pixels perd le déplacement de deux pixels d'une forme verte et les deux incertitudes (contrôle direct ; entrée dans une ouverture pendant l'animation). Test proposé : conserver ces questions ouvertes, même si le tableau final paraît stable.
4. Les 372 actions DC22 de support distant et ses 237 actions d'entrée générique sur F ne sont pas couvertes par cette correction de cavité. Le rejeu et la lecture devront les inventorier séparément, sans étendre l'approbation du producteur corrigé.

## Prochaine action exacte

Le parent fige la série CD82/DC22/ETAG avec les tests nommés dans la demande. Le workflow rejoue ces jeux séquentiellement depuis L1 avec les limites F, puis compare chaque préfixe, quantité d'actions, fin de niveau et trace. Après vérification du reçu, lire intégralement ETAG A1–A274 et DC22 A1–A630 dans l'ordre, puis décider Why/Check/Observed action par action. Conserver les anciens textes orange tant qu'un détail utile reste perdu.

Entrées exactes du viewer de développement après installation du nouveau reçu : `/sic-lot-1-review.html?game=ETAG&action=1`, puis A131 et A274 ; `/sic-lot-1-review.html?game=DC22&action=1`, puis A389. Ce sont des adresses du viewer local du lot ; aucune version hébergée n'est annoncée ici.
