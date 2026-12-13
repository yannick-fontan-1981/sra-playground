# LIFE · Que reste-t-il à faire quand la pièce correspond au cadre ?

## Reproduction

Depuis la racine, avec Node 24 et Python 3 disponible sous `python3`, exécuter la commande suivante. Le paramètre facultatif `--write` remplace le [reçu](life.json). La vérification ordinaire ignore les variations de durée et compare tout le reste.

```bash
node --max-old-space-size=512 docs/diagnostics/inner-voice/iv03/life.mjs
```

Le [banc](life-native.mjs) exécute deux sessions à froid sur la source de la branche `a8e59cd7`, sans et avec [observation](life-observe.mjs). Le pont Python original tourne sous CPython dans un répertoire temporaire avec les deux archives du dépôt. Seuls les paquets publics rejoignent BrowserV6Agent et le moteur SIC natif. Le solveur dispose d’un seul worker et des budgets de la [référence F](../../sic-choice-rationale-109/candidate-f-native-receipts/LIFE.json). Les commandes de référence ne lui sont jamais transmises. Les contrôles comparent après chaque niveau l’empreinte cumulative des commandes, des retours, des images d’animation et des compteurs officiels. Les deux sessions doivent aussi s’accorder sur les stratégies, les tailles de préfixes et les trois champs du résumé ordinaire. Il s’agit d’une projection avec `ordinaryPresentation`, sans certification du rendu Chromium.

Les trois premiers niveaux demandent **14, 14 et 18 gestes** dans chaque condition. Les 46 décisions unitaires proviennent de [sic_material_assembly](../../../../src/sic/material-assembly.ts). Les 138 champs sont identiques. Les admissions existantes portent sur 5 Why, 9 Check et aucun Observed. Les 124 formulations préécrites restent orange, tout comme les ajouts verbaux du laboratoire. Aucune modification de la production.

## Les deux obligations

L’adaptateur relève la demande exacte au moment de la sélection, son descripteur, la pièce et la correspondance issue d’une livraison antérieure. Il vérifie l’identité et les références de la sélection, les marques mesurées, les faits de `resolutionEvidence.choice`, le cadre encore ouvert et la preuve de la correspondance. Les phrases Why et Check des six décisions concernées sont figées avant l’envoi et comparées après coup à la projection ordinaire. La présence des marques dans le cadre se vérifie sur les images de retour avec disparition à l’origine et conservation des cadres déjà remplis. Le compteur de niveaux demeure indépendant de cette vérification.

| Moment natif | Ce que montre le reçu | Dialogue |
| --- | --- | --- |
| A34 puis A35–36 | Sélection du cadre en ligne 8, colonne 40, puis deux quarts de tour. Les marques ne correspondent pas encore. | Silence. Le verdict `fit: contradicted` concerne la proposition « les marques correspondent maintenant ». La rotation observée reste valide. |
| A37 | Troisième quart de tour. Les marques correspondent au modèle de la livraison antérieure. Le cadre d’origine reste ouvert. | Question de portée après le retour. |
| A38 | La famille compare les marques sélectionnées au modèle acquis. Le deuxième cliché de l’animation montre leur arrivée dans le cadre initial. Le niveau reste ouvert. | Silence après l’arrivée. |
| A44 puis A45–46 | Nouvelle sélection, autre cadre, ajustement en un quart de tour puis livraison et crédit officiel. | Même question à A45, silence après A46. |

À A37, le dialogue proposé s’insère après Observed.

> **Question** — The marks now fit. Have I filled the original frame?
> **Answer** — The piece is still where I selected it. The original frame is still open.
> **Proposed revision** — Keep the match. Check for the marks inside that frame when I deliver the piece.

**Used at A38** renvoie à l’utilisation de la configuration des marques. Le choix consomme cette configuration dans `visibleCore` et la comparaison aux livraisons mémorisées. La version concorde avec les marques de la pièce sélectionnée, la demande et les deux références du retour de rotation. A45 et A46 fournissent une seconde paire. SIC retrouve le même cadre à chaque décision. La mémoire du but initial conservée par l’observateur ne pilote aucune des deux livraisons. Le mécanisme SIC ne présente pas ici de dépendance native `native_composition_dependency`.

## Ce que les retraits changent

Les [contrôles](life-controls.mjs) interviennent après les deux sessions, sur des copies du premier épisode. Les propositions de composant disposent d’une commande et ne sont jamais envoyées au jeu.

- Sans la correspondance mémorisée entre les marques et ce type de cadre, la famille ne propose plus la livraison à A38 et ne propose rien d’autre. Sans la pièce sélectionnée, elle propose une sélection. Retirer seulement la mémoire du sens de rotation ou le témoin de sélection laisse la même commande de livraison. La comparaison des marques possède donc une portée plus précise que le rappel du dernier tour.
- Retirer la référence au modèle dans l’explication suspend la conclusion de correspondance et la livraison. L’observation de rotation reste valide. Changer la session, la pièce, le retour, les marques ou retirer la citation ne produit aucun faux lien Used at sur ces cinq épreuves.
- Déplacer le cadre pendant le tour ou retirer l’original et placer deux copies ailleurs suspend la livraison. La comparaison visuelle des marques au modèle antérieur reste possible. Dans les deux variantes, la famille SIC refuse déjà la poursuite, car le changement hors de la pièce et du contrôle invalide son contrôle strict du tour. Cette réaction ne permet pas de conclure que SIC possède une mémoire explicite de la demande initiale. Effacer les marques rend aussi illisibles la rotation et la correspondance. Les variantes sont construites à partir des pixels publics et ne décrivent aucun geste supplémentaire exécuté.

## Deux preuves V6 séparées

Dans le [contrat historique](../../../migration/lot1-evidence/final/contracts/common-positive.json), les transitions 37, 38 et 39 concernent une seule demande. Le parent détenu par `native:typed_material_flow` passe de `needs_pose` à `ready_for_delivery` en restant en attente, puis à `achieved`. La décision de livraison consomme explicitement la transition 38. Les numéros de cette archive ne désignent pas les mêmes gestes que ceux du banc SIC.

Une autre expérience rejoue les 34 premières commandes publiques du [jeu de données du composant](../../../../tests/fixtures/v6-typed-material-original-public.json.gz) depuis l’état vide, en vérifiant chaque proposition calculée. Après la sélection, [revalidateTypedMaterialParent](../../../../src/logos-engine/v6-typed-material-composition.ts) accepte le cadre intact, conserve son identité et refuse la reprise sur un cadre déplacé ou deux copies ailleurs. Ce composant possède déjà cette protection. Inner Voice ne l’a pas introduite.

## Coût et limites

Deux questions sur six retours examinés, quatre silences pertinents et aucun veto erroné. Les deux questions clarifient une réussite partielle déjà suivie du bon geste. Toutes deux seraient superflues comme interventions correctrices. Aucun gain en gestes. La capture conservée mesure 21,066 s puis 20,058 s et 31,511 ms directement dans les fonctions d’observation, hors copie des paquets. Une paire de temps muraux ne permet pas d’attribuer une accélération au dialogue.

Des essais exploratoires sur les six niveaux ont dépassé les ressources disponibles. Un processus s’est arrêté après 85 gestes, un autre après 104 avec une limite de 480 Mio, et l’essai à 730 Mio a été interrompu par le système. Les preuves comparatives couvrent uniquement les trois premiers niveaux. Le passage suivant devra vérifier un changement de demande indépendant du tour, où le garde de rotation ne suffit plus à expliquer la suspension.
