# IV-07 · Témoins et contrôles

La [reprise](controls-resume.sh) reprend les commandes du [point de départ](https://github.com/yannick-fontan-1981/sra-playground/blob/db11dae04ec24b5fb6e4cb117518147ee1603148/docs/diagnostics/inner-voice/REPRISE.md). Elle a réussi localement avec Node 24.24.0, npm ci depuis le cache et Chromium 141.0.7390.0 de remplacement. Le lanceur système n'avait pas son binaire. Les 76 tests passent, de même que le contrôle TypeScript, les lecteurs et les vérifications des expériences antérieures. La continuité SIC est vérifiée sur les tickets déjà exécutés de 26 lots, 27 jeux, 175 niveaux, 8 551 commandes et 4 945 continuations. Les anciens reçus restent intacts. Les 48 cas d'IV-06 ont déjà été vus.

## Deux mécanismes distincts dans LIFE

Les 46 gestes du spécialiste SIC relèvent de `sic_material_assembly`. À A37, la pièce est orientée et le cadre initial est encore ouvert. A38 livre sans crédit. A45 puis A46 conduisent au dernier crédit. Les deux suspensions sur images construites font partie des tests de reprise. Le [contrôle complémentaire](controls-parent.mjs) compare les deux textes de suspension et rejoue le composant V6 sur ses 34 premières commandes publiques. Il accepte le cadre intact et suspend la reprise pour un cadre déplacé ou deux exemplaires ailleurs. L'identité du cadre reste en mémoire. L'[archive V6 de 49 commandes](../../../migration/lot1-evidence/final/contracts/common-positive.json) suit le parent `native:typed_material_flow` des transitions 37 à 39. Sa demande passe par `needs_pose`, puis `ready_for_delivery` avec statut en attente, puis `achieved`. La dernière transition consomme la preuve de la précédente. Ces numéros appartiennent à un autre historique.

> **Question** — Is this still the frame I chose?
>
> **Answer, one candidate** — The matching pattern is visible elsewhere. The original frame is gone.
>
> **Answer, two candidates** — Several frames match the pattern. None is the original frame.
>
> **Proposed revision** — Suspend delivery until I can identify the original frame.

Ces formulations proviennent du [reçu de projection](../iv04/life-projection.json). Elles portent chacune la mention orange *Prewritten explanation*. Les suspensions n'émettent aucune commande et n'ont ni *Observed* ni *Used at*.

## Le panneau ordinaire en trois modes

Le [run 48993595242](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48993595242) sur `f7cd657a5664b638a6e818e68122be6219723a9e` a reproduit la reprise complète et exécuté les douze parcours sur Chromium 141.0.7390.37. Les neuf tâches prévues ont réussi. Les deux tâches après gel étaient désactivées. La relecture locale des six archives retrouve les [28 empreintes indépendantes d’IV-06](../iv06/browser-fields.json) et le [rapport de comparaison](controls-browser.json) à l’octet près, artefact 16625166282, SHA-256 `befc82fc05e2c9701e39d5f0680939b0a55f9c2cbc485f8a78846f9534ce9d94`.

| Jeu | Gestes | Crédits | Séries | Avec voix (ms) | Sans voix (ms) | Fermé (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| SS11 | 80 | 0 | 20 | 24 112 | 23 541 | 21 411 |
| PRSM | 29 | 6 | 29 | 69 403 | 68 909 | 68 369 |
| LIFE | 46 | 3 | 46 | 32 474 | 32 391 | 32 508 |
| SS10 | 307 | 5 | 115 | 85 880 | 75 824 | 91 433 |

Les trois modes donnent les mêmes commandes et les mêmes résultats, 462 par mode. La durée inclut les animations. Les variations sur SS10 sont importantes et chaque mode n’a été mesuré qu’une fois, sur des machines différentes. Aucune conclusion sur le coût propre de la voix.

Le panneau fermé ne fournit aucun texte. Les panneaux ouverts donnent les mêmes *Why*, *Check* et *Observed*. Les deux premiers sont contrôlés avant l’action et dans la restitution. Le troisième est lu dans le résumé. La comparaison des textes à l’acquisition et après enrichissement revient au banc natif. Les statuts et les absences sont contrôlés séparément pour les trois champs et pour *Question*, *Answer*, *Proposed revision* et *Used at*. Le [tableau de couverture IV-06](../iv06/browser.md#couverture-affichée) est intégralement reproduit, y compris les 61 *Check* manquants de SS10. Les textes préécrits restent en orange. Aucun nouveau champ admis.

**SS11, parcours ordinaire.** Les 240 champs des 80 gestes sont préécrits. Les trois approches totalisent 21 pas. A54 prépare le contact par *Space* qui sera exécuté à A61. Le *Down* suivant l’échange d’A53 appartient à un autre parcours du banc. La navigation clavier va d’A17 à A18 puis revient à A17.

> **A54 · Question** — I have taken this route before. What would I try from row 15, column 13?
>
> **Answer** — I tried Left at A25 and Right at A43. The plan now ends with Space, a command I have not tried from that view.

**PRSM, parcours ordinaire.** A17 propose une révision. On ne voit aucun lien d’usage vers A24. La preuve de causalité du banc est à part.

> **A24 · Question** — Does either reader promise more information?
>
> **Answer** — Both point to the same unread source. I have no recalled switch to break this tie.

**SS10, parcours ordinaire.** La récupération suit la contradiction T254. La navigation va de T295 à T296 puis revient à T295. T301 distingue le transfert de la destination et T307 ferme le niveau.

> **T295 · Question** — Does a piece still need to stand on the mark?
>
> **Answer** — The reflector held the mark alone and the passage stayed open. I still need to reach the destinations.
>
> **Used at A296** — The next plan relies on the passage staying open without the departing piece.

Ces dialogues sont extraits des journaux Chromium. La vérification automatique couvre le contenu, les couleurs, l’ordre et les liens. Elle ne mesure pas la compréhension par des lecteurs découvrant les jeux. Aucune étude humaine réalisée.
