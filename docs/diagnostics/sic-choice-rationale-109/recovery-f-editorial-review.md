# Candidate F — lecture indépendante des cinq récupérations

Source du moteur : **`4f9d2632957dfafcb9752a870435ca91d6ac4bc4`**, run **48395000648**. Cette revue porte sur les **15 champs exacts de cinq resets**, dans les lots 05, 06, 10 et 21. Elle ne donne pas une note globale à SS01, SS04, SS08 ou SS09 : leurs autres actions demandent leur propre lecture.

## Verdicts par champ

| Jeu | Niveau | Après action | Why | Check | Observed | Première observation utilisée pour la remise à zéro |
| --- | ---: | ---: | --- | --- | --- | ---: |
| SS01 | 6 | 279 | Retenu | Accepté | Accepté | Avant action 251 |
| SS04 | 4 | 130 | Accepté | Accepté | Accepté | Avant action 120 |
| SS08 | 7 | 379 | Retenu | Accepté | Accepté | Avant action 360 |
| SS09 | 6 | 398 | Retenu | Accepté | Accepté | Avant action 357 |
| SS09 | 8 | 648 | Retenu | Accepté | Accepté | Avant action 605 |

**Onze champs acceptés, quatre retenus.** Le reçu figé F conserve ses compteurs d'origine : cinq Why orange et dix champs sans ancienne formulation. La projection après activation des admissions vérifiées doit donner un Why blanc, quatre orange, cinq Check blancs et cinq Observed blancs. Cette projection ne remplace pas le reçu figé.

Les anciens Why restent affichés avec **Prewritten explanation** lorsque leur nouvelle formulation est retenue. Les Check et Observed n'avaient aucune ancienne phrase ; leurs formulations composées peuvent être admises séparément. Une bonne attente ou un résultat établi ne valide pas le motif du reset.

## Ce que la preuve établit

Chaque récupération conserve sa capture brute avant et après l'opération, le premier événement exécuté du niveau et le plateau observé avant cette première action. Le numéro de cette action initiale est vérifié contre les compteurs de niveau du reçu. Le plateau initial est identique, pixel par pixel, à la cible conservée par l'historique. Dans les cinq cas, le retour immédiat du reset est lui aussi identique à cette cible, dans le même niveau.

Le texte **“The reset restored the initial arrangement of level …”** repose donc sur une comparaison des observations. Il n'est déduit ni du nom de l'opération, ni d'une commande suivante, ni de la victoire ultérieure. Le contrôle refuse un pixel retourné différent, une capture initiale substituée ou l'absence de cette capture.

Le panneau de preuve permet désormais de comparer **Initial arrangement**, **Before recovery** et **After recovery**, puis de rejoindre la première action dont le plateau avant geste a fourni la cible. Les observations qui motivent le reset gardent leurs liens séparés.

## Exemples et questions ouvertes

### SS04 L4, reset après action 130

Ancien Why : “SIC reset the level to resume from a playable state after the game reported game over.”

Composé accepté : **“The game ended the trial after Right. SIC has 45 remaining actions. SIC resets level 4 to restore the initial arrangement because it cannot undo the last command.”**

Le retour officiel de Right, les 45 actions restantes et l'indisponibilité d'Undo sont des faits retenus avant le reset. Ils expliquent le choix de récupération. Le texte ne prétend pas avoir découvert la cause physique de la défaite ; cette question appartient à l'explication de l'action 130. Check demande de comparer avec l'arrangement initial de L4 ; Observed constate son rétablissement sur le retour immédiat.

### SS08 L7, reset après action 379

L'ancien texte parlait seulement d'un cycle de mouvement. F conserve désormais le déplacement du réflecteur, les **deux dispositions testées**, les **quatre recherches ayant atteint leur limite**, et les deux passages qui réagissent en sens contraire à la même marque. Ce sont des gains concrets de fidélité.

Le Why reste toutefois retenu : les passages sont décrits uniquement par des lignes et colonnes de la grille logique. Le lecteur doit encore retrouver seul la branche supérieure et la branche inférieure. Il faut commencer par ces repères visibles et expliquer leur relation avec le prochain essai. Les recherches bornées n'établissent pas une impossibilité générale ; la mention de leurs limites doit rester explicite.

### SS09 L8, reset après action 648

Le texte indique les deux ensembles de positions des réflecteurs sans inventer une identité individuelle entre deux formes identiques. Il distingue correctement l'observation acquise pendant le niveau de l'arrangement initial.

Mais **“SIC has no remaining plan”** laisse la question décisive ouverte : les recherches retenues avaient trouvé des routes de **83 puis 47 mouvements**. Quel retour ultérieur a rendu la dernière route inutilisable et conduit à recommencer ? La formulation doit nommer cette invalidation. Le Why reste orange ; le résultat du reset peut rester blanc puisqu'il dispose de sa propre comparaison complète.

### SS09 L6, reset après action 398

F indique clairement **70 mouvements + 8 clics de sélection = 78 commandes**, pour **102 commandes restantes**. Il conserve le statut prédit du parcours à partir du début du niveau. En revanche, l'ancien Why mentionnait l'effet de l'appui observé ; la nouvelle formulation ne dit plus quel appui et quel effet rendent cette nouvelle route possible. Les destinations ne sont pas repérées non plus. La note de lecture retient cette perte de détail utile.

### SS01 L6, reset après action 279

Le Why composé explique que la dernière poussée a supprimé les positions permettant de pousser et que le modèle n'a trouvé aucune route parmi 97 dispositions. Il distingue une route prédite depuis un état antérieur du retour à l'état initial.

Il reste pourtant difficile pour un débutant d'identifier **“the movable piece”** et l'emplacement de poussée devenu inaccessible. Le plateau contient plusieurs pièces différentes. La prochaine correction doit nommer la pièce et son obstacle avec un repère visible, sans inventer un itinéraire initial déjà démontré.

## Source et contrôles

- `recovery-f-editorial-source-proof.json.gz` : cinq événements bruts, cinq captures initiales indépendantes, quatre reçus natifs distants exacts et leurs archives/offsets/empreintes.
- `recovery-f-editorial-judgments.json` : les 15 lectures, textes avant/après, quatre questions et motifs d'acceptation ou de retenue.
- `recovery-f-editorial-comparisons.json` et `review-recovery-candidate-f.json` : comparaisons liées aux formulations et catalogue séparé, sans activation implicite.
- `scripts/build-sic-recovery-editorial-catalogue.mjs` : vérifie les 13 producteurs contre Git au SHA figé, les cibles initiales, les retours immédiats, les textes et les contre-épreuves.
- `tests/sic-recovery-f-editorial-admission.test.mjs` : projection des 15 champs, refus d'une preuve substituée et validation indépendante des 11 attestations.

La copie de preuve finale est liée au SHA-256 des octets décompressés **`3265b6d4e8b79f7d7168d524ccfd829b9ebcca1c8b4e76795dfb1df9e45ffa59`**. Les versions de travail qui avaient une liste de lots encore croissante ne servent pas de preuve finale. Après fixation de cette copie, les 15 textes et formes ont été contrôlés de nouveau, ainsi que les observations et leurs sources ; aucun verdict éditorial n'a été changé par cette opération de liaison.
