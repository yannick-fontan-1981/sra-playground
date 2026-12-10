# Observed sur les trois priorités

Le [témoin 046](README.md) reproduit les trois alternatives d’origine pour cinq gestes. Le [contrôle des retours natifs](native-verification.md) vérifie ensuite la présence du fait jusque dans le reçu. Le [lecteur expérimental](candidate.mjs) compose un anglais de comparaison avec la grammaire du dépôt. Il reste hors de l’application et du registre d’admission. La phrase qui donne le nombre de pixels, celle qui répète ce nombre et le verdict de prédiction sont trois alternatives exclusives.

## Huit décisions relues

Les [paires anglaises intégrales](candidate-review.json) contiennent la phrase héritée, toutes les alternatives actives, le nouvel essai, les deux références et les empreintes des faits. Les numéros sont globaux. **B** indique une proposition en blanc déjà documentée. **O** conserve le texte hérité orange. Les trois colonnes concernent le parcours natif qui vient d’être revérifié. L’essai isolé n’y participe pas.

| Décision | Why | Check | Observed | Lecture du retour et jugement sur l’essai |
|---|---|---|---|---|
| R11L L4 A42 | O | B | O | « 25 pixels changed » laisse le refus inexpliqué. L’hérité situe le motif absent et annonce la recherche suivante. L’essai situe aussi la pièce restée en (47, 45) et sépare le centre (33, 56) du placement (20, 59). Conserver le lien avec la recherche suivante et préciser dans le vocabulaire commun que le placement écarté concerne le marqueur. |
| R11L L4 A43 | B | B | O | L’hérité dit déjà que le marqueur devient actif. Le premier essai disait « The selected piece ». La version corrigée dit « The mark at pixel (47, 53) became active. The central piece at pixel (47, 45) and 2 other pieces stayed in place. » L’acteur du clic est contrôlé sur les 41 sélections. Harmoniser « mark » avec « marker » lors de l’intégration. |
| R11L L4 A44 | O | B | O | Le marqueur va de (47, 53) à (4, 51), la pièce de (47, 45) à (25, 44). L’hérité précise que le centre dépend des marqueurs liés. Réintroduire ce lien dans le résultat avant toute substitution. |
| UPST L3 A28 | B | B | O | Le texte hérité nomme l’accès à une salle et la réserve. L’essai conserve 9 → 8 tours, deux pièces identifiées avant le clic et le déplacement rouge de (32, 35) à (46, 35). Il n’annonce aucun contact. Préférer cette information au nombre de pixels, puis tester une version plus courte dans le panneau. |
| CATR L4 A44 | B | B | O | La séparation verticale bleu–jaune passe de 11 à 5 pixels. Quatre pièces atteignent leurs positions prévues. Un des cinq cadres suivis est occupé. La cible en (26, 6) n’entre dans la comparaison qu’au geste suivant. |
| CATR L4 A45 | B | B | O | Le rapprochement vert–violet déplace deux pièces. Deux des six cadres suivis sont occupés. Le nouveau cadre en (35, 18) relève du Why suivant. |
| CATR L5 A49 | B | B | O | L’écart vertical bleu–magenta passe de 5 à 11 pixels. Quatre pièces se déplacent. Le cadre découvert en (23, 24) ne peut pas changer rétroactivement le résultat de deux sur quatre. |
| CATR L5 A111 | B | B | O | « reversed the arrangement » peut suggérer une permutation. Les deux échantillons s’écartent de trois pixels chacun. Le bleu reste à gauche. L’essai donne l’axe, 5 → 11 pixels, les deux mouvements prévus et cinq cadres suivis occupés sur sept. Cette description est préférable sous réserve de la vérification du panneau. |

Le jeu de contrôles de CATR comporte des échantillons décalés sur l’autre axe. La mesure désigne donc la séparation des centres sur l’axe actif. Pour les trois découvertes, préciser à l’intégration que « tracked frames » désigne les cadres suivis **avant** le clic. Une identité de compte ne suffit pas si les cibles sont permutées entre deux pièces.

## Reproduction

Sous Node 24, extraire les artefacts **16406863294** du [run 48550034475](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550034475) et **16406359189** du [run 48551471206](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551471206) dans deux dossiers distincts. Depuis ce répertoire, exécuter les commandes suivantes. Les deux variables désignent les dossiers contenant les fichiers report.json.

```sh
node --test observed.test.mjs
node compare.mjs "$SERIES17" "$SERIES18" > /tmp/lot2-observed.json
diff -u candidate-review.json /tmp/lot2-observed.json
```

Le [comparateur](compare.mjs) parcourt les 290 décisions dans l’ordre à partir des reçus retenus. Il vérifie 73 retours R11L, un UPST et 36 CATR. L’empreinte agrégée couvre chaque paire avec le fait et les deux observations. Les 180 autres gestes ne reçoivent aucun texte de ce lecteur. Les **103 contre-exemples** couvrent entre autres les preuves futures, les changements de niveau, les grilles substituées, l’événement absent, la permutation de cadres à compte constant et la fausse inversion de couleurs.

Ces 110 sorties constituent un contrôle automatique. Seules les huit paires ci-dessus font l’objet de cette nouvelle lecture éditoriale. Aucune ne devient blanche par propagation. Le contrôle suivant consiste à rendre exactement une alternative par geste, à vérifier ses liens avant et après dans le viewer et à relire les séquences avec les champs Why et Check inchangés.
