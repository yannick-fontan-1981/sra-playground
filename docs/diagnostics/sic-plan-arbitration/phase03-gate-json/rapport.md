# Persistance des attentes de portes inconnues

## Incident et correction

Le moteur natif `e6308bba902a7e92f17cad33d83f6de86627a3df` s'arrête après
huit opérations sur le contrôle synthétique public `cargo-on-exit`, avec le
message exact `Native state requires explicit JSON values`. Le reçu de la base
publiée avait attesté une victoire en neuf opérations. Ce contrôle reste donc
une régression bloquante jusqu'à son rejeu natif sur le candidat corrigé.

La nouvelle attente de porte était persistée dans un `Step` avec des propriétés
`before` ou `after` valant explicitement `undefined` lorsqu'une porte était
occultée ou sa réponse inconnue. Le sérialiseur natif refuse cette valeur.
`JSON.stringify` l'aurait supprimée silencieusement et n'aurait donc pas
constitué une vérification suffisante.

Le commit de code `714ea005a47231a4262260adb3c734dc4cf2eeb2` rend le contrat
persisté `boolean | null`. Le constructeur normalise chaque valeur inconnue à
`null`. Le vérificateur continue à renvoyer `null`, sans confirmation, lorsque
l'attente ou l'observation manque. Les projections temporaires peuvent conserver
`undefined` : elles ne sont pas elles-mêmes persistées dans les étapes.

Le changement ne modifie ni l'apprentissage de la polarité d'une porte, ni les
conditions de maintien et de libération, ni la priorité entre familles. Il ne
contient aucun identifiant de jeu, coordonnées, couleur absolue ou parcours
spécifique dans le moteur.

## Qualification exécutée

Les deux fichiers de contrats passent : **12 tests, 0 échec**. Le test ajouté
emploie les fonctions réelles `splitNativeState` et `hydrateNativeState`, dans
les trois cas où l'avant, l'après ou les deux valeurs sont inconnus. Le contrôle
négatif constate le refus d'une propriété `undefined` explicite. Les assertions
de réfutation et d'observation inconnue demeurent inchangées dans leur sens.
La vérification TypeScript ciblée des deux modules moteur termine avec le code 0.

Le script `scripts/probe-sic-gate-persistence.mjs` reconstruit ensuite le préfixe
du reçu public. Le composant reçoit uniquement les observations et commandes
disponibles. Il produit lui-même ses actions. Le harnais compare après décision
les commandes, stratégies et empreintes publiques avant/après aux huit opérations
reçues ; il ne transmet pas le parcours au composant.

| Variante du module de portes | Préfixe public identique | Frontière de persistance après ce préfixe | Suite du composant |
| --- | ---: | --- | --- |
| `0135e9ee88788785d13d0e9fde1af217fc0a7dde` | 8/8 | Refus JSON exact après l'opération 8 | Arrêt du probe |
| `714ea005a47231a4262260adb3c734dc4cf2eeb2` | 8/8 | Encodage et décodage exacts | `WIN` à l'opération 9 |

Le probe reconstruit d'abord les huit actions reçues, puis sérialise la nouvelle
proposition. Il n'assimile pas une `Offer` brute du composant à toutes les formes
intermédiaires conservées par le moteur natif. L'état appris est aussi soumis au
véritable encodage/décodage après chaque action.

Les commandes, empreintes de sources et résultats se trouvent dans
`validation.json`. Les deux rapports détaillés sont
`cargo-persistence-reference.json` et `cargo-persistence-candidate.json`.

## Portée et reprise

Il s'agit d'une reproduction de composant et d'une qualification de persistance.
Elle n'ajoute **aucune victoire native**, aucune paire stricte et aucune preuve
de transfert d'un parcours. Aucun épisode natif chronométré n'a été lancé par
ce lot ; aucun niveau officiel scellé ni réserve privée n'a été lu.

La campagne de l'union a aussi produit douze erreurs JSON dans les vingt cas F2,
dont les quatre variantes `F2-04-B` et `F2-05-B` gagnées par la base. Elles doivent
être rejouées sur le SHA d'intégration corrigé, avec le budget inchangé de
96 opérations et 85 secondes actives. Le rejeu natif de ces contrôles, ainsi que
celui de `cargo-on-exit`, décide du rétablissement des victoires.

Le contrôle complet `npm run test:sic-continuity` n'a pas été relancé ici : sa
dépendance manquante aux définitions de niveaux SS08 avait été identifiée au
jalon précédent. Aucun fichier manquant n'a été récupéré. La validation complète
de continuité reste distincte des douze contrats ciblés exécutés.

Branche de travail : `local/sic-phase02-maintenance`. Publication et intégration
sur la branche canonique : aucune par ce lot. Le coordinateur reste seul chargé
de la sauvegarde GitHub explicitement autorisée par l'utilisateur.
