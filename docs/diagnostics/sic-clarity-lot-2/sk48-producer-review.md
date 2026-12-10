# SK48 — producteur propre, avant rejeu

## Source relue et limites

Base de code : `966661d1a2537918c5bb9be20f980efafdabd2ef`. La signature de `ordered-contact.ts` a été revérifiée sur `34d8d42b9bde2754275a3bee7fe292e4da349b3f` : le blob source est identique, `6ed4d1b38fc348cf72acb9832b36fb7bab18f0cd`.

Les notes et reçus F ont été relus avant préparation. Source F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, 8 niveaux, 348 actions, préfixes `[19,39,33,33,33,69,80,42]`. `sic_verify_contact_order` produit 341 actions ; les six `sic_test_prepared_effects` et l'unique `sic_learn_transport_access` restent à traiter avec les producteurs communs. Les cinq cas sources sont A1, A5, A43, A307 et A348. La note historique 1,8/5 reste inchangée : les 348 nouveaux triplets n'ont pas encore été rejoués ni relus.

Le composeur `choice-ordered-contact-rationale.ts` est raccordé uniquement lorsque le producteur est `sic_verify_contact_order`. Les variantes d'autres familles passent encore par `contactChoiceRationale`. Le test de producteur vérifie cette séparation sans routage par code de jeu. Aucun algorithme, apprentissage, commande choisie, seuil, garde, rendu, grammaire ou registre d'admission ne change.

## Pourquoi cette commande maintenant

Le défaut le plus trompeur concernait la suppression hypothétique d'une commande. Les faits `omission.remaining` comptent les commandes **ultérieures de cette simulation**, alors que `step.distance` compte les commandes du parcours réellement choisi, y compris celle qui va être exécutée. L'ancien composé utilisait « remaining commands » pour les deux. La correction conserve le contre-exemple, mais le présente comme un scénario conditionnel limité à la continuation du plan sélectionné.

| Action | Avant composé / héritage utile | Correction du producteur |
| --- | --- | --- |
| A1, niveau 1 | Up n'a pas d'effet mesuré ; ni support situé ni `Check` composé. L'hérité demandait la position du support, sa pointe et les pièces proches. | Le support est situé au centre affiché `(14,39)` et sa pointe à `(23,39)`, calculés sur `rootBefore=[11,36,16,41]`, `reachBefore=22`. Le contrôle compare ces repères et les pièces, sans prédire un déplacement inconnu. |
| A5, niveau 1 | Contact dans 7 commandes ; une simulation sans Up mentionnait « 10 remaining commands ». | Le parcours courant comporte 11 commandes et commence avec Up. Le contact concerne 3 pièces après 7 commandes ultérieures. La simulation sans la commande présente exécute 10 commandes ultérieures et ne termine pas l'ordre de référence. Ces trois nombres gardent chacun leur sens. |
| A43, niveau 2 | L'hérité conservait l'extension d'une position de guide et **14** commandes du parcours. Le composé retenait **13** dans le scénario de suppression et perdait le déplacement immédiat. | Right projette la pointe de `(41,39)` à `(47,39)` sans déplacer la base `(8,39)`. `Why` distingue le parcours de 14 commandes, le contact après 2 commandes ultérieures et les 13 commandes de la simulation. `Check` garde les trois changements de position des pièces et le contrôle de l'effet transféré. |
| A307, entrée du niveau 8 | Deux supports pourraient répondre, mais aucun repère ne les distinguait. | Le producteur transmet la position actuelle de chaque base et de chaque extrémité depuis `readCrossedPiercing`. Le contrôle demande lequel bouge ; il ne choisit pas arbitrairement le support actif. Le nombre de supports possibles et les commandes d'essai admissibles utilisent les mêmes prédictions que la branche qui choisit l'essai. |
| A348, fin du niveau 8 | Une somme « 3→4 » masquait les deux ordres distincts ; « 0 remaining commands » décrivait le scénario sans le dernier Up. L'hérité situait la base, la pointe et les deux nouvelles positions. | Les deux références ont leur propre contrôle, depuis la base vers l'extrémité. Le parcours courant compte **1** commande et commence avec Up ; **0 commande ultérieure** appartient uniquement à la simulation sans ce Up. Les positions nouvelles viennent des cubes et supports projetés, pas d'un décodage de l'hérité. |

Un gain d'une correspondance sur un support peut masquer une perte sur l'autre si les deux nombres sont additionnés. Le contre-exemple complémentaire conserve donc la perte temporaire, la reconstruction prévue, et le résultat de chaque support, même lorsque la somme totale ne change pas.

La simulation d'une suppression peut aussi finir correctement (`omission.result=complete`). Le texte annonce ce résultat et ne transforme pas l'étape en nécessité universelle. Si un tel cas apparaît dans le rejeu, le choix du détour reste une question éditoriale à examiner : le candidat ne suffit pas à rendre `Why` blanc.

## Validation des trois champs

`Why` : chaque horizon est explicitement séparé. Le mouvement immédiat conserve sa base et sa pointe ; le contact ultérieur demeure ultérieur ; la simulation reste une hypothèse du modèle pour le seul parcours sélectionné. Le nombre de commandes restantes du trajet croisé est calculé `path.length-index`, ce qui évite de réafficher à chaque action la longueur initiale du préfixe.

`Check` : indépendant de `Why`. L'acquisition compare les repères observés ; la sélection vérifie les deux marques et l'immobilité des supports et pièces ; un déplacement vérifie base, extrémité, positions projetées des pièces et chaque ordre de référence. Les points d'origine et de destination utilisent les mêmes cellules et centres que le producteur hérité.

`Observed` : inchangé. Les retours génériques perdent encore l'identité du support déplacé, l'extension ou la position de la pointe, les déplacements de pièces et la confirmation simultanée des deux ordres dans l'animation finale. Proposition commune : tester A1, A43 et A348 avec les retours physiques hérités et leurs images acquises ; le seul passage de niveau ne prouve pas à lui seul les deux ordres. Les textes hérités concernés restent orange. `resultClauses` contient des alternatives et n'est pas une duplication du rendu Playground.

Aucune qualification blanche n'est enregistrée par ce paquet. Le futur reçu sur un SHA figé et la lecture chronologique native décideront des verdicts.

## Tests et reprise

Onze contre-exemples ciblés couvrent les données F, l'absence d'effet connu, les trois horizons de A43, les deux références, gain et perte simultanés, une suppression réussie, les guides fixes, le destinataire inconnu, les preuves étrangères et le maintien du producteur commun pour une autre famille. Le test de géométrie réutilise les **45 retours publics** de `sic-crossed-selection-public.json.gz`, source `e246862b84f8d2d2392a754d2dd7f57eb120095b`, avec le layout retenu, comme le chemin natif. Il n'est pas présenté comme un nouveau rejeu F. La petite géométrie du test numérique A348 est explicitement synthétique ; les positions du prochain natif restent seules admissibles pour sa revue.

Les **onze contre-exemples actuels passent**. Un lancement antérieur, avant l'ajout du cas des guides fixes, a aussi passé les dix contre-exemples et les huit tests existants de continuité : **18/18**, sortie 0. Ces huit tests vérifient les préfixes mixtes, la relocalisation, le changement de palette et de commandes, ainsi que l'arrêt après contradiction du repère, de la pose, du rail ou du contrôle. Les relances finales ont interrompu un worker dans cet environnement ; elles ne sont pas présentées comme 19/19. Le workflow doit exécuter les dix-neuf cas ensemble sur le SHA figé. Journaux disponibles : `/tmp/sic-sk48-review/clarity.log`, `/tmp/sic-sk48-review/continuity-1.log`, `/tmp/sic-sk48-review/test-run-summary.json`, `/tmp/sic-sk48-review/tests-final.log`.

Commande : `node --max-old-space-size=512 --test --test-concurrency=1 tests/sic-ordered-contact-clarity.test.ts tests/sic-support-selection-continuity.test.ts`. Le typecheck strict ciblé a passé avant les derniers ajouts locaux ; la relance finale a été tuée par le système (137). Le typage complet et les dix-neuf tests du workflow restent donc le contrôle exact des blobs livrés.

Prochaine action exacte : figer ce producteur sur la branche, rejouer SK48 depuis le niveau 1, comparer la trace et les huit préfixes F. Lire ensuite les 348 triplets du SHA natif dans leur ordre, particulièrement les transitions entre producteurs communs et `sic_verify_contact_order`. Ouvrir dans Playground A1, A5, A43, A307 et A348 ; vérifier les positions et le scénario de suppression sur leurs preuves, sans attribuer aux captures synthétiques une valeur de reçu natif.
