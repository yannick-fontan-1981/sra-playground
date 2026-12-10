# Lot 2 — SELE : choix du relais et trajet à vérifier

## Reprise et périmètre

Branche `codex/sic-clarity-lot-2`, base `966661d1a2537918c5bb9be20f980efafdabd2ef` incluant la PR #318. Le fichier propre `src/sic/observed-relay-route.ts` a été relu sur ce SHA exact ; blob initial `ce1ddbe48ed2e6739f866a10ad5196d0bb397826`.

**Préparation vérifiée : sept tests ciblés passent et la famille s’importe avec Node 24.22.3.** Le typecheck et le rejeu natif depuis L1 restent requis sur le SHA intégrant ces blobs. Aucun résultat de replay futur, aucune admission de champ ni hausse de note ne sont crédités ici. Le coordinateur inscrit le SHA d’intégration et le prochain reçu dans REPRISE.

Le reçu F `candidate-f-native-receipts/SELE.json`, la note F et les témoins F A1/A2/A12/A97/A117 ont été consultés avant modification. F a terminé six niveaux en 117 actions : 36 explorations publiques communes et 81 gestes propres de préparation de relais. Les stratégies propres comprennent 20 sélections de contrôle, 14 recherches d’apparence reconnue, 42 rotations d’alignement et 5 lancements préparés. Trace F : `941cbea74f1ad8c0abaddba4eb08eaf8bb84fbae41c54ecad9e5eb910868ed1f`.

La note historique reste **2,5/5 sur A12 et A117 seulement** : clarté 2,5 ; fidélité 3 ; continuité 2,5 ; preuve 2,5 ; couverture décisive 2 (10/25). Empreinte des échantillons : `a6fed7e4bb7f5958dd6df3ca445d784a7d4845f5263022e55b146d784afd6eec`. Ce périmètre n’est pas une revue des 117 textes.

## Lien manquant et faits réellement consommés

Le premier choix propre veut orienter un relais encore inachevé dans la route, mais le composé F dit seulement « selected control », « required piece » et « next piece ». Le lecteur doit retrouver seul le contrôle en bas, le relais associé dans le circuit, puis le destinataire de ce relais. Le producteur dédié conserve désormais ces trois objets séparément.

`chooseRelay` choisit le premier maillon dont la correspondance avec un contrôle est inconnue ou dont la direction enregistrée diffère de la direction requise. Pour une sélection inconnue, il essaie le premier contrôle sans correspondance : ce clic ne prouve pas encore qu’il agit sur le relais souhaité. Pour une correspondance visible ou déjà mesurée, il nomme le contrôle et le relais réellement associés. La position dans la chaîne, les correspondances, leurs références antérieures et les directions conservées accompagnent la phrase.

Une rotation compare les deux distances autour du cycle mesuré. Le correctif capture aussi `currentDirection`, la valeur effectivement utilisée après lecture de l’apparence ou reprise de la direction mémorisée. Il ne la reconstruit pas depuis le résultat futur. La phrase distingue le nombre total de tours nécessaires, le tour immédiat et le nombre restant après cette étape. En cas d’égalité, la préférence du programme pour le contrôle avant est nommée ; elle n’est pas présentée comme un avantage physique.

Le lancement est autorisé par le décideur lorsque chaque maillon de la route a une correspondance et une direction adéquates. Le candidat parle de directions **enregistrées**, car certaines viennent d’un tour projeté puis accepté, plutôt que d’une nouvelle mesure visuelle indépendante. Le trajet demeure prévu ; l’activation du récepteur est encore à constater.

## Même action : avant, candidat et preuve

Les extraits candidats ci-dessous proviennent du producteur et de ses tests avec les centres et l’ordre de la route F. Les boîtes des contrôles et la calibration de ces tests sont des fixtures : elles ne constituent pas une inspection visuelle du reçu F. L’émission native doit être relue après replay.

### SELE L6 A97 — sélectionner le contrôle du premier relais

F composé : « The visible line connects the selected control to the required piece so the selection can verify the connection of the next piece. » Check absent.

Le candidat nomme le relais au pixel (29,12), son destinataire au pixel (34,25), puis le contrôle au pixel (21,53) relié au premier relais. Le clic vérifie la sélection de ce relais avant sa rotation. Le Check confronte le relais qui change d’apparence à la correspondance attendue. Il ne confond pas le destinataire du maillon avec le relais commandé.

Faits F : `slot=1`, `linked=true`, `bound=true`, aucune direction encore reconnue au début de L6 ; la correspondance du contrôle 1 est le corps `support:df074c897a903fc68b0d25ad9d5d01f15805571153440c545c3f05b7d021542c` au point natif (28,11). Le premier maillon rejoint (33,24), direction requise 7. Commande native `ACTION6(20,52)`.

Ref : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:97:frame:a5ad272881f47352` ; SHA du certificat F `33316aad8ca75858bd563f05aeb6f233cf287a9524abc3b1c843fca8ad718bb3`. Ligne détaillée F : offset 140129886, 583393 octets, SHA `b932313fc1d56c3d0c0ae357a95436fded2780136efa0ac8b250193af2a7baad` dans l’artefact lot 15 de F.

### Préparation en plusieurs tours — cas de causalité ciblé

Le test conserve un maillon demandant deux tours dans un sens contre quatorze dans l’autre, avec un cycle de seize directions. Le nouveau Why nomme les commandes et les deux sites : « Right requires 2 turns to align the relay… Left requires 14 turns… ». Le Check dit qu’un tour supplémentaire doit encore rester après ce clic ; il ne prétend pas que le relais pointe déjà sur son destinataire. Un changement de la direction immédiate rend le certificat détaillé inéligible. Ce cas est un test synthétique du producteur, pas un numéro d’action F inventé.

### SELE L6 A117 — lancement de la chaîne complète

Hérité : « The 5 relay settings match the shortest chain found using measured headings. SIC can now test the complete route with one launch. » Le Check hérité demande de suivre le signal jusqu’au récepteur puis la progression.

F composé : « All 5 observed orientations match the shortest route so the launch can test the planned route. » Check absent. Observed : « SIC completed level 6. »

Le candidat commence par les cinq orientations enregistrées qui correspondent à la route la plus courte trouvée avec les orientations mesurées. Il expose ensuite la chaîne dans son ordre réel :

| Rôle | Pixel affiché | Direction cible interne / contrôle |
| --- | --- | --- |
| Source | (4,12) | Direction source mesurée |
| Relais 1 | (29,12) | 7 / contrôle 1 |
| Relais 2 | (34,25) | 5 / contrôle 2 |
| Relais 3 | (56,34) | 15 / contrôle 4 |
| Relais 4 | (46,9) | 11 / contrôle 3 |
| Relais 5 | (16,21) | 9 / contrôle 0 |
| Récepteur | (9,39) | Destination finale |

La phrase conclut « Space can test the planned route. » Le Check demande de suivre le signal depuis la source, de vérifier son arrivée, le changement d’apparence du récepteur et la fin officielle. Aucun de ces événements attendus ne devient un résultat acquis avant le lancement.

Preuve F : `directions={0:9,1:7,2:5,3:11,4:15}` ; l’ordre des contrôles dans les cinq maillons est `[1,2,4,3,0]`. Ref `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:117:frame:30410dfcaedc29a9` ; SHA du certificat F `c94fda3d58fc441ad341f999c65876b81079a5773c10c1ffbcbe3f77a92b02d7`. Ligne F : offset 146281591, 677855 octets, SHA `e24ca53d8270b674e1727399652aab25053ad7bc1a43096fb085a66e9ec4f69f`. Artefact F `choice-rationale-lot-15-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA `2703967d499175048e4131863070bc6af737b6beb0a31ba856a022376c68e55f`.

## Validation indépendante et limites conservées

**Why : candidat à revoir sur les 81 gestes natifs propres.** Les contrôles, relais, destinataires, directions enregistrées et choix du premier maillon inachevé remplacent les références génériques. L’inconnu reste inconnu pendant la recherche de phase. Une sélection sans correspondance ne devient pas une connexion prouvée.

**Check : candidat à revoir séparément.** La sélection vérifie le relais qui répond, la phase compare l’apparence à une direction reconnue, la rotation distingue l’étape et son but, le lancement suit toute la chaîne. Le nouveau module n’invente aucune réussite et conserve une attente incertaine lorsque l’apparence n’est pas reconnue.

**Observed : héritage conservé tant que le candidat commun perd un fait utile.** A117 omet encore le récepteur qui change sur le même plateau et le signal suivi le long des cinq maillons. Les candidats génériques aux étapes intermédiaires restent à comparer à la confirmation de sélection, à la direction reconnue ou à la direction seulement projetée. Le correctif n’écrit pas de nouveaux résultats dans le producteur commun.

Les 36 explorations publiques restent hors correction propre. A12 offre déjà une chaîne précise et un résultat négatif borné à cette disposition ; ce progrès doit être préservé. A1/A2 et leurs Check absents sont consignés pour l’intégration commune, sans modifier ni router le producteur selon le code de jeu.

## Preuves, tests et intégration commune

La famille propre cadre source, relais, récepteur et contrôles. Pour une action non terminale, elle conserve le même instant d’animation que les régions stabilisées, ou la comparaison avant/après. Pour une victoire, le témoin garde son `frameIndex` déjà mesuré et élargit seulement son rectangle au circuit. La présence du circuit entier dans une image finale ne prouve pas que les cinq trajets ont été visibles simultanément : le signal doit être relu sur l’animation ordonnée.

À proposer pour le résultat commun : un témoin de lancement qui rattache chaque maillon réellement mesuré à son intervalle de trames, puis le changement persistant du récepteur. Test : supprimer un maillon de la trace ne doit plus produire « all 5 relay legs » ; changer seulement le résultat ultérieur ne doit pas réécrire le Why antérieur. Garder la distinction direction reconnue / direction projetée après rotation.

Sept tests passent : ordre des cinq relais ; refus d’un lancement déclaré prêt avec un relais inachevé ; contrôle/relais/destinataire distincts ; contrôle inconnu encore expérimental ; préparation en deux tours ; égalité et phase inconnue ; immutabilité du témoin. Les journaux restent dans les artefacts. Le typecheck et les tests de famille existants seront exécutés en CI.

## Prochaine action exacte dans Playground

Rejouer SELE **depuis le niveau 1** jusqu’à six niveaux : la calibration du premier niveau fait partie de la preuve. Comparer les 117 commandes et la trace F, puis relire les 117 actions dans l’ordre, en séparant les 36 explorations communes des81 choix propres. Ouvrir d’abord **L1 action 12**, puis **L2 action 1/global 37**, **L6 action 1/global 97** et **L6 action 21/global 117**. La revue du nouveau reçu devra ajouter les étapes où une phase devient reconnue, les rotations à plusieurs tours et chaque lancement final. Inscrire le SHA et la note seulement après cette lecture native.
