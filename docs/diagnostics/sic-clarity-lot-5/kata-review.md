# Série 3 — KATA, sélection, mouvement et placement

Branche : `codex/sic-clarity-lot-5`. Lecture du producteur inchangé depuis le main `966661d1a2537918c5bb9be20f980efafdabd2ef`. Référence native F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. Cette note décrit une préparation ; aucun résultat natif de la candidate n'est encore revendiqué.

## Lecture préalable et périmètre

Le reçu complet a été relu dans l'ordre : **144 commandes, 6 niveaux, 8/11/17/33/34/41 actions**, sans reset. Les faits détaillés de A1, A104, A106 et A144 et les trois comparaisons héritage/composé F de A1, A106 et A144 ont été examinés. Cette lecture du parcours n'est pas une qualification éditoriale de 432 champs : seuls les trois échantillons F disposent ici des textes appariés complets.

Le fil chronologique distingue sélectionner une pièce, mesurer un contrôle encore inconnu, appliquer une route mesurée, puis sélectionner la pièce suivante après le placement. Au niveau 6, A104 sélectionne la première pièce, A105/A106 la déplacent vers son espace, A107 sélectionne la suivante ; A114, A123 et A131 changent encore de pièce. A143/A144 sont les deux derniers déplacements vers la gauche. Le nombre de 41 commandes est le coût du plan initial pour les cinq pièces, pas le travail restant à chacun de ces gestes.

## Pourquoi le résultat générique perd la question

| Action globale | Champ | Héritage utile | Composé F et défaut |
| --- | --- | --- | --- |
| L1 A1 | Why | Sélectionner le contour de cinq cellules pour le déplacer ou le tourner vers son espace. | Une partition compatible et des cellules sans recouvrement ; le lien entre clic et contrôle du contour est trop indirect. |
| L1 A1 | Check | Changement vers la couleur de sélection, contour conservé. | Aucun Check composé. |
| L1 A1 | Observed | La pièce prend la couleur de sélection. | Un nombre de pixels changés ne répond pas à la question de sélection. |
| L6 A106 | Why | Ce déplacement doit placer le contour dans son espace à colonne 3, ligne 23, auprès des pièces déjà placées. | Le coût initial de 41 commandes est répété ; la cible locale et les quatre pièces restant à placer sont absentes. |
| L6 A106 | Check | Vérifier le remplissage de cet espace et la préservation des pièces posées. | Aucun Check composé. |
| L6 A106 | Observed | Mouvement d'une cellule vers le haut, même forme, espace attribué rempli. | Le seul compte de 250 pixels changés ne dit ni ce qui a bougé, ni ce que ce retour autorise. |
| L6 A144 | Observed | L'animation montre le dernier espace rempli et les autres pièces à leur place, puis le progrès officiel. | “SIC completed level 6.” conserve le progrès mais perd la preuve physique. |

## Correction limitée au producteur KATA

`preview-placement-clarity.ts` reçoit les poses et les contrôles utilisés par la décision existante. La sélection nomme le contour visé, sa couleur et son espace attribué ; elle demande de vérifier couleur, position et forme séparément. Le coût initial n'est plus répété lors de chaque mouvement. Une commande exploratoire garde son ordre réel parmi les contrôles non testés ici et précise si SIC l'avait déjà essayée dans une autre disposition. Le mouvement mesuré nomme départ, cible, forme projetée et pièces déjà placées. Un placement local explique les pièces suivantes ; le dernier placement explique le dernier espace du cadre.

Le retour typé `sic.preview-placement-return.v1` conserve les références exactes avant/après, la pose mesurée, la couleur de sélection, le contrôle mesuré, les invariants et, pour la complétion, l'image témoin. Il distingue une couleur de sélection prouvée d'un contour encore non suivi. Le changement de pièce exige la conservation de la pièce ajustée. La rotation garde son sens et son ancre stable ; une translation conserve sa direction par ses coordonnées mesurées. Le compteur officiel seul ne prouve pas que le cadre a été physiquement rempli.

Le producteur n'altère ni les recherches de partition et de route, ni les gardes, ni les choix, ni l'apprentissage des contrôles. Il capture leurs faits et ajoute une mesure descriptive de préservation des pièces déjà posées, sans la convertir en nouvelle garde.

Le composeur de retour est fourni **sans raccord actif au rendu commun**. Les Observed hérités restent orange. Les formes non résolues par `measureEffect` peuvent encore demander le détail hérité des cellules nouvellement couvertes : ne pas les admettre automatiquement à l'intégration.

## Exemple avant/après testé

À A106, l'héritage dit : “The outline moved one cell up. Its shape stayed the same. The outline now fills its assigned space.” Le composé F rapporte seulement le changement de pixels. Le témoin de test reprend la pose horizontale et la translation vers le haut, avec une origine/pas de grille explicitement déclarés :

> The selected outline moved from pixel (3, 28) to pixel (3, 23). The shape of the outline remained unchanged. The selected outline fills the assigned space at pixel (3, 23). The plan requires 4 remaining placements. SIC can select the next piece.

La phrase répond à la question posée par le mouvement puis ouvre la sélection suivante. Les coordonnées du test sont cohérentes avec l'héritage A106 ; elles doivent encore être retrouvées dans le nouveau reçu natif, pas supposées par transfert du test.

## Vérification et raccord commun proposés

**7/7 tests ciblés passent** dans `kata-clarity-tests.log` : placement local contre dernier placement ; sélection et suivi partiel ; égalité de pose indépendante de l'ordre des propriétés ; complétion avec image et conservation ; preuves étrangères/malformées/contradictoires refusées ; sélection suivante conservant la pièce posée ; rotation mesurée et essai répété contextualisé. Les deux tests de déplacement d'origine et de contrôle falsifié vérifient que le texte suit les faits, pas des pixels figés.

Le typage ciblé des quatre modules producteurs/composeurs GRAV et KATA a passé localement (code 0, `series3-types.log`) avant le dernier resserrement des correspondances de phase dans le lecteur. Le typage complet reste une porte de la CI du SHA gelé.

L'intégration commune proposée doit essayer `readPreviewPlacementReturn(observationFacts, beforeRef, afterRef)` puis `composePreviewPlacementReturn` avant le résultat générique, pour cette seule famille. Elle doit refuser une pose invalide, une couleur non mesurée, un effet ne correspondant pas aux poses ou une complétion sans image. Une seule alternative de résultat doit être choisie par le panneau, sans concaténer ses candidats. La sélection, le mouvement et la complétion gardent des verdicts séparés.

Prochaine action : geler le SHA de série 3 après les reçus de série 2, exécuter TypeScript puis rejouer KATA depuis le niveau 1, comparer les **144 commandes et effets publics** à F. Ouvrir **L1 A1/A2/A6/A8**, **L6 A104/A106/A107/A131/A144** (numéros globaux). Au niveau 6 : gestes locaux **1/3/4/28/41**. Vérifier aussi les essais dont la forme reste non résolue avant de qualifier leurs Observed.

La note historique **1,7/5**, limitée aux trois échantillons F, reste inchangée. Aucun champ n'est admis en blanc et aucune couverture éditoriale complète n'est revendiquée avant le nouveau reçu.

## Ancres F

Archive : `choice-rationale-lot-21-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `744e991e40ce0437cd5795a86b8b05b7e6d5575e3f71bc21e74949da4002a666`. Membre : `candidate.jsonl.audit.jsonl`.

| Action | Offset | Octets | SHA-256 de la ligne |
| --- | ---: | ---: | --- |
| A1 | 324506420 | 71189 | `d86a1cff28dda5df20638b6b5f92e961dcda597229f2a7bc9389129d6406e2cc` |
| A104 | 349205660 | 382304 | `e068ed9070c8349f90ac4b7792af479719a95be47778bbd3dd406e7a73830f2f` |
| A106 | 349836496 | 250302 | `8a444b6ae55e01a234dfb659cc06675d6e0d6bd0efd6fd1e41e54dfcda7e4667` |
| A144 | 359709233 | 403839 | `3b5ceff5128fa64728f4f1dbfbb0e3599a3d49f9f80e3323452fe45b9a08cb3e` |

A106 : `epoch:6:revision:106:frame:e53a85af9030539b`. A144 : `epoch:6:revision:144:frame:dc681805a7ec7b0a`. Les références complètes et les commandes acquises restent dans le corpus F et `remaining-inventory.json` ; le nouveau reçu aura ses propres ancres.
