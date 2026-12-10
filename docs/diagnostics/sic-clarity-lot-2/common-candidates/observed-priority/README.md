# Résultats physiques des trois priorités du lot 2

**Après le témoin 046** — Les [rejeux natifs 17 et 18](native-verification.md) transportent les faits jusqu’au reçu. Le [lecteur isolé et les huit comparaisons](review.md) ont été contrôlés séparément. Les limites de transport décrites ci-dessous concernent les reçus historiques de 046.

Les cinq gestes ont **15 alternatives Observed et aucun avis favorable** sur le reçu `046ec049d8e29055889336e6fa86f8b0a376edd1`. Pour chaque geste les deux premières alternatives donnent le même compte de pixels. La troisième indique seulement si le retour confirme ou contredit la prédiction. Le panneau choisit une seule formulation. Les répétitions de l’export ne décrivent donc pas des répétitions à l’écran.

Les faits ci-dessous sont des critères de vérification. Ils ne représentent pas de nouvelles phrases émises. Les avis de Why et Check restent indépendants. Aucune modification de note ou d’admission ne découle de ce test.

## Comparaison dans l’ordre du jeu

| Session, niveau et action | Alternative 0 | Alternative 1 | Alternative 2 | Ce que conserve l’hérité et ce que les pixels permettent de vérifier |
|---|---|---|---|---|
| R11L L4 A42, geste 7 | 25 pixels, insuffisant | 25 pixels, insuffisant | Prédiction contredite, insuffisant | A41 a rendu actif le marqueur (47, 37). Après le clic en (20, 59), le motif attendu manque au centre projeté (33, 56). Le motif reste en (47, 45). Le moteur exclut le placement essayé. Le retour réfute la position prévue sans établir une absence de tout effet. |
| R11L L4 A43, geste 8 | 26 pixels, insuffisant | 26 pixels, insuffisant | Prédiction confirmée, insuffisant | Le marqueur (47, 53) devient actif. La pièce liée, l’autre pièce et le contact antérieur restent fixes. La référence de la réfutation précédente figure encore dans la décision. Il serait prématuré de conclure au déplacement. |
| R11L L4 A44, geste 9 | 99 pixels, insuffisant | 99 pixels, insuffisant | Prédiction confirmée, insuffisant | Le déplacement du marqueur en (4, 51) place le motif en (25, 44), centre projeté avec l’autre marqueur (47, 37). Cette position diffère encore de la destination finale. A45 est une nouvelle sélection. |
| UPST L3 A28, geste 5 | 30 pixels, insuffisant | 30 pixels, insuffisant | Prédiction confirmée, insuffisant | Le passage (50, 35) s’ouvre. La réserve passe de 9 à 8. Un compartiment supplémentaire devient accessible, avec deux cibles repérées avant le geste. La pièce rouge passe de (32, 35) à (46, 35). L’ouverture ne prouve pas une rencontre immédiate. La croissance observée à A29 ne doit pas être attribuée à A28. |
| CATR L5 A111, geste 64 | 73 pixels, insuffisant | 73 pixels, insuffisant | Prédiction confirmée, insuffisant | Au contrôle (11, 48), les deux échantillons s’écartent chacun de trois pixels. Le bleu reste à gauche et l’orange à droite. Le changement porte sur la proximité, sans échange de côtés. Deux pièces se déplacent comme prévu, de (41, 18) à (38, 18) et de (47, 21) à (53, 21). L’occupation passe de 4 à 5 sur 7. Six puis sept cadres ne sont occupés qu’aux deux gestes suivants. |

Les coordonnées affichées commencent à 1. Dans le [jeu de témoins](cases.json), les indices des pixels et des images commencent à 0. Les images du retour retenues dans les preuves sont respectivement les images 1, 1, 2, 1 et 6. Pour UPST A28, l’image 1 montre la porte et le tour consommé. La position finale de la pièce rouge se vérifie sur le plateau stabilisé.

## Où se perd la relation physique

1. Sur le reçu 046, [linked-group-route.ts](../../../../../src/sic/linked-group-route.ts) garde le motif manquant, la sélection ou le déplacement dans `reviewEvidence`. [compartment-growth.ts](../../../../../src/sic/compartment-growth.ts) fait de même dans `timedPassageReturn`. [observed-shared-relations.ts](../../../../../src/sic/observed-shared-relations.ts) calcule les positions et le nombre de cadres occupés dans `observedRelationOutcome`. Pour CATR le récit arrive aussi sous `nativeCheck.observed`.
2. Le chemin de [native-resolution.ts](../../../../../src/sic/native-resolution.ts) accepte déjà les faits structurés de retour. Aucun des cinq reçus ne fournit `nativeCheck.observationFacts`. Le texte hérité survit dans le retour scellé et le résumé. Le conserver ne suffit pas à reconstruire un fait structuré.
3. Dans [resolution-reasoning.ts](../../../../../src/sic/resolution-reasoning.ts), `projectResolutionReasoning` ne dispose d’aucun lecteur physique adapté aux critères `linked_group.*`, `growth_compartment.*` et `relations.*` de ces témoins. Le lecteur de `compartment.*` s’adresse à une autre famille. La projection retombe sur `observedBoardClause`, qui ne conserve ici que le nombre de pixels. [resolution-summary.ts](../../../../../src/sic/resolution-summary.ts) ajoute aussi ce constat générique dans `boardFinding`.
4. Le [composeur anglais](../../../../../src/sic/resolution-language-en.ts) fournit dans l’ordre le constat projeté, le constat de plateau et le verdict. [Le panneau](../../../../../src/sic/panel.ts) sélectionne une seule alternative qualifiée, avec repli sur l’hérité.

## Reproduire et étendre le contrôle

Le [test isolé](observed.test.mjs) a réussi ses **9 contrôles** sous Node 24.22.3 sur les sources de `170e1c1844b428b1ef33c0727fc898b3ef061dea`. Les huit fichiers cités ci-dessus ont les mêmes empreintes Git que sur 046. Le test appelle les fonctions réelles de projection et de rendu sur les reçus archivés. Il n’exécute aucune partie et ne teste pas le navigateur.

```sh
node --test docs/diagnostics/sic-clarity-lot-2/common-candidates/observed-priority/observed.test.mjs
```

Le [run 48470168870](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48470168870) contient l’artefact `16365213889` d’empreinte SHA-256 `b9bbbd6531efbaaeda8449283f4c4f64185340f293674cc0e4ff31c514e1bd54`. L’[extracteur](extract.mjs) prend le chemin du ZIP décompressé et émet le JSON sur la sortie standard. Les témoins comprennent les coordonnées de chaque ligne dans le journal décompressé et ses empreintes, les deux observations liées, les trois textes exacts et l’hérité. Les données volumineuses du geste sont compressées en gzip et encodées en base64.

L’exercice de contrôle mesure l’accessibilité d’UPST en reconstruisant la carte depuis le plateau avant A25, dont le retour est cité par A28. Les pièces viennent du cadre préalable de A28. Le test perturbe ensuite la porte sans modifier la réserve, puis la réserve sans modifier la porte. Il refuse également les mauvaises références, une image intermédiaire, un autre niveau, l’emploi prématuré de la cible à la sélection et une arrivée manquante dans CATR.

**Suite à l’intégration commune.** Conserver ces reçus comme référence des pertes. Tester les nouvelles observations sur de nouveaux reçus en rejouant les comparaisons physiques avec leurs références avant et après, sans lire la prose héritée. Un retour structuré doit expliciter les effets établis, et garder les limites du constat. Refuser une référence d’un autre geste. Réserver `findingCoversObservation` à un constat physique complet. Réexaminer ensuite séparément chaque formulation anglaise. Une variation des comptes de pixels ou un verdict seuls ne rendent pas le résultat admissible.
